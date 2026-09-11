<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CertificateTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_student_who_completed_the_course_can_view_its_certificate(): void
    {
        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $student = User::factory()->create();
        $student->assignRole('student');
        $course = Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'Completed Course',
            'slug' => 'completed-course',
            'status' => 'published',
        ]);
        $course->enrollments()->create([
            'student_id' => $student->id,
            'status' => 'completed',
            'enrolled_at' => now(),
            'completed_at' => now(),
        ]);

        $this->actingAs($student)
            ->get(route('certificates.show', $course))
            ->assertOk();
    }

    public function test_a_student_who_has_not_completed_the_course_cannot_view_its_certificate(): void
    {
        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $student = User::factory()->create();
        $student->assignRole('student');
        $course = Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'In Progress Course',
            'slug' => 'in-progress-course',
            'status' => 'published',
        ]);
        $course->enrollments()->create([
            'student_id' => $student->id,
            'status' => 'active',
            'enrolled_at' => now(),
        ]);

        $this->actingAs($student)
            ->get(route('certificates.show', $course))
            ->assertNotFound();
    }

    public function test_a_student_who_completed_the_course_can_download_a_pdf_certificate(): void
    {
        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $student = User::factory()->create();
        $student->assignRole('student');
        $course = Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'Downloadable Certificate Course',
            'slug' => 'downloadable-certificate-course',
            'status' => 'published',
        ]);
        $course->enrollments()->create([
            'student_id' => $student->id,
            'status' => 'completed',
            'enrolled_at' => now(),
            'completed_at' => now(),
        ]);

        $response = $this->actingAs($student)
            ->get(route('certificates.download', $course));

        $response->assertOk();
        $response->assertHeader('content-type', 'application/pdf');
    }

    public function test_a_different_students_completed_certificate_is_not_visible(): void
    {
        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $completedStudent = User::factory()->create();
        $completedStudent->assignRole('student');
        $otherStudent = User::factory()->create();
        $otherStudent->assignRole('student');
        $course = Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'Someone Elses Course',
            'slug' => 'someone-elses-course',
            'status' => 'published',
        ]);
        $course->enrollments()->create([
            'student_id' => $completedStudent->id,
            'status' => 'completed',
            'enrolled_at' => now(),
            'completed_at' => now(),
        ]);

        $this->actingAs($otherStudent)
            ->get(route('certificates.show', $course))
            ->assertNotFound();
    }
}
