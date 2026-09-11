import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';

const statusStyles = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    published: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-400',
    archived: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-400',
};

export default function Index({ courses }) {
    const { auth, flash } = usePage().props;
    const isAdmin = (auth.roles ?? []).includes('admin');

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-100">
                        {isAdmin ? 'All Courses' : 'My Courses'}
                    </h1>
                    <Link
                        href={route('courses.create')}
                        className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        New Course
                    </Link>
                </div>
            }
        >
            <Head title={isAdmin ? 'All Courses' : 'My Courses'} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div
                            role="status"
                            className="mb-4 rounded-md bg-green-50 p-4 text-sm text-green-700 dark:bg-green-900 dark:text-green-400"
                        >
                            {flash.success}
                        </div>
                    )}

                    <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                        <div className="overflow-x-auto p-6">
                            {courses.length === 0 ? (
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    No courses yet. Create your first one to
                                    get started.
                                </p>
                            ) : (
                                <table className="w-full text-left text-sm dark:text-gray-300">
                                    <thead>
                                        <tr className="border-b border-gray-200 text-gray-500 dark:border-gray-700 dark:text-gray-400">
                                            <th
                                                scope="col"
                                                className="py-2 pr-4 font-medium"
                                            >
                                                Title
                                            </th>
                                            {isAdmin && (
                                                <th
                                                    scope="col"
                                                    className="py-2 pr-4 font-medium"
                                                >
                                                    Instructor
                                                </th>
                                            )}
                                            <th
                                                scope="col"
                                                className="py-2 pr-4 font-medium"
                                            >
                                                Category
                                            </th>
                                            <th
                                                scope="col"
                                                className="py-2 pr-4 font-medium"
                                            >
                                                Status
                                            </th>
                                            <th
                                                scope="col"
                                                className="py-2 pr-4 font-medium"
                                            >
                                                Modules
                                            </th>
                                            <th
                                                scope="col"
                                                className="py-2 pr-4 font-medium"
                                            >
                                                Enrolled
                                            </th>
                                            <th
                                                scope="col"
                                                className="py-2 pr-4 font-medium"
                                            >
                                                <span className="sr-only">
                                                    Actions
                                                </span>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {courses.map((course) => (
                                            <tr
                                                key={course.id}
                                                className="border-b border-gray-200 last:border-0 dark:border-gray-700"
                                            >
                                                <td className="py-3 pr-4 font-medium text-gray-900 dark:text-gray-100">
                                                    {course.title}
                                                </td>
                                                {isAdmin && (
                                                    <td className="py-3 pr-4">
                                                        {course.instructor
                                                            ?.name ?? '—'}
                                                    </td>
                                                )}
                                                <td className="py-3 pr-4">
                                                    {course.category?.name ??
                                                        '—'}
                                                </td>
                                                <td className="py-3 pr-4">
                                                    <span
                                                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusStyles[course.status]}`}
                                                    >
                                                        {course.status}
                                                    </span>
                                                </td>
                                                <td className="py-3 pr-4">
                                                    {course.modules_count}
                                                </td>
                                                <td className="py-3 pr-4">
                                                    {course.enrollments_count}
                                                </td>
                                                <td className="space-x-3 py-3 pr-4 text-right">
                                                    <Link
                                                        href={route(
                                                            'courses.analytics',
                                                            course.id,
                                                        )}
                                                        className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                                                    >
                                                        Analytics
                                                    </Link>
                                                    <Link
                                                        href={route(
                                                            'courses.edit',
                                                            course.id,
                                                        )}
                                                        className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                                                    >
                                                        Manage
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
