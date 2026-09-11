<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Course;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public function index(Request $request): Response
    {
        $courses = Course::query()
            ->where('status', 'published')
            ->with(['category:id,name', 'instructor:id,name'])
            ->withCount('modules')
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->when($request->category, fn ($q) => $q->whereHas(
                'category',
                fn ($c) => $c->where('slug', $request->category)
            ))
            ->when($request->search, fn ($q) => $q->where(
                fn ($w) => $w->where('title', 'like', '%'.$request->search.'%')
                    ->orWhere('description', 'like', '%'.$request->search.'%')
                    ->orWhereHas(
                        'instructor',
                        fn ($i) => $i->where('name', 'like', '%'.$request->search.'%')
                    )
            ))
            ->orderByDesc('created_at')
            ->paginate(9)
            ->withQueryString();

        return Inertia::render('Catalog/Index', [
            'courses' => $courses,
            'categories' => Category::orderBy('name')->get(['id', 'name', 'slug']),
            'selectedCategory' => $request->category,
            'search' => $request->search,
        ]);
    }

    public function show(Request $request, Course $course): Response
    {
        abort_unless($course->status === 'published', 404);

        $course->load([
            'category:id,name',
            'instructor:id,name',
            'modules' => fn ($q) => $q->orderBy('order'),
            'modules.lessons' => fn ($q) => $q->orderBy('order'),
            'modules.quiz',
            'reviews' => fn ($q) => $q->with('student:id,name')->latest(),
        ]);
        $course->loadAvg('reviews', 'rating');

        $user = $request->user();
        $enrollment = $user
            ? $course->enrollments()->where('student_id', $user->id)->first()
            : null;

        return Inertia::render('Catalog/Show', [
            'course' => $course,
            'isEnrolled' => $enrollment !== null,
            'canEnroll' => $user !== null && $user->hasRole('student'),
            'myReview' => $user
                ? $course->reviews->firstWhere('student_id', $user->id)
                : null,
        ]);
    }
}
