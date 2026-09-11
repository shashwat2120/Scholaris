import Pagination from '@/Components/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const statusStyles = {
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-400',
    active: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-400',
    suspended: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-400',
};

export default function Index({ instructors, search }) {
    const { flash } = usePage().props;
    const [confirming, setConfirming] = useState(null);
    const [searchTerm, setSearchTerm] = useState(search ?? '');

    const submitSearch = (e) => {
        e.preventDefault();
        router.get(
            route('admin.instructors.index'),
            { search: searchTerm || undefined },
            { preserveState: true, replace: true },
        );
    };

    const act = (instructor, action) => {
        const routes = {
            approve: 'admin.instructors.approve',
            suspend: 'admin.instructors.suspend',
            reactivate: 'admin.instructors.reactivate',
        };

        router.patch(route(routes[action], instructor.id));
    };

    const confirmRemove = () => {
        if (!confirming) return;
        router.delete(route('admin.instructors.destroy', confirming.id));
        setConfirming(null);
    };

    return (
        <AuthenticatedLayout
            header={
                <h1 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-100">
                    Manage Instructors
                </h1>
            }
        >
            <Head title="Manage Instructors" />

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

                    <form
                        onSubmit={submitSearch}
                        role="search"
                        className="mb-4 flex max-w-md gap-2"
                    >
                        <label htmlFor="instructor-search" className="sr-only">
                            Search instructors
                        </label>
                        <input
                            id="instructor-search"
                            type="search"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search by name or email..."
                            className="w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                        />
                        <button
                            type="submit"
                            className="shrink-0 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                        >
                            Search
                        </button>
                    </form>

                    <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                        <div className="overflow-x-auto p-6">
                            {instructors.data.length === 0 ? (
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {search
                                        ? `No instructors match "${search}".`
                                        : 'No instructors have signed up yet.'}
                                </p>
                            ) : (
                                <table className="w-full text-left text-sm dark:text-gray-300">
                                    <thead>
                                        <tr className="border-b border-gray-200 text-gray-500 dark:border-gray-700 dark:text-gray-400">
                                            <th
                                                scope="col"
                                                className="py-2 pr-4 font-medium"
                                            >
                                                Name
                                            </th>
                                            <th
                                                scope="col"
                                                className="py-2 pr-4 font-medium"
                                            >
                                                Email
                                            </th>
                                            <th
                                                scope="col"
                                                className="py-2 pr-4 font-medium"
                                            >
                                                Courses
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
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {instructors.data.map((instructor) => (
                                            <tr
                                                key={instructor.id}
                                                className="border-b border-gray-200 last:border-0 dark:border-gray-700"
                                            >
                                                <td className="py-3 pr-4">
                                                    {instructor.name}
                                                </td>
                                                <td className="py-3 pr-4">
                                                    {instructor.email}
                                                </td>
                                                <td className="py-3 pr-4">
                                                    {instructor.courses_count}
                                                </td>
                                                <td className="py-3 pr-4">
                                                    {instructor.deleted_at ? (
                                                        <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                                                            removed
                                                        </span>
                                                    ) : (
                                                        <span
                                                            className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusStyles[instructor.status]}`}
                                                        >
                                                            {instructor.status}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="space-x-3 py-3 pr-4">
                                                    {!instructor.deleted_at && (
                                                        <>
                                                            {instructor.status ===
                                                                'pending' && (
                                                                <button
                                                                    onClick={() =>
                                                                        act(
                                                                            instructor,
                                                                            'approve',
                                                                        )
                                                                    }
                                                                    className="font-medium text-green-700 hover:underline dark:text-green-400"
                                                                >
                                                                    Approve
                                                                </button>
                                                            )}
                                                            {instructor.status ===
                                                                'active' && (
                                                                <button
                                                                    onClick={() =>
                                                                        act(
                                                                            instructor,
                                                                            'suspend',
                                                                        )
                                                                    }
                                                                    className="font-medium text-amber-700 hover:underline dark:text-amber-400"
                                                                >
                                                                    Suspend
                                                                </button>
                                                            )}
                                                            {instructor.status ===
                                                                'suspended' && (
                                                                <button
                                                                    onClick={() =>
                                                                        act(
                                                                            instructor,
                                                                            'reactivate',
                                                                        )
                                                                    }
                                                                    className="font-medium text-green-700 hover:underline dark:text-green-400"
                                                                >
                                                                    Reactivate
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={() =>
                                                                    setConfirming(
                                                                        instructor,
                                                                    )
                                                                }
                                                                className="font-medium text-red-700 hover:underline dark:text-red-400"
                                                            >
                                                                Remove
                                                            </button>
                                                        </>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>

                    <Pagination links={instructors.links} />
                </div>
            </div>

            {confirming && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="confirm-remove-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                >
                    <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl dark:bg-gray-800">
                        <h2
                            id="confirm-remove-title"
                            className="text-lg font-medium text-gray-900 dark:text-gray-100"
                        >
                            Remove {confirming.name}?
                        </h2>
                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                            This will soft-delete their account and unpublish
                            (archive) any courses they have published. This
                            can be reversed by a database administrator, but
                            not from this screen.
                        </p>
                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => setConfirming(null)}
                                className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmRemove}
                                className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                            >
                                Remove instructor
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
