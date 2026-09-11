<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_screen_can_be_rendered(): void
    {
        $response = $this->get('/register');

        $response->assertStatus(200);
    }

    public function test_new_student_can_register_and_is_active_immediately(): void
    {
        $response = $this->post('/register', [
            'name' => 'Test Student',
            'email' => 'student@example.com',
            'password' => 'Password123',
            'password_confirmation' => 'Password123',
            'role' => 'student',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('dashboard', absolute: false));

        $user = User::whereEmail('student@example.com')->firstOrFail();
        $this->assertSame('active', $user->status);
        $this->assertTrue($user->hasRole('student'));
    }

    public function test_new_instructor_registers_as_pending_and_is_not_logged_in(): void
    {
        $response = $this->post('/register', [
            'name' => 'Test Instructor',
            'email' => 'instructor@example.com',
            'password' => 'Password123',
            'password_confirmation' => 'Password123',
            'role' => 'instructor',
        ]);

        $this->assertGuest();
        $response->assertRedirect(route('login'));

        $user = User::whereEmail('instructor@example.com')->firstOrFail();
        $this->assertSame('pending', $user->status);
        $this->assertTrue($user->hasRole('instructor'));
    }

    public function test_registration_requires_a_valid_role(): void
    {
        $response = $this->post('/register', [
            'name' => 'Test User',
            'email' => 'norole@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role' => 'admin',
        ]);

        $response->assertSessionHasErrors('role');
        $this->assertGuest();
    }
}
