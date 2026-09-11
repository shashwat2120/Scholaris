<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $student = $request->user();

        $enrollments = $student->enrollments()
            ->with(['course.modules.lessons'])
            ->orderByDesc('enrolled_at')
            ->get();

        $completedLessonIds = $student->lessonProgress()
            ->where('is_completed', true)
            ->pluck('lesson_id');

        $courses = $enrollments->map(function ($enrollment) use ($completedLessonIds) {
            $course = $enrollment->course;
            $lessons = $course->modules->flatMap->lessons->sortBy([
                fn ($a, $b) => $a->module_id <=> $b->module_id,
                fn ($a, $b) => $a->order <=> $b->order,
            ])->values();

            $completed = $lessons->pluck('id')->intersect($completedLessonIds)->count();
            $nextLesson = $lessons->first(fn ($l) => ! $completedLessonIds->contains($l->id)) ?? $lessons->first();

            return [
                'id' => $course->id,
                'title' => $course->title,
                'slug' => $course->slug,
                'thumbnail_path' => $course->thumbnail_path,
                'status' => $enrollment->status,
                'total_lessons' => $lessons->count(),
                'completed_lessons' => $completed,
                'progress_percent' => $lessons->isEmpty()
                    ? 0
                    : (int) round($completed / $lessons->count() * 100),
                'resume_lesson_id' => $nextLesson?->id,
            ];
        });

        return Inertia::render('Student/Dashboard', [
            'courses' => $courses,
            'stats' => [
                'enrolledCourses' => $courses->count(),
                'completedCourses' => $courses->where('progress_percent', 100)->count(),
            ],
        ]);
    }
}
