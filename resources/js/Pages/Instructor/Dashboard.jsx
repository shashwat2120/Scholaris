import { BookOpenIcon, CheckCircleIcon, UsersIcon } from '@/Components/Icons';
import StatCard from '@/Components/StatCard';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

const statusStyles = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    published: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-400',
    archived: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-400',
};

function CourseRow({ course }) {
    const [expanded, setExpanded] = useState(false);

    return (
        <>
            <tr className="border-b border-gray-200 last:border-0 dark:border-gray-700">
                <td className="py-2 pr-4">
                    <button
                        onClick={() => setExpanded((v) => !v)}
                        className="font-medium text-gray-900 hover:underline dark:text-gray-100"
                        aria-expanded={expanded}
                    >
                        {course.title}
                    </button>
                </td>
                <td className="py-2 pr-4">
                    <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusStyles[course.status]}`}
                    >
                        {course.status}
                    </span>
                </td>
                <td className="py-2 pr-4">{course.total_students}</td>
                <td className="py-2 pr-4">{course.completed_students}</td>
                <td className="py-2 pr-4">{course.in_progress_students}</td>
                <td className="py-2 pr-4">{course.not_started_students}</td>
                <td className="py-2 pr-4">{course.average_progress}%</td>
                <td className="py-2 pr-4">
                    <Link
                        href={route('courses.analytics', course.id)}
                        className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        Analytics
                    </Link>
                </td>
            </tr>
            {expanded && (
                <tr>
                    <td colSpan={8} className="bg-gray-50 px-4 py-3 dark:bg-gray-900">
                        {course.students.length === 0 ? (
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                No students enrolled yet.
                            </p>
                        ) : (
                            <ul className="space-y-1 text-sm dark:text-gray-300">
                                {course.students.map((s, i) => (
                                    <li
                                        key={i}
                                        className="flex justify-between"
                                    >
                                        <span>{s.student}</span>
                                        <span className="text-gray-500 dark:text-gray-400">
                                            {s.completed_lessons}/
                                            {s.total_lessons} lessons (
                                            {s.progress_percent}%)
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </td>
                </tr>
            )}
        </>
    );
}

export default function Dashboard({ courses, stats }) {
    return (
        <AuthenticatedLayout
            header={
                <h1 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-100">
                    Instructor Dashboard
                </h1>
            }
        >
            <Head title="Instructor Dashboard" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <StatCard
                            label="Your courses"
                            value={stats.totalCourses}
                            icon={<BookOpenIcon />}
                            color="indigo"
                        />
                        <StatCard
                            label="Published"
                            value={stats.publishedCourses}
                            icon={<CheckCircleIcon />}
                            color="green"
                        />
                        <StatCard
                            label="Enrolled students"
                            value={stats.totalStudents}
                            icon={<UsersIcon />}
                            color="blue"
                        />
                    </div>

                    <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                        <div className="overflow-x-auto p-6">
                            <h2 className="mb-4 text-lg font-medium dark:text-gray-100">
                                Your courses
                            </h2>

                            {courses.length === 0 ? (
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    You haven&apos;t created any courses yet.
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
                                                Students
                                            </th>
                                            <th
                                                scope="col"
                                                className="py-2 pr-4 font-medium"
                                            >
                                                Completed
                                            </th>
                                            <th
                                                scope="col"
                                                className="py-2 pr-4 font-medium"
                                            >
                                                In progress
                                            </th>
                                            <th
                                                scope="col"
                                                className="py-2 pr-4 font-medium"
                                            >
                                                Not started
                                            </th>
                                            <th
                                                scope="col"
                                                className="py-2 pr-4 font-medium"
                                            >
                                                Avg. progress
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
                                            <CourseRow
                                                key={course.id}
                                                course={course}
                                            />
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
