<?php

namespace Tests\Unit;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\LessonProgress;
use App\Models\Lesson;
use App\Models\Module;
use App\Models\QuizAttempt;
use App\Models\Quiz;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_user_can_be_assigned_a_role_and_check_it(): void
    {
        $user = User::factory()->create();
        $user->assignRole('instructor');

        $this->assertTrue($user->hasRole('instructor'));
        $this->assertFalse($user->hasRole('admin'));
    }

    public function test_courses_relationship_returns_only_courses_the_user_instructs(): void
    {
        $instructor = User::factory()->create();
        $otherInstructor = User::factory()->create();

        Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'Mine',
            'slug' => 'mine-'.uniqid(),
            'status' => 'draft',
        ]);
        Course::create([
            'instructor_id' => $otherInstructor->id,
            'title' => 'Not mine',
            'slug' => 'not-mine-'.uniqid(),
            'status' => 'draft',
        ]);

        $this->assertCount(1, $instructor->courses);
        $this->assertSame('Mine', $instructor->courses->first()->title);
    }

    public function test_enrolledCourses_returns_courses_the_student_enrolled_in_with_pivot_status(): void
    {
        $student = User::factory()->create();
        $instructor = User::factory()->create();
        $course = Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'Enrolled Course',
            'slug' => 'enrolled-course-'.uniqid(),
            'status' => 'published',
        ]);

        Enrollment::create([
            'student_id' => $student->id,
            'course_id' => $course->id,
            'status' => 'active',
            'enrolled_at' => now(),
        ]);

        $enrolled = $student->enrolledCourses;

        $this->assertCount(1, $enrolled);
        $this->assertSame('active', $enrolled->first()->pivot->status);
    }

    public function test_lessonProgress_and_quizAttempts_relationships_belong_to_the_student(): void
    {
        $student = User::factory()->create();
        $instructor = User::factory()->create();
        $course = Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'Progress Course',
            'slug' => 'progress-course-'.uniqid(),
            'status' => 'published',
        ]);
        $module = Module::create([
            'course_id' => $course->id,
            'title' => 'Module 1',
            'order' => 1,
        ]);
        $lesson = Lesson::create([
            'module_id' => $module->id,
            'title' => 'Lesson 1',
            'content_type' => 'text',
            'content_body' => 'Hello',
            'order' => 1,
        ]);
        $quiz = Quiz::create([
            'module_id' => $module->id,
            'title' => 'Quiz 1',
            'pass_percentage' => 70,
        ]);

        LessonProgress::create([
            'student_id' => $student->id,
            'lesson_id' => $lesson->id,
            'is_completed' => true,
        ]);
        QuizAttempt::create([
            'student_id' => $student->id,
            'quiz_id' => $quiz->id,
            'score_percent' => 80,
            'passed' => true,
            'submitted_at' => now(),
        ]);

        $this->assertCount(1, $student->lessonProgress);
        $this->assertCount(1, $student->quizAttempts);
        $this->assertTrue($student->quizAttempts->first()->passed);
    }
}
