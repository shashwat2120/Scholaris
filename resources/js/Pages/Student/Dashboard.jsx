import { BookOpenIcon, CheckCircleIcon } from '@/Components/Icons';
import StatCard from '@/Components/StatCard';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Dashboard({ courses, stats }) {
    return (
        <AuthenticatedLayout
            header={
                <h1 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-100">
                    My Learning
                </h1>
            }
        >
            <Head title="Student Dashboard" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <StatCard
                            label="Enrolled courses"
                            value={stats.enrolledCourses}
                            icon={<BookOpenIcon />}
                            color="indigo"
                        />
                        <StatCard
                            label="Completed"
                            value={stats.completedCourses}
                            icon={<CheckCircleIcon />}
                            color="green"
                        />
                    </div>

                    <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                        <div className="p-6">
                            <h2 className="mb-4 text-lg font-medium dark:text-gray-100">
                                Continue learning
                            </h2>

                            {courses.length === 0 ? (
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    You aren&apos;t enrolled in any courses
                                    yet.{' '}
                                    <Link
                                        href={route('catalog.index')}
                                        className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                                    >
                                        Browse the catalog
                                    </Link>{' '}
                                    to get started.
                                </p>
                            ) : (
                                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {courses.map((course) => (
                                        <li
                                            key={course.id}
                                            className="flex items-center justify-between gap-4 py-4"
                                        >
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate font-medium text-gray-900 dark:text-gray-100">
                                                    {course.title}
                                                </p>
                                                <div className="mt-1 flex items-center gap-2">
                                                    <div
                                                        role="progressbar"
                                                        aria-valuenow={
                                                            course.progress_percent
                                                        }
                                                        aria-valuemin={0}
                                                        aria-valuemax={100}
                                                        aria-label={`${course.title} progress`}
                                                        className="h-2 w-40 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700"
                                                    >
                                                        <div
                                                            className="h-full bg-indigo-600"
                                                            style={{
                                                                width: `${course.progress_percent}%`,
                                                            }}
                                                        />
                                                    </div>
                                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                                        {
                                                            course.completed_lessons
                                                        }
                                                        /
                                                        {course.total_lessons}{' '}
                                                        lessons &middot;{' '}
                                                        {
                                                            course.progress_percent
                                                        }
                                                        %
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-2">
                                                {course.progress_percent ===
                                                    100 && (
                                                    <Link
                                                        href={route(
                                                            'certificates.show',
                                                            course.slug,
                                                        )}
                                                        className="rounded-md border border-indigo-200 px-3 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-400 dark:hover:bg-indigo-950"
                                                    >
                                                        Certificate
                                                    </Link>
                                                )}
                                                {course.resume_lesson_id ? (
                                                    <Link
                                                        href={route(
                                                            'learn.show',
                                                            [
                                                                course.slug,
                                                                course.resume_lesson_id,
                                                            ],
                                                        )}
                                                        className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
                                                    >
                                                        {course.progress_percent ===
                                                        100
                                                            ? 'Review'
                                                            : course.progress_percent >
                                                                0
                                                              ? 'Continue'
                                                              : 'Start'}
                                                    </Link>
                                                ) : (
                                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                                        No lessons yet
                                                    </span>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
