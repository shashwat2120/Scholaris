<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoleAccessTest extends TestCase
{
    use RefreshDatabase;

    private function makeUser(string $role, string $status = 'active'): User
    {
        $user = User::factory()->create(['status' => $status, 'email_verified_at' => now()]);
        $user->assignRole($role);

        return $user;
    }

    public function test_admin_dashboard_is_blocked_for_instructors_and_students(): void
    {
        $instructor = $this->makeUser('instructor');
        $student = $this->makeUser('student');

        $this->actingAs($instructor)->get('/admin/dashboard')->assertForbidden();
        $this->actingAs($student)->get('/admin/dashboard')->assertForbidden();
    }

    public function test_admin_dashboard_is_reachable_by_admin(): void
    {
        $admin = $this->makeUser('admin');

        $this->actingAs($admin)->get('/admin/dashboard')->assertOk();
    }

    public function test_admin_instructor_and_student_management_are_admin_only(): void
    {
        $instructor = $this->makeUser('instructor');
        $student = $this->makeUser('student');

        foreach ([$instructor, $student] as $user) {
            $this->actingAs($user)->get('/admin/instructors')->assertForbidden();
            $this->actingAs($user)->get('/admin/students')->assertForbidden();
            $this->actingAs($user)->get('/admin/categories')->assertForbidden();
        }
    }

    public function test_student_dashboard_is_blocked_for_admin_and_instructor(): void
    {
        $admin = $this->makeUser('admin');
        $instructor = $this->makeUser('instructor');

        $this->actingAs($admin)->get('/student/dashboard')->assertForbidden();
        $this->actingAs($instructor)->get('/student/dashboard')->assertForbidden();
    }

    public function test_instructor_dashboard_is_reachable_by_admin_and_instructor_but_not_student(): void
    {
        $admin = $this->makeUser('admin');
        $instructor = $this->makeUser('instructor');
        $student = $this->makeUser('student');

        $this->actingAs($admin)->get('/instructor/dashboard')->assertOk();
        $this->actingAs($instructor)->get('/instructor/dashboard')->assertOk();
        $this->actingAs($student)->get('/instructor/dashboard')->assertForbidden();
    }

    public function test_only_admin_and_instructor_can_reach_course_creation(): void
    {
        $instructor = $this->makeUser('instructor');
        $student = $this->makeUser('student');

        $this->actingAs($instructor)->get('/courses/create')->assertOk();
        $this->actingAs($student)->get('/courses/create')->assertForbidden();
    }

    public function test_guests_are_redirected_to_login_for_protected_routes(): void
    {
        $this->get('/admin/dashboard')->assertRedirect('/login');
        $this->get('/instructor/dashboard')->assertRedirect('/login');
        $this->get('/student/dashboard')->assertRedirect('/login');
    }
}
