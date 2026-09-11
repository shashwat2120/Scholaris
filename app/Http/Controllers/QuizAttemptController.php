<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ChecksCourseAccess;
use App\Models\Course;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class QuizAttemptController extends Controller
{
    use ChecksCourseAccess;

    public function show(Request $request, Course $course, Quiz $quiz): Response|RedirectResponse
    {
        $user = $request->user();
        $this->authorizeCourseAccess($user, $course);

        abort_unless($quiz->module->course_id === $course->id, 404);

        $modules = $this->buildModulesNav($course, $user);

        $quizNav = collect($modules)->pluck('quiz')->filter()->firstWhere('id', $quiz->id);

        if ($quizNav['locked'] ?? false) {
            return redirect()
                ->route('catalog.show', $course->slug)
                ->with('error', 'Complete the previous lesson before taking this quiz.');
        }

        $quiz->load('questions.options:id,question_id,option_text');

        $latestAttempt = $user->quizAttempts()
            ->where('quiz_id', $quiz->id)
            ->with('answers')
            ->latest('submitted_at')
            ->first();

        $reviewData = null;

        if ($latestAttempt) {
            $correctOptionByQuestion = $quiz->questions()
                ->with(['options' => fn ($q) => $q->where('is_correct', true)])
                ->get()
                ->mapWithKeys(fn ($q) => [$q->id => $q->options->first()?->id]);

            $reviewData = $latestAttempt->answers->map(fn ($answer) => [
                'question_id' => $answer->question_id,
                'selected_option_id' => $answer->selected_option_id,
                'correct_option_id' => $correctOptionByQuestion->get($answer->question_id),
            ]);
        }

        return Inertia::render('Quiz/Take', [
            'course' => $course->only(['id', 'title', 'slug']),
            'modules' => $modules,
            'quiz' => [
                'id' => $quiz->id,
                'title' => $quiz->title,
                'pass_score_percent' => $quiz->pass_score_percent,
                'questions' => $quiz->questions->map(fn ($q) => [
                    'id' => $q->id,
                    'question_text' => $q->question_text,
                    'options' => $q->options->map(fn ($o) => [
                        'id' => $o->id,
                        'option_text' => $o->option_text,
                    ]),
                ]),
            ],
            'latestAttempt' => $latestAttempt ? [
                'score_percent' => $latestAttempt->score_percent,
                'passed' => $latestAttempt->passed,
                'submitted_at' => $latestAttempt->submitted_at,
            ] : null,
            'review' => $reviewData,
        ]);
    }

    public function store(Request $request, Quiz $quiz): RedirectResponse
    {
        $user = $request->user();
        $course = $quiz->module->course;
        $this->authorizeCourseAccess($user, $course);

        $modules = $this->buildModulesNav($course, $user);
        $quizNav = collect($modules)->pluck('quiz')->filter()->firstWhere('id', $quiz->id);

        if ($quizNav['locked'] ?? false) {
            return redirect()
                ->route('catalog.show', $course->slug)
                ->with('error', 'Complete the previous lesson before taking this quiz.');
        }

        $validated = $request->validate([
            'answers' => ['required', 'array', 'min:1'],
            'answers.*.question_id' => ['required', 'integer', 'exists:questions,id'],
            'answers.*.selected_option_id' => ['required', 'integer', 'exists:question_options,id'],
        ]);

        $questions = $quiz->questions()->with('options')->get();
        $questionIds = $questions->pluck('id');

        foreach ($validated['answers'] as $answer) {
            $question = $questions->firstWhere('id', $answer['question_id']);

            abort_unless(
                $questionIds->contains($answer['question_id'])
                    && $question->options->pluck('id')->contains($answer['selected_option_id']),
                422,
                'One or more answers do not belong to this quiz.'
            );
        }

        DB::transaction(function () use ($validated, $questions, $quiz, $user) {
            $correctCount = 0;

            $attempt = QuizAttempt::create([
                'student_id' => $user->id,
                'quiz_id' => $quiz->id,
                'score_percent' => 0,
                'passed' => false,
                'submitted_at' => now(),
            ]);

            foreach ($validated['answers'] as $answer) {
                $question = $questions->firstWhere('id', $answer['question_id']);
                $option = $question?->options->firstWhere('id', $answer['selected_option_id']);

                if ($option?->is_correct) {
                    $correctCount++;
                }

                $attempt->answers()->create([
                    'question_id' => $answer['question_id'],
                    'selected_option_id' => $answer['selected_option_id'],
                ]);
            }

            $scorePercent = $questions->count() > 0
                ? (int) round($correctCount / $questions->count() * 100)
                : 0;

            $attempt->update([
                'score_percent' => $scorePercent,
                'passed' => $scorePercent >= $quiz->pass_score_percent,
            ]);
        });

        return redirect()
            ->route('learn.quiz', [$course->slug, $quiz->id])
            ->with('success', 'Quiz submitted.');
    }
}
