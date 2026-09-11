import { Link } from '@inertiajs/react';

function CheckIcon(props) {
    return (
        <svg
            {...props}
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-green-500"
            viewBox="0 0 20 20"
            fill="currentColor"
        >
            <path
                fillRule="evenodd"
                d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                clipRule="evenodd"
            />
        </svg>
    );
}

function LockIcon(props) {
    return (
        <svg
            {...props}
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-gray-400 dark:text-gray-500"
            viewBox="0 0 24 24"
            fill="none"
            strokeWidth={1.8}
            stroke="currentColor"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
            />
        </svg>
    );
}

function QuizIcon(props) {
    return (
        <svg
            {...props}
            aria-hidden="true"
            className="h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            strokeWidth={1.8}
            stroke="currentColor"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z"
            />
        </svg>
    );
}

export default function CourseSidebar({
    course,
    modules,
    currentLessonId,
    currentQuizId,
    courseProgressPercent,
    completedCount,
    totalLessons,
}) {
    return (
        <nav
            aria-label="Course content"
            className="order-2 h-fit rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700 lg:sticky lg:top-8 lg:order-1"
        >
            <div className="mb-4">
                <div className="flex items-center justify-between text-xs font-medium text-gray-500 dark:text-gray-400">
                    <span>Course progress</span>
                    <span>{courseProgressPercent}%</span>
                </div>
                <div
                    role="progressbar"
                    aria-valuenow={courseProgressPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Course progress"
                    className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700"
                >
                    <div
                        className="h-full rounded-full bg-indigo-600 transition-all"
                        style={{ width: `${courseProgressPercent}%` }}
                    />
                </div>
                <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                    {completedCount} / {totalLessons} lessons completed
                </p>
            </div>

            {modules.map((module) => (
                <div key={module.id} className="mb-4">
                    <h2 className="mb-1 text-sm font-semibold text-gray-800 dark:text-gray-200">
                        {module.title}
                    </h2>
                    <ul>
                        {module.lessons.map((l) =>
                            l.locked ? (
                                <li key={l.id}>
                                    <span
                                        aria-disabled="true"
                                        title="Complete the previous lesson to unlock"
                                        className="flex cursor-not-allowed items-center gap-2.5 rounded-md px-2 py-2 text-sm text-gray-400 dark:text-gray-600"
                                    >
                                        <LockIcon />
                                        <span className="flex-1">
                                            {l.title}
                                        </span>
                                        <span className="sr-only">
                                            (locked)
                                        </span>
                                    </span>
                                </li>
                            ) : (
                                <li key={l.id}>
                                    <Link
                                        href={route('learn.show', [
                                            course.slug,
                                            l.id,
                                        ])}
                                        aria-current={
                                            l.id === currentLessonId
                                                ? 'page'
                                                : undefined
                                        }
                                        className={`flex items-center gap-2.5 rounded-md px-2 py-2 text-sm ${
                                            l.id === currentLessonId
                                                ? 'bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300'
                                                : 'text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-700'
                                        }`}
                                    >
                                        {l.completed ? (
                                            <CheckIcon />
                                        ) : (
                                            <span
                                                aria-hidden="true"
                                                className="inline-block h-2 w-2 shrink-0 rounded-full bg-gray-300 dark:bg-gray-600"
                                            />
                                        )}
                                        <span className="flex-1">
                                            {l.title}
                                        </span>
                                        {l.completed && (
                                            <span className="sr-only">
                                                (completed)
                                            </span>
                                        )}
                                    </Link>
                                </li>
                            ),
                        )}
                        {module.quiz &&
                            (module.quiz.locked ? (
                                <li>
                                    <span
                                        aria-disabled="true"
                                        title="Complete the previous lesson to unlock"
                                        className="flex cursor-not-allowed items-center gap-2.5 rounded-md px-2 py-2 text-sm text-gray-400 dark:text-gray-600"
                                    >
                                        <LockIcon />
                                        <span className="flex-1">
                                            Quiz: {module.quiz.title}
                                        </span>
                                        <span className="sr-only">
                                            (locked)
                                        </span>
                                    </span>
                                </li>
                            ) : (
                                <li>
                                    <Link
                                        href={route('learn.quiz', [
                                            course.slug,
                                            module.quiz.id,
                                        ])}
                                        aria-current={
                                            module.quiz.id === currentQuizId
                                                ? 'page'
                                                : undefined
                                        }
                                        className={`flex items-center gap-2.5 rounded-md px-2 py-2 text-sm ${
                                            module.quiz.id === currentQuizId
                                                ? 'bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300'
                                                : 'text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-700'
                                        }`}
                                    >
                                        {module.quiz.passed ? (
                                            <CheckIcon />
                                        ) : (
                                            <QuizIcon />
                                        )}
                                        <span className="flex-1">
                                            Quiz: {module.quiz.title}
                                        </span>
                                        {module.quiz.passed && (
                                            <span className="sr-only">
                                                (passed)
                                            </span>
                                        )}
                                    </Link>
                                </li>
                            ))}
                    </ul>
                </div>
            ))}
        </nav>
    );
}
