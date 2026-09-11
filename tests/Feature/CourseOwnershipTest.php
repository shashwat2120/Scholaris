<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CourseOwnershipTest extends TestCase
{
    use RefreshDatabase;

    private function makeInstructor(): User
    {
        $user = User::factory()->create(['status' => 'active']);
        $user->assignRole('instructor');

        return $user;
    }

    private function makeCourse(User $instructor, array $overrides = []): Course
    {
        return Course::create(array_merge([
            'instructor_id' => $instructor->id,
            'title' => 'Sample Course',
            'slug' => 'sample-course-'.uniqid(),
            'status' => 'draft',
        ], $overrides));
    }

    public function test_instructor_can_update_their_own_course(): void
    {
        $instructor = $this->makeInstructor();
        $course = $this->makeCourse($instructor);

        $response = $this->actingAs($instructor)->put("/courses/{$course->id}", [
            'title' => 'Updated Title',
            'category_id' => null,
            'description' => 'Updated description',
        ]);

        $response->assertRedirect();
        $response->assertSessionHasNoErrors();
        $this->assertSame('Updated Title', $course->fresh()->title);
    }

    public function test_instructor_cannot_update_another_instructors_course(): void
    {
        $owner = $this->makeInstructor();
        $otherInstructor = $this->makeInstructor();
        $course = $this->makeCourse($owner);

        $response = $this->actingAs($otherInstructor)->put("/courses/{$course->id}", [
            'title' => 'Hijacked Title',
            'category_id' => null,
            'description' => null,
        ]);

        $response->assertForbidden();
        $this->assertSame('Sample Course', $course->fresh()->title);
    }

    public function test_instructor_cannot_delete_another_instructors_course(): void
    {
        $owner = $this->makeInstructor();
        $otherInstructor = $this->makeInstructor();
        $course = $this->makeCourse($owner);

        $this->actingAs($otherInstructor)->delete("/courses/{$course->id}")->assertForbidden();
        $this->assertNotNull($course->fresh());
    }

    public function test_admin_can_update_any_instructors_course(): void
    {
        $owner = $this->makeInstructor();
        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole('admin');
        $course = $this->makeCourse($owner);

        $response = $this->actingAs($admin)->put("/courses/{$course->id}", [
            'title' => 'Admin Edited Title',
            'category_id' => null,
            'description' => null,
        ]);

        $response->assertSessionHasNoErrors();
        $this->assertSame('Admin Edited Title', $course->fresh()->title);
    }

    public function test_instructor_cannot_publish_another_instructors_course(): void
    {
        $owner = $this->makeInstructor();
        $otherInstructor = $this->makeInstructor();
        $course = $this->makeCourse($owner);

        $this->actingAs($otherInstructor)
            ->patch("/courses/{$course->id}/publish", ['status' => 'published'])
            ->assertForbidden();

        $this->assertSame('draft', $course->fresh()->status);
    }

    public function test_student_cannot_create_a_course(): void
    {
        $student = User::factory()->create(['status' => 'active']);
        $student->assignRole('student');

        $response = $this->actingAs($student)->post('/courses', [
            'title' => 'Should Not Be Created',
            'category_id' => null,
            'description' => null,
        ]);

        $response->assertForbidden();
        $this->assertDatabaseMissing('courses', ['title' => 'Should Not Be Created']);
    }

    public function test_creating_a_course_assigns_the_authenticated_instructor_as_owner(): void
    {
        $instructor = $this->makeInstructor();

        $this->actingAs($instructor)->post('/courses', [
            'title' => 'My New Course',
            'category_id' => null,
            'description' => null,
        ]);

        $this->assertDatabaseHas('courses', [
            'title' => 'My New Course',
            'instructor_id' => $instructor->id,
            'status' => 'draft',
        ]);
    }

    public function test_admin_creating_a_course_without_choosing_an_instructor_becomes_the_owner(): void
    {
        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole('admin');

        $this->actingAs($admin)->post('/courses', [
            'title' => 'Admin Owned Course',
            'category_id' => null,
            'description' => null,
        ]);

        $this->assertDatabaseHas('courses', [
            'title' => 'Admin Owned Course',
            'instructor_id' => $admin->id,
        ]);
    }

    public function test_admin_can_assign_a_new_course_to_a_specific_instructor(): void
    {
        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole('admin');
        $instructor = $this->makeInstructor();

        $this->actingAs($admin)->post('/courses', [
            'title' => 'Assigned Course',
            'category_id' => null,
            'description' => null,
            'instructor_id' => $instructor->id,
        ]);

        $this->assertDatabaseHas('courses', [
            'title' => 'Assigned Course',
            'instructor_id' => $instructor->id,
        ]);
    }

    public function test_admin_cannot_assign_a_course_to_a_suspended_instructor(): void
    {
        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole('admin');
        $suspended = User::factory()->create(['status' => 'suspended']);
        $suspended->assignRole('instructor');

        $response = $this->actingAs($admin)->post('/courses', [
            'title' => 'Should Fail',
            'category_id' => null,
            'description' => null,
            'instructor_id' => $suspended->id,
        ]);

        $response->assertSessionHasErrors('instructor_id');
        $this->assertDatabaseMissing('courses', ['title' => 'Should Fail']);
    }

    public function test_admin_cannot_assign_a_course_to_a_non_instructor_user(): void
    {
        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole('admin');
        $student = User::factory()->create(['status' => 'active']);
        $student->assignRole('student');

        $response = $this->actingAs($admin)->post('/courses', [
            'title' => 'Should Also Fail',
            'category_id' => null,
            'description' => null,
            'instructor_id' => $student->id,
        ]);

        $response->assertSessionHasErrors('instructor_id');
        $this->assertDatabaseMissing('courses', ['title' => 'Should Also Fail']);
    }

    public function test_instructor_cannot_assign_a_course_to_someone_else_when_creating_it(): void
    {
        $instructor = $this->makeInstructor();
        $otherInstructor = $this->makeInstructor();

        $this->actingAs($instructor)->post('/courses', [
            'title' => 'Still Mine',
            'category_id' => null,
            'description' => null,
            'instructor_id' => $otherInstructor->id,
        ]);

        $this->assertDatabaseHas('courses', [
            'title' => 'Still Mine',
            'instructor_id' => $instructor->id,
        ]);
    }

    public function test_admin_can_reassign_an_existing_courses_instructor(): void
    {
        $admin = User::factory()->create(['status' => 'active']);
        $admin->assignRole('admin');
        $originalOwner = $this->makeInstructor();
        $newOwner = $this->makeInstructor();
        $course = $this->makeCourse($originalOwner);

        $this->actingAs($admin)->put("/courses/{$course->id}", [
            'title' => $course->title,
            'category_id' => null,
            'description' => null,
            'instructor_id' => $newOwner->id,
        ]);

        $this->assertSame($newOwner->id, $course->fresh()->instructor_id);
    }

    public function test_instructor_cannot_reassign_their_own_courses_instructor(): void
    {
        $owner = $this->makeInstructor();
        $otherInstructor = $this->makeInstructor();
        $course = $this->makeCourse($owner);

        $this->actingAs($owner)->put("/courses/{$course->id}", [
            'title' => $course->title,
            'category_id' => null,
            'description' => null,
            'instructor_id' => $otherInstructor->id,
        ]);

        $this->assertSame($owner->id, $course->fresh()->instructor_id);
    }

    public function test_pending_instructor_session_is_rejected_before_reaching_the_policy(): void
    {
        $instructor = User::factory()->create(['status' => 'pending']);
        $instructor->assignRole('instructor');

        // Even with an active session (e.g. approved then re-set to pending),
        // EnsureAccountIsActive should force a logout before the request
        // ever reaches the course-creation policy check.
        $response = $this->actingAs($instructor)->post('/courses', [
            'title' => 'Should Not Be Created',
            'category_id' => null,
            'description' => null,
        ]);

        $response->assertRedirect(route('login'));
        $this->assertGuest();
        $this->assertDatabaseMissing('courses', ['title' => 'Should Not Be Created']);
    }
}
