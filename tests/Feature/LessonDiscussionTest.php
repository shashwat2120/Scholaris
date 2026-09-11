<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Lesson;
use App\Models\LessonComment;
use App\Models\Module;
use App\Models\User;
use App\Notifications\NewLessonQuestion;
use App\Notifications\NewLessonReply;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class LessonDiscussionTest extends TestCase
{
    use RefreshDatabase;

    private function makeLesson(User $instructor): Lesson
    {
        $course = Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'Discussion Course',
            'slug' => 'discussion-course',
            'status' => 'published',
        ]);
        $module = Module::create(['course_id' => $course->id, 'title' => 'M1', 'order' => 1]);

        return Lesson::create([
            'module_id' => $module->id,
            'title' => 'L1',
            'content_type' => 'text',
            'content_body' => 'Hello',
            'order' => 1,
        ]);
    }

    public function test_an_enrolled_student_can_post_a_question_and_the_instructor_is_notified(): void
    {
        Notification::fake();

        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $student = User::factory()->create();
        $student->assignRole('student');
        $lesson = $this->makeLesson($instructor);
        $lesson->module->course->enrollments()->create([
            'student_id' => $student->id,
            'status' => 'active',
            'enrolled_at' => now(),
        ]);

        $this->actingAs($student)
            ->post(route('lesson-comments.store', $lesson), ['body' => 'What does this mean?'])
            ->assertRedirect();

        $this->assertDatabaseHas('lesson_comments', [
            'lesson_id' => $lesson->id,
            'user_id' => $student->id,
            'parent_id' => null,
        ]);
        Notification::assertSentTo($instructor, NewLessonQuestion::class);
    }

    public function test_a_non_enrolled_student_cannot_post_a_question(): void
    {
        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $student = User::factory()->create();
        $student->assignRole('student');
        $lesson = $this->makeLesson($instructor);

        $this->actingAs($student)
            ->post(route('lesson-comments.store', $lesson), ['body' => 'Hi'])
            ->assertForbidden();
    }

    public function test_replying_to_a_question_notifies_the_original_author(): void
    {
        Notification::fake();

        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $student = User::factory()->create();
        $student->assignRole('student');
        $lesson = $this->makeLesson($instructor);
        $lesson->module->course->enrollments()->create([
            'student_id' => $student->id,
            'status' => 'active',
            'enrolled_at' => now(),
        ]);
        $question = LessonComment::create([
            'lesson_id' => $lesson->id,
            'user_id' => $student->id,
            'body' => 'What does this mean?',
        ]);

        $this->actingAs($instructor)
            ->post(route('lesson-comments.store', $lesson), [
                'body' => 'It means X.',
                'parent_id' => $question->id,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('lesson_comments', [
            'lesson_id' => $lesson->id,
            'user_id' => $instructor->id,
            'parent_id' => $question->id,
        ]);
        Notification::assertSentTo($student, NewLessonReply::class);
    }

    public function test_a_student_can_delete_their_own_comment(): void
    {
        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $student = User::factory()->create();
        $student->assignRole('student');
        $lesson = $this->makeLesson($instructor);
        $comment = LessonComment::create([
            'lesson_id' => $lesson->id,
            'user_id' => $student->id,
            'body' => 'Hello',
        ]);

        $this->actingAs($student)
            ->delete(route('lesson-comments.destroy', $comment))
            ->assertRedirect();

        $this->assertDatabaseCount('lesson_comments', 0);
    }

    public function test_a_student_cannot_delete_another_students_comment(): void
    {
        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $student = User::factory()->create();
        $student->assignRole('student');
        $otherStudent = User::factory()->create();
        $otherStudent->assignRole('student');
        $lesson = $this->makeLesson($instructor);
        $comment = LessonComment::create([
            'lesson_id' => $lesson->id,
            'user_id' => $student->id,
            'body' => 'Hello',
        ]);

        $this->actingAs($otherStudent)
            ->delete(route('lesson-comments.destroy', $comment))
            ->assertForbidden();

        $this->assertDatabaseCount('lesson_comments', 1);
    }

    public function test_the_course_instructor_can_delete_any_comment_on_their_course(): void
    {
        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $student = User::factory()->create();
        $student->assignRole('student');
        $lesson = $this->makeLesson($instructor);
        $comment = LessonComment::create([
            'lesson_id' => $lesson->id,
            'user_id' => $student->id,
            'body' => 'Hello',
        ]);

        $this->actingAs($instructor)
            ->delete(route('lesson-comments.destroy', $comment))
            ->assertRedirect();

        $this->assertDatabaseCount('lesson_comments', 0);
    }
}
