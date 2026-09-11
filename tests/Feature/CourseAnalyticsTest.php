<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Lesson;
use App\Models\Module;
use App\Models\Quiz;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CourseAnalyticsTest extends TestCase
{
    use RefreshDatabase;

    private function makeCourseWithContent(User $instructor): Course
    {
        $course = Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'Analytics Course',
            'slug' => 'analytics-course',
            'status' => 'published',
        ]);
        $module = Module::create(['course_id' => $course->id, 'title' => 'M1', 'order' => 1]);
        Lesson::create([
            'module_id' => $module->id,
            'title' => 'L1',
            'content_type' => 'text',
            'content_body' => 'Hello',
            'order' => 1,
        ]);
        $quiz = Quiz::create(['module_id' => $module->id, 'title' => 'Q1', 'pass_score_percent' => 70]);
        $question = $quiz->questions()->create(['question_text' => 'What is 2+2?', 'order' => 1]);
        $question->options()->create(['option_text' => '4', 'is_correct' => true]);
        $question->options()->create(['option_text' => '5', 'is_correct' => false]);

        return $course;
    }

    public function test_the_owning_instructor_can_view_course_analytics(): void
    {
        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $course = $this->makeCourseWithContent($instructor);

        $this->actingAs($instructor)
            ->get(route('courses.analytics', $course))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Courses/Analytics')
                ->where('course.title', 'Analytics Course')
                ->has('lessonFunnel', 1)
                ->has('quizzes', 1)
            );
    }

    public function test_admin_can_view_any_courses_analytics(): void
    {
        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $course = $this->makeCourseWithContent($instructor);

        $this->actingAs($admin)
            ->get(route('courses.analytics', $course))
            ->assertOk();
    }

    public function test_another_instructor_cannot_view_this_courses_analytics(): void
    {
        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $otherInstructor = User::factory()->create();
        $otherInstructor->assignRole('instructor');
        $course = $this->makeCourseWithContent($instructor);

        $this->actingAs($otherInstructor)
            ->get(route('courses.analytics', $course))
            ->assertForbidden();
    }

    public function test_a_student_cannot_view_course_analytics(): void
    {
        $instructor = User::factory()->create();
        $instructor->assignRole('instructor');
        $student = User::factory()->create();
        $student->assignRole('student');
        $course = $this->makeCourseWithContent($instructor);

        $this->actingAs($student)
            ->get(route('courses.analytics', $course))
            ->assertForbidden();
    }
}
