<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Notifications\InstructorStatusChanged;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InstructorController extends Controller
{
    public function index(Request $request): Response
    {
        $instructors = User::role('instructor')
            ->withTrashed()
            ->withCount('courses')
            ->when($request->search, fn ($q) => $q->where(
                fn ($w) => $w->where('name', 'like', '%'.$request->search.'%')
                    ->orWhere('email', 'like', '%'.$request->search.'%')
            ))
            ->orderByRaw("case status when 'pending' then 0 when 'active' then 1 else 2 end")
            ->orderBy('name')
            ->paginate(10, ['id', 'name', 'email', 'status', 'deleted_at', 'created_at'])
            ->withQueryString();

        return Inertia::render('Admin/Instructors/Index', [
            'instructors' => $instructors,
            'search' => $request->search,
        ]);
    }

    public function approve(User $instructor): RedirectResponse
    {
        abort_unless($instructor->hasRole('instructor'), 404);

        $instructor->update(['status' => 'active']);
        $instructor->notify(new InstructorStatusChanged('active'));

        return back()->with('success', "{$instructor->name} has been approved and can now log in.");
    }

    public function suspend(User $instructor): RedirectResponse
    {
        abort_unless($instructor->hasRole('instructor'), 404);

        $instructor->update(['status' => 'suspended']);
        $instructor->notify(new InstructorStatusChanged('suspended'));

        return back()->with('success', "{$instructor->name} has been suspended.");
    }

    public function reactivate(User $instructor): RedirectResponse
    {
        abort_unless($instructor->hasRole('instructor'), 404);

        $instructor->update(['status' => 'active']);
        $instructor->notify(new InstructorStatusChanged('active'));

        return back()->with('success', "{$instructor->name} has been reactivated.");
    }

    /**
     * Soft-delete the instructor and unpublish (archive, not delete) their courses.
     */
    public function destroy(User $instructor): RedirectResponse
    {
        abort_unless($instructor->hasRole('instructor'), 404);

        $instructor->courses()->where('status', 'published')->update(['status' => 'archived']);

        $instructor->delete();

        return back()->with('success', "{$instructor->name} has been removed and their courses unpublished.");
    }
}
