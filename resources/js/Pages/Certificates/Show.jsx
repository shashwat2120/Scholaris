import ApplicationLogo from '@/Components/ApplicationLogo';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Show({ course, studentName, completedAt }) {
    return (
        <AuthenticatedLayout
            header={
                <h1 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-100">
                    Certificate of Completion
                </h1>
            }
        >
            <Head title={`Certificate - ${course.title}`} />

            <div className="py-12 print:py-0">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-4 flex justify-end gap-3 print:hidden">
                        <a
                            href={route('certificates.download', course.slug)}
                            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                            Download PDF
                        </a>
                        <button
                            onClick={() => window.print()}
                            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                        >
                            Print certificate
                        </button>
                    </div>

                    <div className="relative overflow-hidden rounded-2xl border-8 border-indigo-100 bg-white p-12 text-center shadow-sm print:border-0 print:shadow-none">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 border-2 border-dashed border-indigo-200 m-3 rounded-xl"
                        />

                        <div className="relative flex items-center justify-center gap-2">
                            <ApplicationLogo className="h-9 w-auto fill-current text-indigo-600" />
                            <span className="text-xl font-semibold text-gray-900">
                                Scholaris
                            </span>
                        </div>

                        <p className="relative mt-8 text-sm font-semibold uppercase tracking-widest text-indigo-600">
                            Certificate of Completion
                        </p>

                        <p className="relative mt-6 text-sm text-gray-500">
                            This certifies that
                        </p>
                        <p className="relative mt-2 font-serif text-3xl font-bold text-gray-900">
                            {studentName}
                        </p>

                        <p className="relative mt-6 text-sm text-gray-500">
                            has successfully completed the course
                        </p>
                        <p className="relative mt-2 text-xl font-semibold text-gray-900">
                            {course.title}
                        </p>

                        {course.instructor && (
                            <p className="relative mt-4 text-sm text-gray-500">
                                Instructed by {course.instructor}
                            </p>
                        )}

                        <p className="relative mt-8 text-sm text-gray-500">
                            {completedAt}
                        </p>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
