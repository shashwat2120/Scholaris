<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\Module;
use App\Models\User;
use App\Notifications\CourseCompleted;
use App\Notifications\CourseStatusChangedByAdmin;
use App\Notifications\CourseUpdatedByAdmin;
use App\Notifications\InstructorStatusChanged;
use App\Notifications\NewEnrollment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class NotificationTest extends TestCase
{
    use RefreshDatabase;

    public function test_approving_an_instructor_notifies_them(): void
    {
        Notification::fake();

        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $instructor = User::factory()->create(['status' => 'pending']);
        $instructor->assignRole('instructor');

        $this->actingAs($admin)
            ->patch(route('admin.instructors.approve', $instructor))
            ->assertRedirect();

        Notification::assertSentTo($instructor, InstructorStatusChanged::class);
    }

    public function test_enrolling_notifies_the_course_instructor(): void
    {
        Notification::fake();

        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $student = User::factory()->create();
        $student->assignRole('student');
        $course = Course::create([
            'instructor_id' => $instructor->id,
            'category_id' => Category::create(['name' => 'General', 'slug' => 'general'])->id,
            'title' => 'A Course',
            'slug' => 'a-course',
            'status' => 'published',
        ]);

        $this->actingAs($student)
            ->post(route('enrollments.store', $course))
            ->assertRedirect();

        Notification::assertSentTo($instructor, NewEnrollment::class);
    }

    public function test_completing_every_lesson_marks_the_course_completed_and_notifies_the_student(): void
    {
        Notification::fake();

        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $student = User::factory()->create();
        $student->assignRole('student');
        $course = Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'One Lesson Course',
            'slug' => 'one-lesson-course',
            'status' => 'published',
        ]);
        $module = Module::create(['course_id' => $course->id, 'title' => 'M1', 'order' => 1]);
        $lesson = Lesson::create([
            'module_id' => $module->id,
            'title' => 'L1',
            'content_type' => 'text',
            'content_body' => 'Hello',
            'order' => 1,
        ]);
        $course->enrollments()->create([
            'student_id' => $student->id,
            'status' => 'active',
            'enrolled_at' => now(),
        ]);

        $this->actingAs($student)
            ->postJson(route('progress.update', $lesson), ['completed' => true])
            ->assertOk();

        Notification::assertSentTo($student, CourseCompleted::class);
        $this->assertSame(
            'completed',
            $course->enrollments()->where('student_id', $student->id)->first()->status
        );
    }

    public function test_admin_editing_a_course_notifies_its_instructor(): void
    {
        Notification::fake();

        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $course = Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'A Course',
            'slug' => 'a-course',
            'status' => 'draft',
        ]);

        $this->actingAs($admin)
            ->put(route('courses.update', $course), [
                'title' => 'An Updated Course',
            ])
            ->assertRedirect();

        Notification::assertSentTo($instructor, CourseUpdatedByAdmin::class);
    }

    public function test_instructor_editing_their_own_course_does_not_notify_themselves(): void
    {
        Notification::fake();

        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $course = Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'A Course',
            'slug' => 'a-course',
            'status' => 'draft',
        ]);

        $this->actingAs($instructor)
            ->put(route('courses.update', $course), [
                'title' => 'An Updated Course',
            ])
            ->assertRedirect();

        Notification::assertNothingSent();
    }

    public function test_admin_publishing_a_course_notifies_its_instructor(): void
    {
        Notification::fake();

        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $course = Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'A Course',
            'slug' => 'a-course',
            'status' => 'draft',
        ]);

        $this->actingAs($admin)
            ->patch(route('courses.publish', $course), ['status' => 'published'])
            ->assertRedirect();

        Notification::assertSentTo($instructor, CourseStatusChangedByAdmin::class);
    }
}
