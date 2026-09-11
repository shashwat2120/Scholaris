<?php

namespace App\Notifications;

use App\Models\Course;
use Illuminate\Notifications\Notification;

class CourseUpdatedByAdmin extends Notification
{
    public function __construct(private readonly Course $course)
    {
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'message' => "An admin edited the details of your course \"{$this->course->title}\".",
            'url' => route('courses.edit', $this->course),
        ];
    }
}
