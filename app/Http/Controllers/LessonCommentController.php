<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ChecksCourseAccess;
use App\Models\Lesson;
use App\Models\LessonComment;
use App\Notifications\NewLessonQuestion;
use App\Notifications\NewLessonReply;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class LessonCommentController extends Controller
{
    use ChecksCourseAccess;

    public function store(Request $request, Lesson $lesson): RedirectResponse
    {
        $user = $request->user();
        $course = $lesson->module->course;

        $this->authorizeCourseAccess($user, $course);

        $validated = $request->validate([
            'body' => ['required', 'string', 'max:2000'],
            'parent_id' => ['nullable', 'exists:lesson_comments,id'],
        ]);

        $parent = null;
        if (! empty($validated['parent_id'])) {
            $parent = LessonComment::where('lesson_id', $lesson->id)->findOrFail($validated['parent_id']);
        }

        $comment = LessonComment::create([
            'lesson_id' => $lesson->id,
            'user_id' => $user->id,
            'parent_id' => $parent?->id,
            'body' => $validated['body'],
        ]);

        if ($parent) {
            if ($parent->user_id !== $user->id) {
                $parent->user->notify(new NewLessonReply($comment));
            }
        } elseif ($course->instructor_id !== $user->id) {
            $course->instructor->notify(new NewLessonQuestion($comment));
        }

        return back()->with('success', $parent ? 'Reply posted.' : 'Question posted.');
    }

    public function destroy(Request $request, LessonComment $comment): RedirectResponse
    {
        $user = $request->user();
        $course = $comment->lesson->module->course;

        abort_unless(
            $comment->user_id === $user->id || $user->hasRole('admin') || $course->instructor_id === $user->id,
            403
        );

        $comment->delete();

        return back()->with('success', 'Comment removed.');
    }
}
