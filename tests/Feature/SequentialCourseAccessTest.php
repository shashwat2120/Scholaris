<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SequentialCourseAccessTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Two modules: module 1 has lessons A, B and a quiz; module 2 has
     * lesson C. The correct unlock order is A -> B -> quiz -> C.
     */
    private function makeCourseWithTwoModules(): array
    {
        $instructor = User::factory()->create(['status' => 'active']);
        $instructor->assignRole('instructor');

        $course = Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'Sequential Course',
            'slug' => 'sequential-course-'.uniqid(),
            'status' => 'published',
        ]);

        $module1 = $course->modules()->create(['title' => 'Module 1', 'order' => 1]);
        $lessonA = $module1->lessons()->create([
            'title' => 'Lesson A', 'content_type' => 'text', 'content_body' => 'A', 'order' => 1,
        ]);
        $lessonB = $module1->lessons()->create([
            'title' => 'Lesson B', 'content_type' => 'text', 'content_body' => 'B', 'order' => 2,
        ]);
        $quiz = $module1->quiz()->create(['title' => 'Quiz 1', 'pass_score_percent' => 70]);
        $question = $quiz->questions()->create(['question_text' => 'Q1', 'order' => 1]);
        $correctOption = $question->options()->create(['option_text' => 'Right', 'is_correct' => true]);
        $wrongOption = $question->options()->create(['option_text' => 'Wrong', 'is_correct' => false]);

        $module2 = $course->modules()->create(['title' => 'Module 2', 'order' => 2]);
        $lessonC = $module2->lessons()->create([
            'title' => 'Lesson C', 'content_type' => 'text', 'content_body' => 'C', 'order' => 1,
        ]);

        $student = User::factory()->create(['status' => 'active']);
        $student->assignRole('student');

        $course->enrollments()->create([
            'student_id' => $student->id,
            'status' => 'active',
            'enrolled_at' => now(),
        ]);

        return compact('instructor', 'student', 'course', 'lessonA', 'lessonB', 'quiz', 'question', 'correctOption', 'wrongOption', 'lessonC');
    }

    public function test_the_first_lesson_in_a_course_is_always_accessible(): void
    {
        $f = $this->makeCourseWithTwoModules();

        $this->actingAs($f['student'])
            ->get("/learn/{$f['course']->slug}/{$f['lessonA']->id}")
            ->assertOk();
    }

    public function test_a_later_lesson_is_locked_until_the_one_before_it_is_completed(): void
    {
        $f = $this->makeCourseWithTwoModules();

        $response = $this->actingAs($f['student'])
            ->get("/learn/{$f['course']->slug}/{$f['lessonB']->id}");

        $response->assertRedirect(route('catalog.show', $f['course']->slug));
        $response->assertSessionHas('error');
    }

    public function test_completing_a_lesson_unlocks_the_next_one(): void
    {
        $f = $this->makeCourseWithTwoModules();

        $this->actingAs($f['student'])->postJson("/lessons/{$f['lessonA']->id}/progress", ['completed' => true]);

        $this->actingAs($f['student'])
            ->get("/learn/{$f['course']->slug}/{$f['lessonB']->id}")
            ->assertOk();
    }

    public function test_a_modules_quiz_is_locked_until_its_lessons_are_completed(): void
    {
        $f = $this->makeCourseWithTwoModules();

        $response = $this->actingAs($f['student'])
            ->get("/learn/{$f['course']->slug}/quiz/{$f['quiz']->id}");

        $response->assertRedirect(route('catalog.show', $f['course']->slug));
        $response->assertSessionHas('error');
    }

    public function test_a_locked_quiz_cannot_be_submitted_directly(): void
    {
        $f = $this->makeCourseWithTwoModules();

        $response = $this->actingAs($f['student'])->post("/quizzes/{$f['quiz']->id}/attempts", [
            'answers' => [
                ['question_id' => $f['question']->id, 'selected_option_id' => $f['correctOption']->id],
            ],
        ]);

        $response->assertRedirect(route('catalog.show', $f['course']->slug));
        $response->assertSessionHas('error');
        $this->assertDatabaseMissing('quiz_attempts', [
            'student_id' => $f['student']->id,
            'quiz_id' => $f['quiz']->id,
        ]);
    }

    public function test_the_next_module_stays_locked_until_the_quiz_is_passed(): void
    {
        $f = $this->makeCourseWithTwoModules();

        $this->actingAs($f['student'])->postJson("/lessons/{$f['lessonA']->id}/progress", ['completed' => true]);
        $this->actingAs($f['student'])->postJson("/lessons/{$f['lessonB']->id}/progress", ['completed' => true]);

        // Fail the quiz - the next module's lesson should remain locked.
        $this->actingAs($f['student'])->post("/quizzes/{$f['quiz']->id}/attempts", [
            'answers' => [
                ['question_id' => $f['question']->id, 'selected_option_id' => $f['wrongOption']->id],
            ],
        ]);

        $response = $this->actingAs($f['student'])
            ->get("/learn/{$f['course']->slug}/{$f['lessonC']->id}");

        $response->assertRedirect(route('catalog.show', $f['course']->slug));
        $response->assertSessionHas('error');
    }

    public function test_passing_the_quiz_unlocks_the_next_module(): void
    {
        $f = $this->makeCourseWithTwoModules();

        $this->actingAs($f['student'])->postJson("/lessons/{$f['lessonA']->id}/progress", ['completed' => true]);
        $this->actingAs($f['student'])->postJson("/lessons/{$f['lessonB']->id}/progress", ['completed' => true]);

        $this->actingAs($f['student'])->post("/quizzes/{$f['quiz']->id}/attempts", [
            'answers' => [
                ['question_id' => $f['question']->id, 'selected_option_id' => $f['correctOption']->id],
            ],
        ]);

        $this->actingAs($f['student'])
            ->get("/learn/{$f['course']->slug}/{$f['lessonC']->id}")
            ->assertOk();
    }

    public function test_the_instructor_can_access_any_lesson_or_quiz_regardless_of_order(): void
    {
        $f = $this->makeCourseWithTwoModules();

        $this->actingAs($f['instructor'])
            ->get("/learn/{$f['course']->slug}/{$f['lessonB']->id}")
            ->assertOk();

        $this->actingAs($f['instructor'])
            ->get("/learn/{$f['course']->slug}/quiz/{$f['quiz']->id}")
            ->assertOk();

        $this->actingAs($f['instructor'])
            ->get("/learn/{$f['course']->slug}/{$f['lessonC']->id}")
            ->assertOk();
    }
}
