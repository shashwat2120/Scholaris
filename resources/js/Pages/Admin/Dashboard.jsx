import {
    AcademicCapIcon,
    BookOpenIcon,
    ChartBarIcon,
    ClipboardDocumentListIcon,
    UsersIcon,
} from '@/Components/Icons';
import StatCard from '@/Components/StatCard';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Dashboard({ stats }) {
    return (
        <AuthenticatedLayout
            header={
                <h1 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-100">
                    Admin Dashboard
                </h1>
            }
        >
            <Head title="Admin Dashboard" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    {stats.pendingInstructors > 0 && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-900 dark:text-amber-300">
                            <Link
                                href={route('admin.instructors.index')}
                                className="font-medium underline"
                            >
                                {stats.pendingInstructors} instructor
                                {stats.pendingInstructors === 1 ? '' : 's'}{' '}
                                awaiting approval
                            </Link>
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <StatCard
                            label="Students"
                            value={stats.students}
                            icon={<UsersIcon />}
                            color="indigo"
                        />
                        <StatCard
                            label="Instructors"
                            value={stats.instructors}
                            icon={<AcademicCapIcon />}
                            color="blue"
                        />
                        <StatCard
                            label="Published Courses"
                            value={stats.publishedCourses}
                            icon={<BookOpenIcon />}
                            color="green"
                        />
                        <StatCard
                            label="Draft Courses"
                            value={stats.draftCourses}
                            icon={<ClipboardDocumentListIcon />}
                            color="gray"
                        />
                        <StatCard
                            label="Enrollments"
                            value={stats.enrollments}
                            icon={<UsersIcon />}
                            color="amber"
                        />
                        <StatCard
                            label="Avg. Student Progress"
                            value={`${stats.averageProgress}%`}
                            icon={<ChartBarIcon />}
                            color="indigo"
                        />
                    </div>

                    <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                        <div className="flex flex-wrap gap-x-6 gap-y-2 p-6 text-gray-900 dark:text-gray-100">
                            <Link
                                href={route('admin.instructors.index')}
                                className="text-sm font-medium text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
                            >
                                Manage instructors &rarr;
                            </Link>
                            <Link
                                href={route('admin.students.index')}
                                className="text-sm font-medium text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
                            >
                                Manage students &rarr;
                            </Link>
                            <Link
                                href={route('admin.categories.index')}
                                className="text-sm font-medium text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
                            >
                                Manage categories &rarr;
                            </Link>
                            <Link
                                href={route('courses.index')}
                                className="text-sm font-medium text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
                            >
                                View all courses &rarr;
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
