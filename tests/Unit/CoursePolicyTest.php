<?php

namespace Tests\Unit;

use App\Models\Course;
use App\Models\User;
use App\Policies\CoursePolicy;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Unit tests for CoursePolicy in isolation - calling the policy class
 * directly rather than going through HTTP routes/middleware (that
 * integration-level coverage lives in tests/Feature/CourseOwnershipTest.php).
 */
class CoursePolicyTest extends TestCase
{
    use RefreshDatabase;

    private CoursePolicy $policy;

    protected function setUp(): void
    {
        parent::setUp();
        $this->policy = new CoursePolicy();
    }

    private function makeUser(string $role, string $status = 'active'): User
    {
        $user = User::factory()->create(['status' => $status]);
        $user->assignRole($role);

        return $user;
    }

    private function makeCourse(User $instructor, string $status = 'draft'): Course
    {
        return Course::create([
            'instructor_id' => $instructor->id,
            'title' => 'Sample Course',
            'slug' => 'sample-course-'.uniqid(),
            'status' => $status,
        ]);
    }

    public function test_viewAny_allows_everyone_including_guests(): void
    {
        $this->assertTrue($this->policy->viewAny(null));
        $this->assertTrue($this->policy->viewAny($this->makeUser('student')));
    }

    public function test_view_allows_anyone_to_see_a_published_course(): void
    {
        $owner = $this->makeUser('instructor');
        $course = $this->makeCourse($owner, 'published');

        $this->assertTrue($this->policy->view(null, $course));
        $this->assertTrue($this->policy->view($this->makeUser('student'), $course));
    }

    public function test_view_hides_a_draft_course_from_everyone_except_owner_and_admin(): void
    {
        $owner = $this->makeUser('instructor');
        $otherInstructor = $this->makeUser('instructor');
        $admin = $this->makeUser('admin');
        $course = $this->makeCourse($owner, 'draft');

        $this->assertFalse($this->policy->view(null, $course));
        $this->assertFalse($this->policy->view($otherInstructor, $course));
        $this->assertTrue($this->policy->view($owner, $course));
        $this->assertTrue($this->policy->view($admin, $course));
    }

    public function test_create_requires_admin_or_active_instructor(): void
    {
        $activeInstructor = $this->makeUser('instructor');
        $pendingInstructor = $this->makeUser('instructor', 'pending');
        $suspendedInstructor = $this->makeUser('instructor', 'suspended');
        $student = $this->makeUser('student');
        $admin = $this->makeUser('admin');

        $this->assertTrue($this->policy->create($activeInstructor));
        $this->assertTrue($this->policy->create($admin));
        $this->assertFalse($this->policy->create($pendingInstructor));
        $this->assertFalse($this->policy->create($suspendedInstructor));
        $this->assertFalse($this->policy->create($student));
    }

    public function test_update_allows_only_the_owning_active_instructor_or_admin(): void
    {
        $owner = $this->makeUser('instructor');
        $otherInstructor = $this->makeUser('instructor');
        $admin = $this->makeUser('admin');
        $course = $this->makeCourse($owner);

        $this->assertTrue($this->policy->update($owner, $course));
        $this->assertTrue($this->policy->update($admin, $course));
        $this->assertFalse($this->policy->update($otherInstructor, $course));
    }

    public function test_update_denies_a_suspended_owner(): void
    {
        $owner = $this->makeUser('instructor');
        $course = $this->makeCourse($owner);

        $owner->update(['status' => 'suspended']);

        $this->assertFalse($this->policy->update($owner->fresh(), $course));
    }

    public function test_delete_and_publish_follow_the_same_ownership_rule_as_update(): void
    {
        $owner = $this->makeUser('instructor');
        $otherInstructor = $this->makeUser('instructor');
        $course = $this->makeCourse($owner);

        $this->assertTrue($this->policy->delete($owner, $course));
        $this->assertTrue($this->policy->publish($owner, $course));
        $this->assertFalse($this->policy->delete($otherInstructor, $course));
        $this->assertFalse($this->policy->publish($otherInstructor, $course));
    }
}
