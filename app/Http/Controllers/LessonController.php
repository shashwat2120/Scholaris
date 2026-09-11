<?php

namespace App\Http\Controllers;

use App\Models\Lesson;
use App\Models\Module;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class LessonController extends Controller
{
    public function store(Request $request, Module $module): RedirectResponse
    {
        $this->authorize('update', $module->course);

        $validated = $this->validateLesson($request);

        $module->lessons()->create([
            ...$this->fillableFromValidated($validated),
            'order' => $module->lessons()->max('order') + 1,
        ]);

        return back()->with('success', 'Lesson added.');
    }

    public function update(Request $request, Lesson $lesson): RedirectResponse
    {
        $this->authorize('update', $lesson->module->course);

        $validated = $this->validateLesson($request);

        $data = $this->fillableFromValidated($validated, $lesson);

        $lesson->update($data);

        return back()->with('success', 'Lesson updated.');
    }

    public function destroy(Lesson $lesson): RedirectResponse
    {
        $this->authorize('update', $lesson->module->course);

        foreach (['video_captions_path', 'resource_path'] as $field) {
            if ($lesson->{$field}) {
                Storage::disk('public')->delete($lesson->{$field});
            }
        }

        $lesson->delete();

        return back()->with('success', 'Lesson removed.');
    }

    private function validateLesson(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content_type' => ['required', Rule::in(['video', 'text', 'resource'])],
            'content_body' => ['nullable', 'string'],
            'video_url' => ['nullable', 'url', 'max:2048'],
            'video_duration_seconds' => ['nullable', 'integer', 'min:1'],
            'video_captions' => ['nullable', 'file', 'mimes:vtt', 'max:1024'],
            'resource' => ['nullable', 'file', 'max:10240'],
        ]);
    }

    private function fillableFromValidated(array $validated, ?Lesson $existing = null): array
    {
        $data = [
            'title' => $validated['title'],
            'content_type' => $validated['content_type'],
            'content_body' => $validated['content_body'] ?? null,
            'video_url' => $validated['video_url'] ?? null,
            'video_duration_seconds' => $validated['video_duration_seconds'] ?? null,
        ];

        if (request()->hasFile('video_captions')) {
            if ($existing?->video_captions_path) {
                Storage::disk('public')->delete($existing->video_captions_path);
            }
            $data['video_captions_path'] = request()->file('video_captions')->store('lessons/captions', 'public');
        }

        if (request()->hasFile('resource')) {
            if ($existing?->resource_path) {
                Storage::disk('public')->delete($existing->resource_path);
            }
            $data['resource_path'] = request()->file('resource')->store('lessons/resources', 'public');
        }

        return $data;
    }
}
