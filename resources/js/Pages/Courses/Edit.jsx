import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import ModulePanel from './Partials/ModulePanel';

const statusStyles = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    published: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-400',
    archived: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-400',
};

export default function Edit({ course, categories, instructors, can }) {
    const { flash } = usePage().props;
    const [addingModule, setAddingModule] = useState(false);
    const [moduleTitle, setModuleTitle] = useState('');

    const { data, setData, post, processing, errors } = useForm({
        title: course.title,
        category_id: course.category_id ?? '',
        description: course.description ?? '',
        thumbnail: null,
        instructor_id: course.instructor_id ?? '',
        _method: 'put',
    });

    const submitDetails = (e) => {
        e.preventDefault();
        post(route('courses.update', course.id), { forceFormData: true });
    };

    const setStatus = (status) => {
        router.patch(route('courses.publish', course.id), { status });
    };

    const addModule = (e) => {
        e.preventDefault();
        router.post(
            route('modules.store', course.id),
            { title: moduleTitle },
            {
                onSuccess: () => {
                    setModuleTitle('');
                    setAddingModule(false);
                },
            },
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-100">
                        Edit Course
                    </h1>
                    <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[course.status]}`}
                    >
                        {course.status}
                    </span>
                </div>
            }
        >
            <Head title={`Edit ${course.title}`} />

            <div className="py-12">
                <div className="mx-auto max-w-4xl space-y-6 sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div
                            role="status"
                            className="rounded-md bg-green-50 p-4 text-sm text-green-700 dark:bg-green-900 dark:text-green-400"
                        >
                            {flash.success}
                        </div>
                    )}

                    {can.publish && (
                        <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                            <div className="flex flex-wrap items-center gap-3 p-6">
                                <span className="text-sm text-gray-500 dark:text-gray-400">
                                    Visibility:
                                </span>
                                {['draft', 'published', 'archived'].map(
                                    (status) => (
                                        <button
                                            key={status}
                                            onClick={() => setStatus(status)}
                                            disabled={
                                                course.status === status
                                            }
                                            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                                                course.status === status
                                                    ? 'cursor-default bg-indigo-600 text-white'
                                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                                            }`}
                                        >
                                            {status}
                                        </button>
                                    ),
                                )}
                            </div>
                        </div>
                    )}

                    {can.update && (
                        <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                            <form
                                onSubmit={submitDetails}
                                className="space-y-6 p-6"
                            >
                                <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                                    Course details
                                </h2>

                                <div>
                                    <InputLabel
                                        htmlFor="title"
                                        value="Title"
                                    />
                                    <input
                                        id="title"
                                        type="text"
                                        value={data.title}
                                        onChange={(e) =>
                                            setData('title', e.target.value)
                                        }
                                        required
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                                    />
                                    <InputError
                                        message={errors.title}
                                        className="mt-2"
                                    />
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="category_id"
                                        value="Category"
                                    />
                                    <select
                                        id="category_id"
                                        value={data.category_id}
                                        onChange={(e) =>
                                            setData(
                                                'category_id',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                                    >
                                        <option value="">No category</option>
                                        {categories.map((category) => (
                                            <option
                                                key={category.id}
                                                value={category.id}
                                            >
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError
                                        message={errors.category_id}
                                        className="mt-2"
                                    />
                                </div>

                                {instructors.length > 0 && (
                                    <div>
                                        <InputLabel
                                            htmlFor="instructor_id"
                                            value="Instructor"
                                        />
                                        <select
                                            id="instructor_id"
                                            value={data.instructor_id}
                                            onChange={(e) =>
                                                setData(
                                                    'instructor_id',
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                                        >
                                            {!instructors.some(
                                                (i) =>
                                                    String(i.id) ===
                                                    String(
                                                        data.instructor_id,
                                                    ),
                                            ) && (
                                                <option
                                                    value={
                                                        data.instructor_id
                                                    }
                                                >
                                                    {course.instructor
                                                        ?.name ??
                                                        'Current owner'}
                                                </option>
                                            )}
                                            {instructors.map(
                                                (instructor) => (
                                                    <option
                                                        key={instructor.id}
                                                        value={
                                                            instructor.id
                                                        }
                                                    >
                                                        {instructor.name}
                                                    </option>
                                                ),
                                            )}
                                        </select>
                                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                            Reassigning this course hands it
                                            over completely - the new
                                            instructor gains full edit
                                            access and you lose the ability
                                            to manage it unless you're an
                                            admin.
                                        </p>
                                        <InputError
                                            message={errors.instructor_id}
                                            className="mt-2"
                                        />
                                    </div>
                                )}

                                <div>
                                    <InputLabel
                                        htmlFor="description"
                                        value="Description"
                                    />
                                    <textarea
                                        id="description"
                                        value={data.description}
                                        onChange={(e) =>
                                            setData(
                                                'description',
                                                e.target.value,
                                            )
                                        }
                                        rows={5}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                                    />
                                    <InputError
                                        message={errors.description}
                                        className="mt-2"
                                    />
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="thumbnail"
                                        value="Thumbnail image"
                                    />
                                    {course.thumbnail_path && (
                                        <img
                                            src={`/storage/${course.thumbnail_path}`}
                                            alt=""
                                            className="mt-2 h-24 w-auto rounded-md"
                                        />
                                    )}
                                    <input
                                        id="thumbnail"
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) =>
                                            setData(
                                                'thumbnail',
                                                e.target.files[0] ?? null,
                                            )
                                        }
                                        className="mt-1 block w-full text-sm text-gray-700 dark:text-gray-300"
                                    />
                                    <InputError
                                        message={errors.thumbnail}
                                        className="mt-2"
                                    />
                                </div>

                                <div className="flex justify-end">
                                    <PrimaryButton disabled={processing}>
                                        Save details
                                    </PrimaryButton>
                                </div>
                            </form>
                        </div>
                    )}

                    <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                        <div className="p-6">
                            <h2 className="mb-4 text-lg font-medium text-gray-900 dark:text-gray-100">
                                Modules
                            </h2>

                            <div className="space-y-4">
                                {course.modules.map((module) => (
                                    <ModulePanel
                                        key={module.id}
                                        module={module}
                                        canEdit={can.update}
                                    />
                                ))}
                            </div>

                            {course.modules.length === 0 && (
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    No modules yet.
                                </p>
                            )}

                            {can.update &&
                                (addingModule ? (
                                    <form
                                        onSubmit={addModule}
                                        className="mt-4 flex gap-2"
                                    >
                                        <input
                                            type="text"
                                            value={moduleTitle}
                                            onChange={(e) =>
                                                setModuleTitle(
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Module title"
                                            aria-label="New module title"
                                            required
                                            className="flex-1 rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                                        />
                                        <button
                                            type="submit"
                                            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                                        >
                                            Add
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setAddingModule(false)
                                            }
                                            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                                        >
                                            Cancel
                                        </button>
                                    </form>
                                ) : (
                                    <button
                                        onClick={() => setAddingModule(true)}
                                        className="mt-4 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                                    >
                                        + Add module
                                    </button>
                                ))}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
