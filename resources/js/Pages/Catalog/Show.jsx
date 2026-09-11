import CourseThumbnail from '@/Components/CourseThumbnail';
import StarRating from '@/Components/StarRating';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

const contentTypeLabels = {
    text: 'Text',
    video: 'Video',
    resource: 'Resource',
};

export default function Show({ course, isEnrolled, canEnroll, myReview }) {
    const { auth, flash } = usePage().props;
    const [showReviewForm, setShowReviewForm] = useState(false);

    const enroll = () => {
        router.post(route('enrollments.store', course.id));
    };

    const averageRating = course.reviews.length
        ? course.reviews.reduce((sum, r) => sum + r.rating, 0) /
          course.reviews.length
        : null;

    const {
        data: reviewData,
        setData: setReviewData,
        post: postReview,
        processing: reviewProcessing,
        errors: reviewErrors,
        reset: resetReviewForm,
    } = useForm({
        rating: myReview?.rating ?? 0,
        comment: myReview?.comment ?? '',
    });

    const submitReview = (e) => {
        e.preventDefault();
        postReview(route('reviews.store', course.slug), {
            preserveScroll: true,
            onSuccess: () => setShowReviewForm(false),
        });
    };

    const deleteReview = () => {
        router.delete(route('reviews.destroy', myReview.id), {
            preserveScroll: true,
            onSuccess: () => resetReviewForm(),
        });
    };

    const firstLesson = course.modules.find((m) => m.lessons.length > 0)
        ?.lessons[0];

    return (
        <AuthenticatedLayout
            header={
                <h1 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-100">
                    {course.title}
                </h1>
            }
        >
            <Head title={course.title} />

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

                    {flash?.error && (
                        <div
                            role="alert"
                            className="rounded-md bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900 dark:text-red-400"
                        >
                            {flash.error}
                        </div>
                    )}

                    <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                        <CourseThumbnail course={course} className="h-64 w-full" />
                        <div className="p-6">
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                By {course.instructor?.name} &middot;{' '}
                                {course.category?.name ?? 'Uncategorized'}
                            </p>
                            <div className="mt-2">
                                <StarRating
                                    value={averageRating}
                                    count={course.reviews.length}
                                />
                            </div>
                            <p className="mt-4 whitespace-pre-line text-gray-700 dark:text-gray-300">
                                {course.description}
                            </p>

                            <div className="mt-6">
                                {!auth.user && (
                                    <Link
                                        href={route('login')}
                                        className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                                    >
                                        Log in to enroll
                                    </Link>
                                )}

                                {auth.user && isEnrolled && firstLesson && (
                                    <Link
                                        href={route('learn.show', [
                                            course.slug,
                                            firstLesson.id,
                                        ])}
                                        className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                                    >
                                        Continue learning
                                    </Link>
                                )}

                                {auth.user && !isEnrolled && canEnroll && (
                                    <button
                                        onClick={enroll}
                                        className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                                    >
                                        Enroll now
                                    </button>
                                )}

                                {auth.user &&
                                    !isEnrolled &&
                                    !canEnroll && (
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            Only students can enroll in
                                            courses.
                                        </p>
                                    )}
                            </div>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-lg bg-white shadow-sm dark:bg-gray-800">
                        <div className="p-6">
                            <h2 className="mb-4 text-lg font-medium text-gray-900 dark:text-gray-100">
                                Course content
                            </h2>
                            <div className="space-y-4">
                                {course.modules.map((module) => (
                                    <div key={module.id}>
                                        <h3 className="font-medium text-gray-900 dark:text-gray-100">
                                            {module.title}
                                        </h3>
                                        <ul className="mt-1 ps-4 text-sm text-gray-600 dark:text-gray-400">
                                            {module.lessons.map((lesson) => (
                                                <li
                                                    key={lesson.id}
                                                    className="py-1"
                                                >
                                                    {lesson.title}{' '}
                                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                                        (
                                                        {
                                                            contentTypeLabels[
                                                                lesson
                                                                    .content_type
                                                            ]
                                                        }
                                                        )
                                                    </span>
                                                </li>
                                            ))}
                                            {module.quiz && (
                                                <li className="py-1 text-xs text-indigo-600 dark:text-indigo-400">
                                                    Quiz: {module.quiz.title}
                                                </li>
                                            )}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-lg bg-white shadow-sm dark:bg-gray-800">
                        <div className="p-6">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                                    Reviews
                                </h2>
                                {isEnrolled && !showReviewForm && (
                                    <button
                                        onClick={() =>
                                            setShowReviewForm(true)
                                        }
                                        className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                                    >
                                        {myReview
                                            ? 'Edit your review'
                                            : 'Write a review'}
                                    </button>
                                )}
                            </div>

                            {isEnrolled && showReviewForm && (
                                <form
                                    onSubmit={submitReview}
                                    className="mt-4 rounded-lg bg-gray-50 p-4 dark:bg-gray-900"
                                >
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Your rating
                                    </label>
                                    <div className="mt-1">
                                        <StarRating
                                            interactive
                                            value={reviewData.rating}
                                            onChange={(n) =>
                                                setReviewData('rating', n)
                                            }
                                            className="text-amber-500"
                                        />
                                    </div>
                                    {reviewErrors.rating && (
                                        <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                            {reviewErrors.rating}
                                        </p>
                                    )}

                                    <label
                                        htmlFor="review-comment"
                                        className="mt-3 block text-sm font-medium text-gray-700 dark:text-gray-300"
                                    >
                                        Comment (optional)
                                    </label>
                                    <textarea
                                        id="review-comment"
                                        value={reviewData.comment}
                                        onChange={(e) =>
                                            setReviewData(
                                                'comment',
                                                e.target.value,
                                            )
                                        }
                                        rows={3}
                                        className="mt-1 w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                                    />

                                    <div className="mt-3 flex gap-3">
                                        <button
                                            type="submit"
                                            disabled={
                                                reviewProcessing ||
                                                reviewData.rating < 1
                                            }
                                            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                                        >
                                            Submit review
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowReviewForm(false)
                                            }
                                            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700"
                                        >
                                            Cancel
                                        </button>
                                        {myReview && (
                                            <button
                                                type="button"
                                                onClick={deleteReview}
                                                className="ms-auto text-sm font-medium text-red-700 hover:underline dark:text-red-400"
                                            >
                                                Delete review
                                            </button>
                                        )}
                                    </div>
                                </form>
                            )}

                            {course.reviews.length === 0 ? (
                                <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                                    No reviews yet.
                                </p>
                            ) : (
                                <ul className="mt-4 space-y-4">
                                    {course.reviews.map((review) => (
                                        <li
                                            key={review.id}
                                            className="border-t border-gray-100 pt-4 first:border-0 first:pt-0 dark:border-gray-700"
                                        >
                                            <div className="flex items-center justify-between">
                                                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                                    {review.student?.name}
                                                </p>
                                                <StarRating
                                                    value={review.rating}
                                                    showLabel={false}
                                                />
                                            </div>
                                            {review.comment && (
                                                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                                    {review.comment}
                                                </p>
                                            )}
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
