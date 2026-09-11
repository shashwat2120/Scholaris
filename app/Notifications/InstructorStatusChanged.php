<?php

namespace App\Notifications;

use Illuminate\Notifications\Notification;

class InstructorStatusChanged extends Notification
{
    public function __construct(private readonly string $status)
    {
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return match ($this->status) {
            'active' => [
                'message' => 'Your instructor application has been approved. You can now create and publish courses.',
                'url' => route('courses.index'),
            ],
            'suspended' => [
                'message' => 'Your instructor account has been suspended by an administrator.',
                'url' => route('dashboard'),
            ],
            default => [
                'message' => 'Your instructor account status has changed.',
                'url' => route('dashboard'),
            ],
        };
    }
}
