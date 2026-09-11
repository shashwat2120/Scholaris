<?php

namespace App\Http\Controllers;

use App\Models\Question;
use App\Models\Quiz;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class QuestionController extends Controller
{
    public function store(Request $request, Quiz $quiz): RedirectResponse
    {
        $this->authorize('update', $quiz->module->course);

        $validated = $request->validate([
            'question_text' => ['required', 'string'],
        ]);

        $quiz->questions()->create([
            'question_text' => $validated['question_text'],
            'order' => $quiz->questions()->max('order') + 1,
        ]);

        return back()->with('success', 'Question added.');
    }

    public function update(Request $request, Question $question): RedirectResponse
    {
        $this->authorize('update', $question->quiz->module->course);

        $validated = $request->validate([
            'question_text' => ['required', 'string'],
        ]);

        $question->update($validated);

        return back()->with('success', 'Question updated.');
    }

    public function destroy(Question $question): RedirectResponse
    {
        $this->authorize('update', $question->quiz->module->course);

        $question->delete();

        return back()->with('success', 'Question removed.');
    }
}
