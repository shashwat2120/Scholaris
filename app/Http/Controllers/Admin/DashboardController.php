<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\LessonProgress;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $enrollments = Enrollment::with('course.modules.lessons')->get();

        $completedByStudent = LessonProgress::where('is_completed', true)
            ->get(['student_id', 'lesson_id'])
            ->groupBy('student_id')
            ->map(fn ($rows) => $rows->pluck('lesson_id'));

        $progressPercents = $enrollments
            ->map(function ($enrollment) use ($completedByStudent) {
                $lessonIds = $enrollment->course->modules->flatMap->lessons->pluck('id');

                if ($lessonIds->isEmpty()) {
                    return null;
                }

                $completed = $completedByStudent
                    ->get($enrollment->student_id, collect())
                    ->intersect($lessonIds)
                    ->count();

                return $completed / $lessonIds->count() * 100;
            })
            ->filter(fn ($v) => $v !== null);

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'students' => User::role('student')->count(),
                'instructors' => User::role('instructor')->where('status', 'active')->count(),
                'pendingInstructors' => User::role('instructor')->where('status', 'pending')->count(),
                'courses' => Course::count(),
                'publishedCourses' => Course::where('status', 'published')->count(),
                'draftCourses' => Course::where('status', 'draft')->count(),
                'enrollments' => $enrollments->count(),
                'averageProgress' => $progressPercents->isEmpty()
                    ? 0
                    : (int) round($progressPercents->avg()),
            ],
        ]);
    }
}
