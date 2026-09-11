<?php

namespace App\Http\Requests;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

class CourseRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $course = $this->route('course');

        return $course
            ? $this->user()->can('update', $course)
            : $this->user()->can('create', Course::class);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'category_id' => ['nullable', 'exists:categories,id'],
            'description' => ['nullable', 'string'],
            'thumbnail' => ['nullable', 'image', 'max:2048'],
            // Only an admin may hand a course to a specific instructor;
            // for anyone else this field is ignored downstream regardless
            // of what's submitted, but it's still validated here so a
            // tampered request can't sneak an invalid/ineligible id past
            // the controller.
            'instructor_id' => [
                'nullable',
                'integer',
                function ($attribute, $value, $fail) {
                    if (! $this->user()->hasRole('admin') || $value === null) {
                        return;
                    }

                    $instructor = User::find($value);

                    if (! $instructor || ! $instructor->hasRole('instructor') || $instructor->status !== 'active') {
                        $fail('The selected instructor is not valid.');
                    }
                },
            ],
        ];
    }
}
