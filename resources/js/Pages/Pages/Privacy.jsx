import PublicLayout from '@/Layouts/PublicLayout';
import { Head } from '@inertiajs/react';

const sections = [
    {
        title: 'What we collect',
        body: 'Your name and email address when you register, and your learning activity - enrollments, lesson progress, quiz attempts, and course reviews you choose to leave.',
    },
    {
        title: 'How we use it',
        body: 'To run your account (logging you in, showing your progress and certificates), to let instructors see how students are doing in their courses, and to let administrators manage the platform.',
    },
    {
        title: 'Who can see it',
        body: "Your name and review comments are visible to other users where relevant (e.g. on a course page). Your enrollment and progress data is visible to the instructor of that course and to platform administrators, but never to other students.",
    },
    {
        title: 'Data retention',
        body: 'Deleting your account removes your login access. Your historical enrollment and progress records are retained in an anonymized form so course-level statistics remain accurate for instructors.',
    },
    {
        title: 'Contact',
        body: 'Questions about your data can be sent to the address on our Contact page.',
    },
];

export default function Privacy() {
    return (
        <PublicLayout>
            <Head title="Privacy Policy" />

            <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                    Privacy Policy
                </h1>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    Last updated September 2026
                </p>

                <div className="mt-8 space-y-8">
                    {sections.map((section) => (
                        <div key={section.title}>
                            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                                {section.title}
                            </h2>
                            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                {section.body}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </PublicLayout>
    );
}
