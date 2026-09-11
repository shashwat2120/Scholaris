import PublicLayout from '@/Layouts/PublicLayout';
import { Head } from '@inertiajs/react';

export default function Contact() {
    return (
        <PublicLayout>
            <Head title="Contact" />

            <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                    Contact us
                </h1>
                <p className="mt-4 text-gray-600 dark:text-gray-400">
                    Questions about a course, a problem with your account, or
                    interested in teaching on Scholaris? We&apos;d like to
                    hear from you.
                </p>

                <dl className="mt-8 space-y-6">
                    <div>
                        <dt className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                            General support
                        </dt>
                        <dd className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            <a
                                href="mailto:support@scholaris.example"
                                className="text-indigo-600 hover:underline dark:text-indigo-400"
                            >
                                support@scholaris.example
                            </a>
                        </dd>
                    </div>

                    <div>
                        <dt className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                            Instructor applications
                        </dt>
                        <dd className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            <a
                                href="mailto:instructors@scholaris.example"
                                className="text-indigo-600 hover:underline dark:text-indigo-400"
                            >
                                instructors@scholaris.example
                            </a>
                        </dd>
                    </div>
                </dl>
            </div>
        </PublicLayout>
    );
}
