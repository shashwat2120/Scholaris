<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Review;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function store(Request $request, Course $course): RedirectResponse
    {
        $user = $request->user();

        abort_unless($user->hasRole('student'), 403);
        abort_unless(
            $course->enrollments()->where('student_id', $user->id)->exists(),
            403,
            'You must be enrolled in this course to leave a review.'
        );

        $validated = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'comment' => ['nullable', 'string', 'max:1000'],
        ]);

        $course->reviews()->updateOrCreate(
            ['student_id' => $user->id],
            $validated
        );

        return back()->with('success', 'Thanks for your review.');
    }

    public function destroy(Request $request, Review $review): RedirectResponse
    {
        abort_unless(
            $review->student_id === $request->user()->id || $request->user()->hasRole('admin'),
            403
        );

        $review->delete();

        return back()->with('success', 'Review removed.');
    }
}
