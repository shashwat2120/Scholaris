<?php

namespace App\Notifications;

use App\Models\Course;
use Illuminate\Notifications\Notification;

class CourseStatusChangedByAdmin extends Notification
{
    public function __construct(
        private readonly Course $course,
        private readonly string $status,
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'message' => "An admin marked your course \"{$this->course->title}\" as {$this->status}.",
            'url' => route('courses.edit', $this->course),
        ];
    }
}
