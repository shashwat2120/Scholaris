<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Course;
use App\Models\User;

trait ChecksCourseAccess
{
    /**
     * The owning instructor or an admin may always access a course's
     * content (including drafts, for preview). A student needs an existing
     * enrollment; once enrolled, they keep access even if the course is
     * later archived (archiving only blocks *new* enrollment - see
     * EnrollmentController), so an archive doesn't strand students mid
     * course. Draft courses never have enrollments, but the check is kept
     * as a defensive guard against a student reaching a course that was
     * unpublished back to draft after they enrolled.
     */
    private function authorizeCourseAccess(User $user, Course $course): void
    {
        $isOwnerOrAdmin = $user->hasRole('admin') || $course->instructor_id === $user->id;

        if ($isOwnerOrAdmin) {
            return;
        }

        abort_unless(
            $course->enrollments()->where('student_id', $user->id)->exists(),
            403,
            'You must be enrolled in this course to view its content.'
        );
        abort_if($course->status === 'draft', 404);
    }

    /**
     * Build the sidebar navigation data: modules with their lessons
     * (completion state) and quiz (best attempt, if any), plus whether each
     * item is locked. Course content unlocks sequentially: a lesson or quiz
     * is locked until the item immediately before it (in module order, then
     * lesson order, with each module's quiz coming after its lessons) has
     * been completed or passed. The course owner and admins always see
     * everything unlocked, since they need to review/preview content.
     */
    private function buildModulesNav(Course $course, User $user): array
    {
        $course->loadMissing([
            'modules' => fn ($q) => $q->orderBy('order'),
            'modules.lessons' => fn ($q) => $q->orderBy('order'),
            'modules.quiz',
        ]);

        $allLessonIds = $course->modules->flatMap->lessons->pluck('id');

        $completedLessonIds = $user->lessonProgress()
            ->where('is_completed', true)
            ->whereIn('lesson_id', $allLessonIds)
            ->pluck('lesson_id');

        $quizIds = $course->modules->pluck('quiz.id')->filter();
        $bestAttempts = $user->quizAttempts()
            ->whereIn('quiz_id', $quizIds)
            ->get()
            ->groupBy('quiz_id')
            ->map(fn ($attempts) => $attempts->contains('passed', true));

        $isOwnerOrAdmin = $user->hasRole('admin') || $course->instructor_id === $user->id;
        $previousDone = true;

        return $course->modules->map(function ($module) use ($completedLessonIds, $bestAttempts, $isOwnerOrAdmin, &$previousDone) {
            $lessons = $module->lessons->map(function ($l) use ($completedLessonIds, $isOwnerOrAdmin, &$previousDone) {
                $completed = $completedLessonIds->contains($l->id);
                $locked = ! $isOwnerOrAdmin && ! $previousDone;
                $previousDone = $completed;

                return [
                    'id' => $l->id,
                    'title' => $l->title,
                    'content_type' => $l->content_type,
                    'completed' => $completed,
                    'locked' => $locked,
                ];
            });

            $quiz = null;
            if ($module->quiz) {
                $passed = $bestAttempts->get($module->quiz->id, false);
                $locked = ! $isOwnerOrAdmin && ! $previousDone;
                $previousDone = $passed;

                $quiz = [
                    'id' => $module->quiz->id,
                    'title' => $module->quiz->title,
                    'passed' => $passed,
                    'locked' => $locked,
                ];
            }

            return [
                'id' => $module->id,
                'title' => $module->title,
                'lessons' => $lessons,
                'quiz' => $quiz,
            ];
        })->all();
    }
}
