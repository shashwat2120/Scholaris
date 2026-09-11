<?php

namespace App\Notifications;

use App\Models\Course;
use Illuminate\Notifications\Notification;

class CourseCompleted extends Notification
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
            'message' => "Congratulations! You completed \"{$this->course->title}\".",
            'url' => route('certificates.show', $this->course->slug),
        ];
    }
}
