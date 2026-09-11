<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoleBasedLoginTest extends TestCase
{
    use RefreshDatabase;

    public function test_pending_instructor_cannot_log_in(): void
    {
        $instructor = User::factory()->create(['status' => 'pending']);
        $instructor->assignRole('instructor');

        $response = $this->post('/login', [
            'email' => $instructor->email,
            'password' => 'password',
        ]);

        $this->assertGuest();
        $response->assertSessionHasErrors('email');
    }

    public function test_suspended_user_cannot_log_in(): void
    {
        $student = User::factory()->create(['status' => 'suspended']);
        $student->assignRole('student');

        $response = $this->post('/login', [
            'email' => $student->email,
            'password' => 'password',
        ]);

        $this->assertGuest();
        $response->assertSessionHasErrors('email');
    }

    public function test_active_instructor_can_log_in(): void
    {
        $instructor = User::factory()->create(['status' => 'active']);
        $instructor->assignRole('instructor');

        $response = $this->post('/login', [
            'email' => $instructor->email,
            'password' => 'password',
        ]);

        $this->assertAuthenticatedAs($instructor);
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_suspending_a_user_mid_session_logs_them_out_on_next_request(): void
    {
        $student = User::factory()->create(['status' => 'active']);
        $student->assignRole('student');

        $this->actingAs($student);

        // Simulate an admin suspending them after their session started.
        $student->update(['status' => 'suspended']);

        $response = $this->get('/student/dashboard');

        $this->assertGuest();
        $response->assertRedirect(route('login'));
    }
}
