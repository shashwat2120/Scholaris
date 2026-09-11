<?php

namespace App\Notifications;

use App\Models\LessonComment;
use Illuminate\Notifications\Notification;

class NewLessonQuestion extends Notification
{
    public function __construct(private readonly LessonComment $comment)
    {
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $lesson = $this->comment->lesson;
        $course = $lesson->module->course;

        return [
            'message' => "{$this->comment->user->name} asked a question on \"{$lesson->title}\" in \"{$course->title}\".",
            'url' => route('learn.show', [$course->slug, $lesson->id]),
        ];
    }
}
