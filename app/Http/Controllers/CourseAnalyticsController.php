<?php

namespace App\Http\Controllers;

use App\Models\Course;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CourseAnalyticsController extends Controller
{
    public function show(Request $request, Course $course): Response
    {
        $user = $request->user();

        abort_unless($user->hasRole('admin') || $course->instructor_id === $user->id, 403);

        $course->load([
            'modules' => fn ($q) => $q->orderBy('order'),
            'modules.lessons' => fn ($q) => $q->orderBy('order'),
            'modules.quiz.questions' => fn ($q) => $q->orderBy('order'),
            'modules.quiz.questions.options',
        ]);

        $enrolledCount = $course->enrollments()->count();

        $lessonFunnel = $course->modules->flatMap(function ($module) use ($enrolledCount) {
            return $module->lessons->map(function ($lesson) use ($module, $enrolledCount) {
                $completedCount = $lesson->progress()->where('is_completed', true)->count();

                return [
                    'id' => $lesson->id,
                    'title' => $lesson->title,
                    'module_title' => $module->title,
                    'completed_count' => $completedCount,
                    'completion_percent' => $enrolledCount === 0
                        ? 0
                        : (int) round($completedCount / $enrolledCount * 100),
                ];
            });
        })->values();

        $quizzes = $course->modules->pluck('quiz')->filter()->map(function ($quiz) {
            $attempts = $quiz->attempts()->with('answers')->get();
            $attemptCount = $attempts->count();

            $questions = $quiz->questions->map(function ($question) use ($attempts) {
                $correctOptionId = $question->options->firstWhere('is_correct', true)?->id;

                $answered = $attempts->flatMap->answers
                    ->where('question_id', $question->id);

                $correctCount = $answered->where('selected_option_id', $correctOptionId)->count();
                $answeredCount = $answered->count();

                return [
                    'id' => $question->id,
                    'text' => $question->question_text,
                    'correct_percent' => $answeredCount === 0
                        ? null
                        : (int) round($correctCount / $answeredCount * 100),
                    'answered_count' => $answeredCount,
                ];
            });

            return [
                'id' => $quiz->id,
                'title' => $quiz->title,
                'attempt_count' => $attemptCount,
                'pass_count' => $attempts->where('passed', true)->count(),
                'average_score' => $attemptCount === 0
                    ? null
                    : (int) round($attempts->avg('score_percent')),
                'questions' => $questions->values(),
            ];
        })->values();

        return Inertia::render('Courses/Analytics', [
            'course' => [
                'id' => $course->id,
                'title' => $course->title,
                'slug' => $course->slug,
            ],
            'enrolledCount' => $enrolledCount,
            'lessonFunnel' => $lessonFunnel,
            'quizzes' => $quizzes,
        ]);
    }
}
