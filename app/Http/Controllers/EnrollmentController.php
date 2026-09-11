<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Notifications\NewEnrollment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class EnrollmentController extends Controller
{
    public function store(Request $request, Course $course): RedirectResponse
    {
        $user = $request->user();

        abort_unless($user->hasRole('student'), 403);
        abort_unless($course->status === 'published', 404);

        $alreadyEnrolled = $course->enrollments()->where('student_id', $user->id)->exists();

        if ($alreadyEnrolled) {
            return back()->with('success', 'You are already enrolled in this course.');
        }

        $course->enrollments()->create([
            'student_id' => $user->id,
            'status' => 'active',
            'enrolled_at' => now(),
        ]);

        $course->instructor->notify(new NewEnrollment($user, $course));

        return redirect()
            ->route('student.dashboard')
            ->with('success', "You're enrolled in {$course->title}.");
    }
}
