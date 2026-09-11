<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProgressTest extends TestCase
{
    use RefreshDatabase;

    private function makeEnrolledStudentAndLesson(): array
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

        $lesson = $module->lessons()->create([
            'title' => 'Video Lesson',
            'content_type' => 'video',
            'video_url' => 'https://example.com/video.mp4',
            'video_duration_seconds' => 100,
            'order' => 1,
        ]);

        $student = User::factory()->create(['status' => 'active']);
        $student->assignRole('student');

        $course->enrollments()->create([
            'student_id' => $student->id,
            'status' => 'active',
            'enrolled_at' => now(),
        ]);

        return [$student, $course, $lesson];
    }

    public function test_watching_a_video_below_completion_threshold_does_not_mark_it_complete(): void
    {
        [$student, , $lesson] = $this->makeEnrolledStudentAndLesson();

        $response = $this->actingAs($student)->postJson("/lessons/{$lesson->id}/progress", [
            'watched_seconds' => 50,
            'video_duration_seconds' => 100,
        ]);

        $response->assertOk();
        $response->assertJson(['is_completed' => false, 'progress_percentage' => 50]);

        $this->assertDatabaseHas('lesson_progress', [
            'student_id' => $student->id,
            'lesson_id' => $lesson->id,
            'watched_seconds' => 50,
            'is_completed' => false,
        ]);
    }

    public function test_watching_past_the_completion_threshold_marks_it_complete(): void
    {
        [$student, , $lesson] = $this->makeEnrolledStudentAndLesson();

        $response = $this->actingAs($student)->postJson("/lessons/{$lesson->id}/progress", [
            'watched_seconds' => 92,
            'video_duration_seconds' => 100,
        ]);

        $response->assertOk();
        $response->assertJson(['is_completed' => true]);
    }

    public function test_manual_mark_as_complete_sets_progress_to_100(): void
    {
        [$student, , $lesson] = $this->makeEnrolledStudentAndLesson();

        $response = $this->actingAs($student)->postJson("/lessons/{$lesson->id}/progress", [
            'completed' => true,
        ]);

        $response->assertOk();
        $response->assertJson(['is_completed' => true, 'progress_percentage' => 100]);
    }

    public function test_progress_updates_are_idempotent_per_student_per_lesson(): void
    {
        [$student, , $lesson] = $this->makeEnrolledStudentAndLesson();

        $this->actingAs($student)->postJson("/lessons/{$lesson->id}/progress", ['watched_seconds' => 10, 'video_duration_seconds' => 100]);
        $this->actingAs($student)->postJson("/lessons/{$lesson->id}/progress", ['watched_seconds' => 20, 'video_duration_seconds' => 100]);

        $this->assertSame(
            1,
            \App\Models\LessonProgress::where('student_id', $student->id)->where('lesson_id', $lesson->id)->count()
        );
    }

    public function test_rewatching_a_completed_video_from_the_start_does_not_uncomplete_it(): void
    {
        [$student, , $lesson] = $this->makeEnrolledStudentAndLesson();

        $this->actingAs($student)->postJson("/lessons/{$lesson->id}/progress", [
            'watched_seconds' => 95,
            'video_duration_seconds' => 100,
        ]);
        $this->assertDatabaseHas('lesson_progress', [
            'student_id' => $student->id,
            'lesson_id' => $lesson->id,
            'is_completed' => true,
        ]);

        // Reopening the lesson and watching only a few seconds again -
        // e.g. just previewing it - must not erase the earlier completion.
        $response = $this->actingAs($student)->postJson("/lessons/{$lesson->id}/progress", [
            'watched_seconds' => 5,
            'video_duration_seconds' => 100,
        ]);

        $response->assertOk();
        $response->assertJson(['is_completed' => true]);
        $this->assertDatabaseHas('lesson_progress', [
            'student_id' => $student->id,
            'lesson_id' => $lesson->id,
            'is_completed' => true,
            'progress_percentage' => 5,
        ]);
    }

    public function test_non_enrolled_student_cannot_update_progress(): void
    {
        [, , $lesson] = $this->makeEnrolledStudentAndLesson();
        $unrelatedStudent = User::factory()->create(['status' => 'active']);
        $unrelatedStudent->assignRole('student');

        $this->actingAs($unrelatedStudent)
            ->postJson("/lessons/{$lesson->id}/progress", ['completed' => true])
            ->assertForbidden();
    }

    public function test_instructor_cannot_track_progress_as_a_student(): void
    {
        [, $course, $lesson] = $this->makeEnrolledStudentAndLesson();

        $instructor = User::find($course->instructor_id);

        $this->actingAs($instructor)
            ->postJson("/lessons/{$lesson->id}/progress", ['completed' => true])
            ->assertForbidden();
    }
}
