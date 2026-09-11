<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StudentController extends Controller
{
    public function index(Request $request): Response
    {
        $students = User::role('student')
            ->withTrashed()
            ->withCount('enrollments')
            ->when($request->search, fn ($q) => $q->where(
                fn ($w) => $w->where('name', 'like', '%'.$request->search.'%')
                    ->orWhere('email', 'like', '%'.$request->search.'%')
            ))
            ->orderByRaw("case status when 'active' then 0 else 1 end")
            ->orderBy('name')
            ->paginate(10, ['id', 'name', 'email', 'status', 'deleted_at', 'created_at'])
            ->withQueryString();

        return Inertia::render('Admin/Students/Index', [
            'students' => $students,
            'search' => $request->search,
        ]);
    }

    public function suspend(User $student): RedirectResponse
    {
        abort_unless($student->hasRole('student'), 404);

        $student->update(['status' => 'suspended']);

        return back()->with('success', "{$student->name} has been suspended.");
    }

    public function reactivate(User $student): RedirectResponse
    {
        abort_unless($student->hasRole('student'), 404);

        $student->update(['status' => 'active']);

        return back()->with('success', "{$student->name} has been reactivated.");
    }

    public function destroy(User $student): RedirectResponse
    {
        abort_unless($student->hasRole('student'), 404);

        $student->delete();

        return back()->with('success', "{$student->name} has been removed.");
    }
}
