<?php

namespace App\Policies;

use App\Models\Course;
use App\Models\User;

class CoursePolicy
{
    /**
     * Anyone (including guests) can browse the course catalog.
     */
    public function viewAny(?User $user): bool
    {
        return true;
    }

    /**
     * Published courses are visible to everyone; drafts/archived courses
     * are only visible to their owning instructor or an admin.
     */
    public function view(?User $user, Course $course): bool
    {
        if ($course->status === 'published') {
            return true;
        }

        return $user !== null && $this->owns($user, $course);
    }

    /**
     * Only active admins and instructors can create courses.
     */
    public function create(User $user): bool
    {
        return $user->status === 'active' && $user->hasAnyRole(['admin', 'instructor']);
    }

    /**
     * Admins can edit any course; instructors only their own (while active).
     */
    public function update(User $user, Course $course): bool
    {
        return $this->owns($user, $course);
    }

    public function delete(User $user, Course $course): bool
    {
        return $this->owns($user, $course);
    }

    public function publish(User $user, Course $course): bool
    {
        return $this->owns($user, $course);
    }

    /**
     * Admin, or the active instructor who owns the course.
     */
    private function owns(User $user, Course $course): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        return $user->status === 'active'
            && $user->hasRole('instructor')
            && $course->instructor_id === $user->id;
    }
}
