<?php

namespace App\Notifications;

use App\Models\Course;
use App\Models\User;
use Illuminate\Notifications\Notification;

class NewEnrollment extends Notification
{
    public function __construct(
        private readonly User $student,
        private readonly Course $course,
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'message' => "{$this->student->name} enrolled in your course \"{$this->course->title}\".",
            'url' => route('courses.edit', $this->course),
        ];
    }
}
