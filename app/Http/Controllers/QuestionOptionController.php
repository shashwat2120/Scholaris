<?php

namespace App\Http\Controllers;

use App\Models\Question;
use App\Models\QuestionOption;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class QuestionOptionController extends Controller
{
    public function store(Request $request, Question $question): RedirectResponse
    {
        $this->authorize('update', $question->quiz->module->course);

        $validated = $request->validate([
            'option_text' => ['required', 'string', 'max:255'],
            'is_correct' => ['boolean'],
        ]);

        DB::transaction(function () use ($question, $validated) {
            if ($validated['is_correct'] ?? false) {
                $question->options()->update(['is_correct' => false]);
            }

            $question->options()->create($validated);
        });

        return back()->with('success', 'Option added.');
    }

    public function update(Request $request, QuestionOption $questionOption): RedirectResponse
    {
        $this->authorize('update', $questionOption->question->quiz->module->course);

        $validated = $request->validate([
            'option_text' => ['required', 'string', 'max:255'],
            'is_correct' => ['boolean'],
        ]);

        DB::transaction(function () use ($questionOption, $validated) {
            if ($validated['is_correct'] ?? false) {
                $questionOption->question->options()
                    ->where('id', '!=', $questionOption->id)
                    ->update(['is_correct' => false]);
            }

            $questionOption->update($validated);
        });

        return back()->with('success', 'Option updated.');
    }

    public function destroy(QuestionOption $questionOption): RedirectResponse
    {
        $this->authorize('update', $questionOption->question->quiz->module->course);

        $questionOption->delete();

        return back()->with('success', 'Option removed.');
    }
}
