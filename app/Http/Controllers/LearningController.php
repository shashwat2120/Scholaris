<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ChecksCourseAccess;
use App\Models\Course;
use App\Models\Lesson;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LearningController extends Controller
{
    use ChecksCourseAccess;

    public function show(Request $request, Course $course, Lesson $lesson): Response|RedirectResponse
    {
        $user = $request->user();
        $this->authorizeCourseAccess($user, $course);

        abort_unless($lesson->module->course_id === $course->id, 404);

        $modules = $this->buildModulesNav($course, $user);

        $lessonNav = collect($modules)->flatMap(fn ($m) => $m['lessons'])->firstWhere('id', $lesson->id);

        if ($lessonNav['locked'] ?? false) {
            return redirect()
                ->route('catalog.show', $course->slug)
                ->with('error', 'Complete the previous lesson before continuing to this one.');
        }

        $allLessons = $course->modules->flatMap->lessons;
        $completedCount = collect($modules)
            ->flatMap(fn ($m) => $m['lessons'])
            ->where('completed', true)
            ->count();

        $lessonIndex = $allLessons->search(fn ($l) => $l->id === $lesson->id);
        $previousLesson = $lessonIndex > 0 ? $allLessons[$lessonIndex - 1] : null;
        $nextLesson = $lessonIndex < $allLessons->count() - 1 ? $allLessons[$lessonIndex + 1] : null;

        $nextLessonNav = $nextLesson
            ? collect($modules)->flatMap(fn ($m) => $m['lessons'])->firstWhere('id', $nextLesson->id)
            : null;

        $progress = $user->lessonProgress()->where('lesson_id', $lesson->id)->first();

        $comments = $lesson->comments()
            ->with(['user:id,name', 'replies.user:id,name'])
            ->get()
            ->map(fn ($comment) => $this->formatComment($comment, $course->instructor_id));

        return Inertia::render('Learn/Show', [
            'course' => $course->only(['id', 'title', 'slug']),
            'modules' => $modules,
            'lesson' => $lesson,
            'comments' => $comments,
            'currentUserId' => $user->id,
            'canModerateComments' => $user->hasRole('admin') || $course->instructor_id === $user->id,
            'progress' => $progress ? [
                'watched_seconds' => $progress->watched_seconds,
                'progress_percentage' => $progress->progress_percentage,
                'is_completed' => $progress->is_completed,
            ] : null,
            'courseProgressPercent' => $allLessons->count() > 0
                ? (int) round($completedCount / $allLessons->count() * 100)
                : 0,
            'completedCount' => $completedCount,
            'totalLessons' => $allLessons->count(),
            'previousLessonId' => $previousLesson?->id,
            'nextLessonId' => $nextLesson?->id,
            'nextLessonLocked' => $nextLessonNav['locked'] ?? false,
        ]);
    }

    private function formatComment($comment, int $instructorId): array
    {
        return [
            'id' => $comment->id,
            'body' => $comment->body,
            'created_at' => $comment->created_at->diffForHumans(),
            'user' => [
                'id' => $comment->user->id,
                'name' => $comment->user->name,
                'is_instructor' => $comment->user_id === $instructorId,
            ],
            'replies' => $comment->replies->map(fn ($reply) => $this->formatComment($reply, $instructorId))->all(),
        ];
    }
}
