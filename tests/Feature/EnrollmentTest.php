<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EnrollmentTest extends TestCase
{
    use RefreshDatabase;

    private function makeStudent(): User
    {
        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole('student');

        return $user;
    }

    private function makeCourse(array $overrides = []): Course
    {
        $instructor = User::factory()->create(['status' => 'active']);
        $instructor->assignRole('instructor');

        return Course::create(array_merge([
            'instructor_id' => $instructor->id,
            'title' => 'Sample Course',
            'slug' => 'sample-course-'.uniqid(),
            'status' => 'published',
        ], $overrides));
    }

    public function test_student_can_enroll_in_a_published_course(): void
    {
        $student = $this->makeStudent();
        $course = $this->makeCourse();

        $response = $this->actingAs($student)->post("/courses/{$course->id}/enroll");

        $response->assertRedirect(route('student.dashboard'));
        $this->assertDatabaseHas('enrollments', [
            'student_id' => $student->id,
            'course_id' => $course->id,
            'status' => 'active',
        ]);
    }

    public function test_enrolling_twice_does_not_create_a_duplicate_enrollment(): void
    {
        $student = $this->makeStudent();
        $course = $this->makeCourse();

        $this->actingAs($student)->post("/courses/{$course->id}/enroll");
        $this->actingAs($student)->post("/courses/{$course->id}/enroll");

        $this->assertSame(
            1,
            $course->enrollments()->where('student_id', $student->id)->count()
        );
    }

    public function test_student_cannot_enroll_in_a_draft_course(): void
    {
        $student = $this->makeStudent();
        $course = $this->makeCourse(['status' => 'draft']);

        $this->actingAs($student)->post("/courses/{$course->id}/enroll")->assertNotFound();

        $this->assertDatabaseMissing('enrollments', [
            'student_id' => $student->id,
            'course_id' => $course->id,
        ]);
    }

    public function test_student_cannot_enroll_in_an_archived_course(): void
    {
        $student = $this->makeStudent();
        $course = $this->makeCourse(['status' => 'archived']);

        $this->actingAs($student)->post("/courses/{$course->id}/enroll")->assertNotFound();
    }

    public function test_instructor_cannot_enroll_as_a_student(): void
    {
        $instructor = User::factory()->create(['status' => 'active']);
        $instructor->assignRole('instructor');
        $course = $this->makeCourse();

        $this->actingAs($instructor)->post("/courses/{$course->id}/enroll")->assertForbidden();
    }

    public function test_already_enrolled_student_keeps_access_after_course_is_archived(): void
    {
        $student = $this->makeStudent();
        $course = $this->makeCourse();

        $this->actingAs($student)->post("/courses/{$course->id}/enroll");

        $module = $course->modules()->create(['title' => 'Module 1', 'order' => 1]);
        $lesson = $module->lessons()->create([
            'title' => 'Lesson 1',
            'content_type' => 'text',
            'content_body' => 'Hello',
            'order' => 1,
        ]);

        // Instructor archives the course after the student already enrolled.
        $course->update(['status' => 'archived']);

        $this->actingAs($student)
            ->get("/learn/{$course->slug}/{$lesson->id}")
            ->assertOk();
    }
}
