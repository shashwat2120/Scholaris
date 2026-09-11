import Pagination from '@/Components/Pagination';
import CourseThumbnail from '@/Components/CourseThumbnail';
import StarRating from '@/Components/StarRating';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ courses, categories, selectedCategory, search }) {
    const [searchTerm, setSearchTerm] = useState(search ?? '');

    const filterByCategory = (slug) => {
        router.get(
            route('catalog.index'),
            { category: slug || undefined, search: search || undefined },
            { preserveState: true, replace: true },
        );
    };

    const submitSearch = (e) => {
        e.preventDefault();
        router.get(
            route('catalog.index'),
            {
                category: selectedCategory || undefined,
                search: searchTerm || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <h1 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-100">
                    Course Catalog
                </h1>
            }
        >
            <Head title="Course Catalog" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    <form
                        onSubmit={submitSearch}
                        role="search"
                        className="flex max-w-md gap-2"
                    >
                        <label htmlFor="catalog-search" className="sr-only">
                            Search courses
                        </label>
                        <input
                            id="catalog-search"
                            type="search"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search courses by title or instructor..."
                            className="w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                        />
                        <button
                            type="submit"
                            className="shrink-0 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                        >
                            Search
                        </button>
                    </form>

                    {categories.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={() => filterByCategory(null)}
                                className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                                    !selectedCategory
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-white text-gray-700 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                                }`}
                            >
                                All
                            </button>
                            {categories.map((category) => (
                                <button
                                    key={category.id}
                                    onClick={() =>
                                        filterByCategory(category.slug)
                                    }
                                    className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                                        selectedCategory === category.slug
                                            ? 'bg-indigo-600 text-white'
                                            : 'bg-white text-gray-700 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                                    }`}
                                >
                                    {category.name}
                                </button>
                            ))}
                        </div>
                    )}

                    {courses.data.length === 0 ? (
                        <div className="rounded-lg bg-white p-12 text-center shadow-sm dark:bg-gray-800">
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                {search
                                    ? `No courses match "${search}".`
                                    : 'No published courses yet. Check back soon.'}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {courses.data.map((course) => (
                                <Link
                                    key={course.id}
                                    href={route(
                                        'catalog.show',
                                        course.slug,
                                    )}
                                    className="group block overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100 transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:bg-gray-800 dark:ring-gray-700"
                                >
                                    <CourseThumbnail course={course} />
                                    <div className="p-4">
                                        <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                                            {course.title}
                                        </h2>
                                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                            {course.instructor?.name}
                                        </p>
                                        <div className="mt-2">
                                            <StarRating
                                                value={
                                                    course.reviews_avg_rating
                                                        ? Number(course.reviews_avg_rating)
                                                        : null
                                                }
                                                count={course.reviews_count}
                                            />
                                        </div>
                                        <div className="mt-3 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                                            <span>
                                                {course.category?.name ??
                                                    'Uncategorized'}
                                            </span>
                                            <span>
                                                {course.modules_count} modules
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}

                    <Pagination links={courses.links} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
