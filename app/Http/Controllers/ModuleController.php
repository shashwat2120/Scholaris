<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Module;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ModuleController extends Controller
{
    public function store(Request $request, Course $course): RedirectResponse
    {
        $this->authorize('update', $course);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
        ]);

        $course->modules()->create([
            'title' => $validated['title'],
            'order' => $course->modules()->max('order') + 1,
        ]);

        return back()->with('success', 'Module added.');
    }

    public function update(Request $request, Module $module): RedirectResponse
    {
        $this->authorize('update', $module->course);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
        ]);

        $module->update($validated);

        return back()->with('success', 'Module updated.');
    }

    public function destroy(Module $module): RedirectResponse
    {
        $this->authorize('update', $module->course);

        $module->delete();

        return back()->with('success', 'Module removed.');
    }
}
