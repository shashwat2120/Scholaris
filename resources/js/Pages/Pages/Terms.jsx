import PublicLayout from '@/Layouts/PublicLayout';
import { Head } from '@inertiajs/react';

const sections = [
    {
        title: '1. Accounts',
        body: "You must provide accurate information when registering, and you're responsible for keeping your login credentials secure. Instructor accounts are subject to administrator review and approval before they can publish courses.",
    },
    {
        title: '2. Course content',
        body: 'Instructors retain ownership of the courses they create. By publishing a course, an instructor grants enrolled students a license to access and view that content for personal, non-commercial learning purposes.',
    },
    {
        title: '3. Acceptable use',
        body: "You agree not to share your account, redistribute course content without permission, or use the platform for any unlawful purpose. Administrators may suspend accounts that violate these terms.",
    },
    {
        title: '4. Enrollment and progress',
        body: 'Enrolling in a course is free. Your lesson and quiz progress is saved to your account so you can resume where you left off, and is visible to the course instructor and platform administrators for support purposes.',
    },
    {
        title: '5. Changes to these terms',
        body: 'These terms may be updated from time to time. Continued use of Scholaris after a change constitutes acceptance of the revised terms.',
    },
];

export default function Terms() {
    return (
        <PublicLayout>
            <Head title="Terms of Service" />

            <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                    Terms of Service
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
