<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class CertificateController extends Controller
{
    public function show(Request $request, Course $course): Response
    {
        [$data, ] = $this->certificateData($request->user(), $course);

        return Inertia::render('Certificates/Show', $data);
    }

    public function download(Request $request, Course $course): HttpResponse
    {
        [$data, ] = $this->certificateData($request->user(), $course);

        $pdf = Pdf::loadView('certificates.pdf', $data)->setPaper('a4', 'landscape');

        return $pdf->download("certificate-{$course->slug}.pdf");
    }

    /**
     * @return array{0: array, 1: Enrollment}
     */
    private function certificateData(User $user, Course $course): array
    {
        $enrollment = $course->enrollments()
            ->where('student_id', $user->id)
            ->where('status', 'completed')
            ->first();

        abort_unless($enrollment !== null, 404, 'No completed enrollment found for this course.');

        $course->loadMissing('instructor:id,name');

        return [[
            'course' => [
                'title' => $course->title,
                'slug' => $course->slug,
                'instructor' => $course->instructor?->name,
            ],
            'studentName' => $user->name,
            'completedAt' => $enrollment->completed_at?->format('F j, Y'),
        ], $enrollment];
    }
}
