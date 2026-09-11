<?php

namespace App\Http\Controllers\Instructor;

use App\Http\Controllers\Controller;
use App\Models\LessonProgress;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $instructor = $request->user();

        $courses = $instructor->courses()
            ->with('modules.lessons', 'enrollments.student:id,name')
            ->orderByDesc('created_at')
            ->get();

        $completedByStudent = LessonProgress::where('is_completed', true)
            ->get(['student_id', 'lesson_id'])
            ->groupBy('student_id')
            ->map(fn ($rows) => $rows->pluck('lesson_id'));

        $courseSummaries = $courses->map(function ($course) use ($completedByStudent) {
            $lessonIds = $course->modules->flatMap->lessons->pluck('id');

            $studentProgress = $course->enrollments->map(function ($enrollment) use ($lessonIds, $completedByStudent) {
                $completed = $completedByStudent
                    ->get($enrollment->student_id, collect())
                    ->intersect($lessonIds)
                    ->count();

                $percent = $lessonIds->isEmpty()
                    ? 0
                    : (int) round($completed / $lessonIds->count() * 100);

                return [
                    'student' => $enrollment->student?->name,
                    'progress_percent' => $percent,
                    'completed_lessons' => $completed,
                    'total_lessons' => $lessonIds->count(),
                ];
            });

            return [
                'id' => $course->id,
                'title' => $course->title,
                'slug' => $course->slug,
                'status' => $course->status,
                'total_students' => $studentProgress->count(),
                'completed_students' => $studentProgress->where('progress_percent', 100)->count(),
                'not_started_students' => $studentProgress->where('progress_percent', 0)->count(),
                'in_progress_students' => $studentProgress
                    ->where('progress_percent', '>', 0)
                    ->where('progress_percent', '<', 100)
                    ->count(),
                'average_progress' => $studentProgress->isEmpty()
                    ? 0
                    : (int) round($studentProgress->avg('progress_percent')),
                'students' => $studentProgress->values(),
            ];
        });

        return Inertia::render('Instructor/Dashboard', [
            'courses' => $courseSummaries,
            'stats' => [
                'totalCourses' => $courses->count(),
                'publishedCourses' => $courses->where('status', 'published')->count(),
                'totalStudents' => $courseSummaries->sum('total_students'),
            ],
        ]);
    }
}
