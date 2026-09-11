<?php

namespace Tests\Unit;

use App\Models\Category;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Module;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CourseModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_instructor_relationship_resolves_the_owning_user(): void
    {
        $instructor = User::factory()->create(['name' => 'Ada Lovelace']);
        $course = Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'A Course',
            'slug' => 'a-course-'.uniqid(),
            'status' => 'draft',
        ]);

        $this->assertSame('Ada Lovelace', $course->instructor->name);
    }

    public function test_category_relationship_resolves_the_assigned_category(): void
    {
        $instructor = User::factory()->create();
        $category = Category::create(['name' => 'Web Development', 'slug' => 'web-development-'.uniqid()]);
        $course = Course::create([
            'instructor_id' => $instructor->id,
            'category_id' => $category->id,
            'title' => 'A Course',
            'slug' => 'a-course-'.uniqid(),
            'status' => 'draft',
        ]);

        $this->assertSame('Web Development', $course->category->name);
    }

    public function test_modules_relationship_is_ordered_by_the_order_column(): void
    {
        $instructor = User::factory()->create();
        $course = Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'Ordered Course',
            'slug' => 'ordered-course-'.uniqid(),
            'status' => 'draft',
        ]);

        Module::create(['course_id' => $course->id, 'title' => 'Second', 'order' => 2]);
        Module::create(['course_id' => $course->id, 'title' => 'First', 'order' => 1]);

        $this->assertSame(['First', 'Second'], $course->modules->pluck('title')->all());
    }

    public function test_students_relationship_returns_enrolled_users_via_pivot(): void
    {
        $instructor = User::factory()->create();
        $student = User::factory()->create();
        $course = Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'Enroll Course',
            'slug' => 'enroll-course-'.uniqid(),
            'status' => 'published',
        ]);

        Enrollment::create([
            'student_id' => $student->id,
            'course_id' => $course->id,
            'status' => 'active',
            'enrolled_at' => now(),
        ]);

        $this->assertCount(1, $course->students);
        $this->assertTrue($course->students->contains($student));
    }
}
