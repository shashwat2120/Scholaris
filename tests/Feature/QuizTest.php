<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class QuizTest extends TestCase
{
    use RefreshDatabase;

    private function makeQuizWithTwoQuestions(): array
    {
        $instructor = User::factory()->create(['status' => 'active']);
        $instructor->assignRole('instructor');

        $course = Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'Sample Course',
            'slug' => 'sample-course-'.uniqid(),
            'status' => 'published',
        ]);

        $module = $course->modules()->create(['title' => 'Module 1', 'order' => 1]);
        $quiz = $module->quiz()->create(['title' => 'Quiz 1', 'pass_score_percent' => 70]);

        $q1 = $quiz->questions()->create(['question_text' => 'Q1', 'order' => 1]);
        $q1Correct = $q1->options()->create(['option_text' => 'Right', 'is_correct' => true]);
        $q1Wrong = $q1->options()->create(['option_text' => 'Wrong', 'is_correct' => false]);

        $q2 = $quiz->questions()->create(['question_text' => 'Q2', 'order' => 2]);
        $q2Correct = $q2->options()->create(['option_text' => 'Right', 'is_correct' => true]);
        $q2Wrong = $q2->options()->create(['option_text' => 'Wrong', 'is_correct' => false]);

        $student = User::factory()->create(['status' => 'active']);
        $student->assignRole('student');

        $course->enrollments()->create([
            'student_id' => $student->id,
            'status' => 'active',
            'enrolled_at' => now(),
        ]);

        return compact('student', 'course', 'quiz', 'q1', 'q1Correct', 'q1Wrong', 'q2', 'q2Correct', 'q2Wrong');
    }

    public function test_answering_all_questions_correctly_passes(): void
    {
        $f = $this->makeQuizWithTwoQuestions();

        $response = $this->actingAs($f['student'])->post("/quizzes/{$f['quiz']->id}/attempts", [
            'answers' => [
                ['question_id' => $f['q1']->id, 'selected_option_id' => $f['q1Correct']->id],
                ['question_id' => $f['q2']->id, 'selected_option_id' => $f['q2Correct']->id],
            ],
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('quiz_attempts', [
            'student_id' => $f['student']->id,
            'quiz_id' => $f['quiz']->id,
            'score_percent' => 100,
            'passed' => true,
        ]);
    }

    public function test_failing_below_the_pass_threshold_is_recorded_as_not_passed(): void
    {
        $f = $this->makeQuizWithTwoQuestions();

        $this->actingAs($f['student'])->post("/quizzes/{$f['quiz']->id}/attempts", [
            'answers' => [
                ['question_id' => $f['q1']->id, 'selected_option_id' => $f['q1Wrong']->id],
                ['question_id' => $f['q2']->id, 'selected_option_id' => $f['q2Correct']->id],
            ],
        ]);

        $this->assertDatabaseHas('quiz_attempts', [
            'student_id' => $f['student']->id,
            'quiz_id' => $f['quiz']->id,
            'score_percent' => 50,
            'passed' => false,
        ]);
    }

    public function test_a_selected_option_must_belong_to_the_stated_question(): void
    {
        $f = $this->makeQuizWithTwoQuestions();

        // Try to answer question 1 with an option that actually belongs to
        // question 2 - the backend must reject this, not silently score it.
        $response = $this->actingAs($f['student'])->post("/quizzes/{$f['quiz']->id}/attempts", [
            'answers' => [
                ['question_id' => $f['q1']->id, 'selected_option_id' => $f['q2Correct']->id],
                ['question_id' => $f['q2']->id, 'selected_option_id' => $f['q2Correct']->id],
            ],
        ]);

        $response->assertStatus(422);
        $this->assertDatabaseMissing('quiz_attempts', [
            'student_id' => $f['student']->id,
            'quiz_id' => $f['quiz']->id,
        ]);
    }

    public function test_non_enrolled_student_cannot_submit_a_quiz_attempt(): void
    {
        $f = $this->makeQuizWithTwoQuestions();
        $outsider = User::factory()->create(['status' => 'active']);
        $outsider->assignRole('student');

        $response = $this->actingAs($outsider)->post("/quizzes/{$f['quiz']->id}/attempts", [
            'answers' => [
                ['question_id' => $f['q1']->id, 'selected_option_id' => $f['q1Correct']->id],
                ['question_id' => $f['q2']->id, 'selected_option_id' => $f['q2Correct']->id],
            ],
        ]);

        $response->assertForbidden();
    }

    public function test_retaking_a_quiz_creates_a_new_attempt_rather_than_overwriting(): void
    {
        $f = $this->makeQuizWithTwoQuestions();

        $this->actingAs($f['student'])->post("/quizzes/{$f['quiz']->id}/attempts", [
            'answers' => [
                ['question_id' => $f['q1']->id, 'selected_option_id' => $f['q1Wrong']->id],
                ['question_id' => $f['q2']->id, 'selected_option_id' => $f['q2Correct']->id],
            ],
        ]);

        $this->actingAs($f['student'])->post("/quizzes/{$f['quiz']->id}/attempts", [
            'answers' => [
                ['question_id' => $f['q1']->id, 'selected_option_id' => $f['q1Correct']->id],
                ['question_id' => $f['q2']->id, 'selected_option_id' => $f['q2Correct']->id],
            ],
        ]);

        $this->assertSame(
            2,
            \App\Models\QuizAttempt::where('student_id', $f['student']->id)->where('quiz_id', $f['quiz']->id)->count()
        );
    }
}
