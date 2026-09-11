import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import CourseSidebar from '@/Pages/Learn/Partials/CourseSidebar';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Take({
    course,
    modules,
    quiz,
    latestAttempt,
    review,
}) {
    const { flash } = usePage().props;
    const [mode, setMode] = useState(latestAttempt ? 'results' : 'take');

    const { data, setData, post, processing, errors, transform } = useForm({
        answers: {},
    });

    const selectOption = (questionId, optionId) => {
        setData('answers', { ...data.answers, [questionId]: optionId });
    };

    const submit = (e) => {
        e.preventDefault();

        transform((formData) => ({
            answers: Object.entries(formData.answers).map(
                ([question_id, selected_option_id]) => ({
                    question_id: Number(question_id),
                    selected_option_id,
                }),
            ),
        }));

        post(route('quiz-attempts.store', quiz.id), {
            onSuccess: () => setMode('results'),
        });
    };

    const reviewByQuestion = review
        ? Object.fromEntries(review.map((r) => [r.question_id, r]))
        : {};

    const totalLessons = modules.reduce(
        (sum, m) => sum + m.lessons.length,
        0,
    );
    const completedCount = modules.reduce(
        (sum, m) => sum + m.lessons.filter((l) => l.completed).length,
        0,
    );
    const courseProgressPercent =
        totalLessons > 0
            ? Math.round((completedCount / totalLessons) * 100)
            : 0;

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <Link
                        href={route('catalog.show', course.slug)}
                        className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        &larr; {course.title}
                    </Link>
                    <h1 className="mt-1 text-xl font-semibold leading-tight text-gray-800 dark:text-gray-100">
                        {quiz.title}
                    </h1>
                </div>
            }
        >
            <Head title={`${quiz.title} - ${course.title}`} />

            <div className="py-8">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[300px_1fr] lg:px-8">
                    <CourseSidebar
                        course={course}
                        modules={modules}
                        currentQuizId={quiz.id}
                        courseProgressPercent={courseProgressPercent}
                        completedCount={completedCount}
                        totalLessons={totalLessons}
                    />

                    <div className="order-1 space-y-4 lg:order-2">
                        {flash?.success && (
                            <div
                                role="status"
                                className="rounded-md bg-green-50 p-4 text-sm text-green-700 dark:bg-green-900 dark:text-green-400"
                            >
                                {flash.success}
                            </div>
                        )}

                        {mode === 'results' && latestAttempt ? (
                            <div className="space-y-4">
                                <div
                                    className={`rounded-xl p-6 shadow-sm ring-1 ${
                                        latestAttempt.passed
                                            ? 'bg-green-50 ring-green-200 dark:bg-green-900/40 dark:ring-green-800'
                                            : 'bg-red-50 ring-red-200 dark:bg-red-900/40 dark:ring-red-800'
                                    }`}
                                >
                                    <h2
                                        className={`text-lg font-semibold ${
                                            latestAttempt.passed
                                                ? 'text-green-800 dark:text-green-300'
                                                : 'text-red-800 dark:text-red-300'
                                        }`}
                                    >
                                        {latestAttempt.passed
                                            ? 'You passed!'
                                            : 'Not quite there yet'}
                                    </h2>
                                    <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">
                                        Score: {latestAttempt.score_percent}%
                                        (pass threshold:{' '}
                                        {quiz.pass_score_percent}%)
                                    </p>
                                    <button
                                        onClick={() => {
                                            setData('answers', {});
                                            setMode('take');
                                        }}
                                        className="mt-4 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                                    >
                                        Retake quiz
                                    </button>
                                </div>

                                <div className="space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                                    <h2 className="font-medium text-gray-900 dark:text-gray-100">
                                        Review your answers
                                    </h2>
                                    {quiz.questions.map((question, i) => {
                                        const r =
                                            reviewByQuestion[question.id];
                                        const gotItRight =
                                            r?.selected_option_id ===
                                            r?.correct_option_id;

                                        return (
                                            <div
                                                key={question.id}
                                                className="border-t border-gray-200 pt-4 first:border-0 first:pt-0 dark:border-gray-700"
                                            >
                                                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                                    {i + 1}.{' '}
                                                    {question.question_text}
                                                </p>
                                                <ul className="mt-2 space-y-1">
                                                    {question.options.map(
                                                        (option) => {
                                                            const isSelected =
                                                                option.id ===
                                                                r?.selected_option_id;
                                                            const isCorrect =
                                                                option.id ===
                                                                r?.correct_option_id;

                                                            return (
                                                                <li
                                                                    key={
                                                                        option.id
                                                                    }
                                                                    className={`rounded-md px-3 py-1.5 text-sm ${
                                                                        isCorrect
                                                                            ? 'bg-green-50 text-green-800 dark:bg-green-900/40 dark:text-green-300'
                                                                            : isSelected
                                                                              ? 'bg-red-50 text-red-800 dark:bg-red-900/40 dark:text-red-300'
                                                                              : 'text-gray-600 dark:text-gray-400'
                                                                    }`}
                                                                >
                                                                    {
                                                                        option.option_text
                                                                    }
                                                                    {isSelected &&
                                                                        ' (your answer)'}
                                                                    {isCorrect &&
                                                                        ' ✓'}
                                                                </li>
                                                            );
                                                        },
                                                    )}
                                                </ul>
                                                {!gotItRight && (
                                                    <p className="sr-only">
                                                        Incorrect
                                                    </p>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ) : (
                            <form
                                onSubmit={submit}
                                className="space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700"
                            >
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Pass threshold:{' '}
                                    {quiz.pass_score_percent}%
                                </p>

                                {quiz.questions.map((question, i) => (
                                    <fieldset
                                        key={question.id}
                                        className="border-t border-gray-200 pt-4 first:border-0 first:pt-0 dark:border-gray-700"
                                    >
                                        <legend className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                            {i + 1}. {question.question_text}
                                        </legend>
                                        <div className="mt-2 space-y-1">
                                            {question.options.map(
                                                (option) => (
                                                    <label
                                                        key={option.id}
                                                        className="flex items-center gap-2 rounded-md px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"
                                                    >
                                                        <input
                                                            type="radio"
                                                            name={`question-${question.id}`}
                                                            value={option.id}
                                                            checked={
                                                                data.answers[
                                                                    question
                                                                        .id
                                                                ] === option.id
                                                            }
                                                            onChange={() =>
                                                                selectOption(
                                                                    question.id,
                                                                    option.id,
                                                                )
                                                            }
                                                            required
                                                        />
                                                        {option.option_text}
                                                    </label>
                                                ),
                                            )}
                                        </div>
                                    </fieldset>
                                ))}

                                {errors.answers && (
                                    <p
                                        role="alert"
                                        className="text-sm text-red-600 dark:text-red-400"
                                    >
                                        {errors.answers}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    disabled={
                                        processing ||
                                        Object.keys(data.answers).length <
                                            quiz.questions.length
                                    }
                                    className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    Submit quiz
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
