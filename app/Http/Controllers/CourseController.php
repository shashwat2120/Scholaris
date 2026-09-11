<?php

namespace App\Http\Controllers;

use App\Http\Requests\CourseRequest;
use App\Models\Category;
use App\Models\Course;
use App\Models\User;
use App\Notifications\CourseStatusChangedByAdmin;
use App\Notifications\CourseUpdatedByAdmin;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CourseController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $courses = Course::query()
            ->when(! $user->hasRole('admin'), fn ($q) => $q->where('instructor_id', $user->id))
            ->with(['category:id,name', 'instructor:id,name'])
            ->withCount(['modules', 'enrollments'])
            ->orderByDesc('created_at')
            ->get();

        return Inertia::render('Courses/Index', [
            'courses' => $courses,
        ]);
    }

    public function create(Request $request): Response
    {
        $this->authorize('create', Course::class);

        return Inertia::render('Courses/Create', [
            'categories' => Category::orderBy('name')->get(['id', 'name']),
            'instructors' => $request->user()->hasRole('admin')
                ? $this->activeInstructors()
                : [],
        ]);
    }

    public function store(CourseRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $isAdmin = $request->user()->hasRole('admin');

        $course = Course::create([
            'instructor_id' => $isAdmin && ! empty($validated['instructor_id'])
                ? $validated['instructor_id']
                : $request->user()->id,
            'category_id' => $validated['category_id'] ?? null,
            'title' => $validated['title'],
            'slug' => $this->uniqueSlug($validated['title']),
            'description' => $validated['description'] ?? null,
            'thumbnail_path' => $request->hasFile('thumbnail')
                ? $request->file('thumbnail')->store('thumbnails', 'public')
                : null,
        ]);

        return redirect()->route('courses.edit', $course)->with('success', 'Course created. Add modules and lessons below.');
    }

    public function edit(Request $request, Course $course): Response
    {
        $this->authorize('view', $course);

        $course->load([
            'category:id,name',
            'instructor:id,name',
            'modules' => fn ($q) => $q->orderBy('order'),
            'modules.lessons' => fn ($q) => $q->orderBy('order'),
            'modules.quiz.questions' => fn ($q) => $q->orderBy('order'),
            'modules.quiz.questions.options',
        ]);

        return Inertia::render('Courses/Edit', [
            'course' => $course,
            'categories' => Category::orderBy('name')->get(['id', 'name']),
            'instructors' => $request->user()->hasRole('admin')
                ? $this->activeInstructors()
                : [],
            'can' => [
                'update' => $request->user()->can('update', $course),
                'publish' => $request->user()->can('publish', $course),
            ],
        ]);
    }

    public function update(CourseRequest $request, Course $course): RedirectResponse
    {
        $validated = $request->validated();
        $user = $request->user();
        $originalInstructorId = $course->instructor_id;

        $course->category_id = $validated['category_id'] ?? null;
        $course->description = $validated['description'] ?? null;

        if ($user->hasRole('admin') && ! empty($validated['instructor_id'])) {
            $course->instructor_id = $validated['instructor_id'];
        }

        if ($validated['title'] !== $course->title) {
            $course->slug = $this->uniqueSlug($validated['title'], $course->id);
        }
        $course->title = $validated['title'];

        if ($request->hasFile('thumbnail')) {
            if ($course->thumbnail_path) {
                Storage::disk('public')->delete($course->thumbnail_path);
            }
            $course->thumbnail_path = $request->file('thumbnail')->store('thumbnails', 'public');
        }

        $course->save();

        if ($user->hasRole('admin') && $originalInstructorId !== $user->id) {
            User::find($originalInstructorId)?->notify(new CourseUpdatedByAdmin($course));
        }

        return back()->with('success', 'Course details updated.');
    }

    public function togglePublish(Request $request, Course $course): RedirectResponse
    {
        $this->authorize('publish', $course);

        $request->validate([
            'status' => [Rule::in(['draft', 'published', 'archived'])],
        ]);

        $course->update(['status' => $request->status]);

        $user = $request->user();
        if ($user->hasRole('admin') && $course->instructor_id !== $user->id) {
            $course->instructor()->first()?->notify(new CourseStatusChangedByAdmin($course, $request->status));
        }

        return back()->with('success', "Course marked as {$request->status}.");
    }

    public function destroy(Course $course): RedirectResponse
    {
        $this->authorize('delete', $course);

        if ($course->thumbnail_path) {
            Storage::disk('public')->delete($course->thumbnail_path);
        }

        $course->delete();

        return redirect()->route('courses.index')->with('success', 'Course deleted.');
    }

    /**
     * @return \Illuminate\Support\Collection<int, array{id: int, name: string}>
     */
    private function activeInstructors()
    {
        return User::role('instructor')
            ->where('status', 'active')
            ->orderBy('name')
            ->get(['id', 'name']);
    }

    private function uniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title);
        $slug = $base;
        $i = 2;

        while (
            Course::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }
}
