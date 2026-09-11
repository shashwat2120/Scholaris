<?php

namespace App\Notifications;

use App\Models\LessonComment;
use Illuminate\Notifications\Notification;

class NewLessonReply extends Notification
{
    public function __construct(private readonly LessonComment $reply)
    {
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $lesson = $this->reply->lesson;
        $course = $lesson->module->course;

        return [
            'message' => "{$this->reply->user->name} replied to your question on \"{$lesson->title}\".",
            'url' => route('learn.show', [$course->slug, $lesson->id]),
        ];
    }
}
