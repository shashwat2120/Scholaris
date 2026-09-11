import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ categories }) {
    const { flash } = usePage().props;
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
    });
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');
    const [confirming, setConfirming] = useState(null);

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.categories.store'), {
            onSuccess: () => reset('name'),
        });
    };

    const startEdit = (category) => {
        setEditingId(category.id);
        setEditName(category.name);
    };

    const saveEdit = (category) => {
        router.patch(
            route('admin.categories.update', category.id),
            { name: editName },
            { onSuccess: () => setEditingId(null) },
        );
    };

    const confirmDelete = () => {
        if (!confirming) return;
        router.delete(route('admin.categories.destroy', confirming.id));
        setConfirming(null);
    };

    return (
        <AuthenticatedLayout
            header={
                <h1 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-100">
                    Manage Categories
                </h1>
            }
        >
            <Head title="Manage Categories" />

            <div className="py-12">
                <div className="mx-auto max-w-3xl space-y-6 sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div
                            role="status"
                            className="rounded-md bg-green-50 p-4 text-sm text-green-700 dark:bg-green-900 dark:text-green-400"
                        >
                            {flash.success}
                        </div>
                    )}

                    <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                        <form onSubmit={submit} className="p-6">
                            <InputLabel htmlFor="name" value="New category name" />
                            <div className="mt-1 flex gap-3">
                                <TextInput
                                    id="name"
                                    value={data.name}
                                    className="block w-full"
                                    onChange={(e) => setData('name', e.target.value)}
                                    required
                                />
                                <PrimaryButton disabled={processing}>
                                    Add
                                </PrimaryButton>
                            </div>
                            <InputError message={errors.name} className="mt-2" />
                        </form>
                    </div>

                    <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                        <div className="p-6">
                            {categories.length === 0 ? (
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    No categories yet.
                                </p>
                            ) : (
                                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {categories.map((category) => (
                                        <li
                                            key={category.id}
                                            className="flex items-center justify-between gap-4 py-3"
                                        >
                                            {editingId === category.id ? (
                                                <div className="flex flex-1 items-center gap-3">
                                                    <TextInput
                                                        value={editName}
                                                        onChange={(e) =>
                                                            setEditName(
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="block w-full"
                                                        aria-label={`Edit name for ${category.name}`}
                                                    />
                                                    <button
                                                        onClick={() =>
                                                            saveEdit(category)
                                                        }
                                                        className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            setEditingId(null)
                                                        }
                                                        className="text-sm text-gray-500 hover:underline dark:text-gray-400"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <>
                                                    <span className="text-gray-900 dark:text-gray-100">
                                                        {category.name}{' '}
                                                        <span className="text-sm text-gray-500 dark:text-gray-400">
                                                            (
                                                            {
                                                                category.courses_count
                                                            }{' '}
                                                            courses)
                                                        </span>
                                                    </span>
                                                    <div className="flex gap-3">
                                                        <button
                                                            onClick={() =>
                                                                startEdit(
                                                                    category,
                                                                )
                                                            }
                                                            className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() =>
                                                                setConfirming(
                                                                    category,
                                                                )
                                                            }
                                                            className="text-sm font-medium text-red-600 hover:underline dark:text-red-400"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {confirming && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="confirm-delete-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                >
                    <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl dark:bg-gray-800">
                        <h2
                            id="confirm-delete-title"
                            className="text-lg font-medium text-gray-900 dark:text-gray-100"
                        >
                            Delete &ldquo;{confirming.name}&rdquo;?
                        </h2>
                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                            Courses in this category will keep their other
                            details but lose their category assignment.
                        </p>
                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => setConfirming(null)}
                                className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                            >
                                Delete category
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
