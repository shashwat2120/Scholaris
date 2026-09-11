<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReviewTest extends TestCase
{
    use RefreshDatabase;

    private function makeCourse(): Course
    {
        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');

        return Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'Reviewable Course',
            'slug' => 'reviewable-course',
            'status' => 'published',
        ]);
    }

    public function test_an_enrolled_student_can_leave_a_review(): void
    {
        $course = $this->makeCourse();
        $student = User::factory()->create();
        $student->assignRole('student');
        $course->enrollments()->create([
            'student_id' => $student->id,
            'status' => 'active',
            'enrolled_at' => now(),
        ]);

        $this->actingAs($student)
            ->post(route('reviews.store', $course), [
                'rating' => 4,
                'comment' => 'Solid course.',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('reviews', [
            'course_id' => $course->id,
            'student_id' => $student->id,
            'rating' => 4,
        ]);
    }

    public function test_a_non_enrolled_student_cannot_leave_a_review(): void
    {
        $course = $this->makeCourse();
        $student = User::factory()->create();
        $student->assignRole('student');

        $this->actingAs($student)
            ->post(route('reviews.store', $course), ['rating' => 5])
            ->assertForbidden();
    }

    public function test_submitting_a_second_review_updates_the_first_instead_of_duplicating(): void
    {
        $course = $this->makeCourse();
        $student = User::factory()->create();
        $student->assignRole('student');
        $course->enrollments()->create([
            'student_id' => $student->id,
            'status' => 'active',
            'enrolled_at' => now(),
        ]);

        $this->actingAs($student)->post(route('reviews.store', $course), ['rating' => 3]);
        $this->actingAs($student)->post(route('reviews.store', $course), ['rating' => 5]);

        $this->assertDatabaseCount('reviews', 1);
        $this->assertDatabaseHas('reviews', [
            'course_id' => $course->id,
            'student_id' => $student->id,
            'rating' => 5,
        ]);
    }

    public function test_rating_must_be_between_1_and_5(): void
    {
        $course = $this->makeCourse();
        $student = User::factory()->create();
        $student->assignRole('student');
        $course->enrollments()->create([
            'student_id' => $student->id,
            'status' => 'active',
            'enrolled_at' => now(),
        ]);

        $this->actingAs($student)
            ->post(route('reviews.store', $course), ['rating' => 6])
            ->assertSessionHasErrors('rating');
    }

    public function test_a_student_can_delete_their_own_review(): void
    {
        $course = $this->makeCourse();
        $student = User::factory()->create();
        $student->assignRole('student');
        $course->enrollments()->create([
            'student_id' => $student->id,
            'status' => 'active',
            'enrolled_at' => now(),
        ]);
        $review = $course->reviews()->create([
            'student_id' => $student->id,
            'rating' => 4,
        ]);

        $this->actingAs($student)
            ->delete(route('reviews.destroy', $review))
            ->assertRedirect();

        $this->assertDatabaseCount('reviews', 0);
    }

    public function test_a_student_cannot_delete_another_students_review(): void
    {
        $course = $this->makeCourse();
        $student = User::factory()->create();
        $student->assignRole('student');
        $otherStudent = User::factory()->create();
        $otherStudent->assignRole('student');
        $review = $course->reviews()->create([
            'student_id' => $student->id,
            'rating' => 4,
        ]);

        $this->actingAs($otherStudent)
            ->delete(route('reviews.destroy', $review))
            ->assertForbidden();

        $this->assertDatabaseCount('reviews', 1);
    }
}
