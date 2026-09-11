import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

function ProgressBar({ percent, label }) {
    return (
        <div
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={label}
            className="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700"
        >
            <div
                className={`h-full rounded-full ${percent < 40 ? 'bg-red-500' : percent < 75 ? 'bg-amber-500' : 'bg-green-600'}`}
                style={{ width: `${percent}%` }}
            />
        </div>
    );
}

export default function Analytics({ course, enrolledCount, lessonFunnel, quizzes }) {
    return (
        <AuthenticatedLayout
            header={
                <div>
                    <Link
                        href={route('courses.edit', course.id)}
                        className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        &larr; {course.title}
                    </Link>
                    <h1 className="mt-1 text-xl font-semibold leading-tight text-gray-800 dark:text-gray-100">
                        Course Analytics
                    </h1>
                </div>
            }
        >
            <Head title={`Analytics - ${course.title}`} />

            <div className="py-12">
                <div className="mx-auto max-w-5xl space-y-6 sm:px-6 lg:px-8">
                    <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Enrolled students
                        </p>
                        <p className="mt-1 text-3xl font-bold text-gray-900 dark:text-gray-100">
                            {enrolledCount}
                        </p>
                    </div>

                    <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                        <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                            Lesson completion funnel
                        </h2>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            The share of enrolled students who have completed
                            each lesson, in course order. A sharp drop
                            usually means students are getting stuck or
                            losing interest around that point.
                        </p>

                        {lessonFunnel.length === 0 ? (
                            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                                This course has no lessons yet.
                            </p>
                        ) : (
                            <ul className="mt-6 space-y-4">
                                {lessonFunnel.map((lesson) => (
                                    <li key={lesson.id}>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-900 dark:text-gray-100">
                                                <span className="text-gray-500 dark:text-gray-400">
                                                    {lesson.module_title}
                                                    {' · '}
                                                </span>
                                                {lesson.title}
                                            </span>
                                            <span className="shrink-0 text-gray-500 dark:text-gray-400">
                                                {lesson.completed_count}/
                                                {enrolledCount} (
                                                {lesson.completion_percent}%)
                                            </span>
                                        </div>
                                        <div className="mt-1.5">
                                            <ProgressBar
                                                percent={
                                                    lesson.completion_percent
                                                }
                                                label={`${lesson.title} completion`}
                                            />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                        <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                            Quiz performance
                        </h2>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Per-question accuracy across all attempts. A
                            question with a low correct rate may be worded
                            confusingly, or point to a gap in the lesson
                            content leading up to it.
                        </p>

                        {quizzes.length === 0 ? (
                            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                                This course has no quizzes yet.
                            </p>
                        ) : (
                            <div className="mt-6 space-y-8">
                                {quizzes.map((quiz) => (
                                    <div key={quiz.id}>
                                        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                            <h3 className="font-medium text-gray-900 dark:text-gray-100">
                                                {quiz.title}
                                            </h3>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                {quiz.attempt_count} attempt
                                                {quiz.attempt_count === 1
                                                    ? ''
                                                    : 's'}
                                                {quiz.attempt_count > 0 && (
                                                    <>
                                                        {' '}
                                                        &middot;{' '}
                                                        {quiz.pass_count}{' '}
                                                        passed &middot; avg
                                                        score{' '}
                                                        {quiz.average_score}%
                                                    </>
                                                )}
                                            </p>
                                        </div>

                                        <ul className="mt-3 space-y-3">
                                            {quiz.questions.map(
                                                (question, index) => (
                                                    <li key={question.id}>
                                                        <div className="flex items-center justify-between text-sm">
                                                            <span className="text-gray-700 dark:text-gray-300">
                                                                Q{index + 1}.{' '}
                                                                {question.text}
                                                            </span>
                                                            <span className="shrink-0 text-gray-500 dark:text-gray-400">
                                                                {question.correct_percent ===
                                                                null
                                                                    ? 'No answers yet'
                                                                    : `${question.correct_percent}% correct`}
                                                            </span>
                                                        </div>
                                                        {question.correct_percent !==
                                                            null && (
                                                            <div className="mt-1.5">
                                                                <ProgressBar
                                                                    percent={
                                                                        question.correct_percent
                                                                    }
                                                                    label={`Question ${index + 1} correct rate`}
                                                                />
                                                            </div>
                                                        )}
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
