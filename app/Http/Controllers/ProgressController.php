<?php

namespace App\Http\Controllers;

use App\Models\Lesson;
use App\Notifications\CourseCompleted;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProgressController extends Controller
{
    private const COMPLETION_THRESHOLD = 90;

    public function update(Request $request, Lesson $lesson): JsonResponse
    {
        $user = $request->user();
        $course = $lesson->module->course;

        abort_unless($user->hasRole('student'), 403);
        abort_unless(
            $course->enrollments()->where('student_id', $user->id)->exists(),
            403,
            'You must be enrolled in this course to track progress.'
        );

        $validated = $request->validate([
            'watched_seconds' => ['nullable', 'integer', 'min:0'],
            'video_duration_seconds' => ['nullable', 'integer', 'min:1'],
            'completed' => ['sometimes', 'boolean'],
        ]);

        $data = [
            'last_watched_at' => now(),
        ];

        if (isset($validated['watched_seconds'])) {
            $data['watched_seconds'] = $validated['watched_seconds'];
        }

        if (isset($validated['video_duration_seconds'])) {
            $data['video_duration_seconds'] = $validated['video_duration_seconds'];
        }

        if (isset($data['watched_seconds'], $data['video_duration_seconds']) && $data['video_duration_seconds'] > 0) {
            $percent = (int) min(100, round($data['watched_seconds'] / $data['video_duration_seconds'] * 100));
            $data['progress_percentage'] = $percent;

            // Completion is monotonic: once a lesson is marked complete, a
            // later rewatch that hasn't (yet) reached the threshold again
            // must not un-complete it. Omitting the key here - rather than
            // setting it to false - leaves whatever value is already
            // stored untouched, since this is an updateOrCreate.
            if ($percent >= self::COMPLETION_THRESHOLD) {
                $data['is_completed'] = true;
            }
        }

        if (array_key_exists('completed', $validated)) {
            $data['is_completed'] = $validated['completed'];
            if ($validated['completed']) {
                $data['progress_percentage'] = 100;
            }
        }

        $progress = $lesson->progress()->updateOrCreate(
            ['student_id' => $user->id],
            $data
        );

        if ($progress->is_completed) {
            $this->markCourseCompletedIfFinished($user, $course);
        }

        return response()->json([
            'progress_percentage' => $progress->progress_percentage,
            'is_completed' => $progress->is_completed,
        ]);
    }

    /**
     * A course has no explicit "finish" action - completion is derived from
     * every lesson being marked done. Once that happens, flip the
     * enrollment to 'completed' and notify the student, but only the first
     * time (re-checking a lesson that was already complete would otherwise
     * re-fire the notification on every subsequent lesson view).
     */
    private function markCourseCompletedIfFinished($user, $course): void
    {
        $enrollment = $course->enrollments()->where('student_id', $user->id)->first();

        if (! $enrollment || $enrollment->status === 'completed') {
            return;
        }

        $lessonIds = $course->modules()->with('lessons:id,module_id')->get()
            ->flatMap->lessons->pluck('id');

        if ($lessonIds->isEmpty()) {
            return;
        }

        $completedCount = $user->lessonProgress()
            ->where('is_completed', true)
            ->whereIn('lesson_id', $lessonIds)
            ->count();

        if ($completedCount < $lessonIds->count()) {
            return;
        }

        $enrollment->update(['status' => 'completed', 'completed_at' => now()]);
        $user->notify(new CourseCompleted($course));
    }
}
