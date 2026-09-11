<?php

namespace App\Http\Controllers;

use App\Models\Module;
use App\Models\Quiz;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class QuizController extends Controller
{
    public function store(Request $request, Module $module): RedirectResponse
    {
        $this->authorize('update', $module->course);

        if ($module->quiz) {
            return back()->withErrors(['quiz' => 'This module already has a quiz.']);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'pass_score_percent' => ['required', 'integer', 'min:0', 'max:100'],
        ]);

        $module->quiz()->create($validated);

        return back()->with('success', 'Quiz added.');
    }

    public function update(Request $request, Quiz $quiz): RedirectResponse
    {
        $this->authorize('update', $quiz->module->course);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'pass_score_percent' => ['required', 'integer', 'min:0', 'max:100'],
        ]);

        $quiz->update($validated);

        return back()->with('success', 'Quiz updated.');
    }

    public function destroy(Quiz $quiz): RedirectResponse
    {
        $this->authorize('update', $quiz->module->course);

        $quiz->delete();

        return back()->with('success', 'Quiz removed.');
    }
}
