import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link } from '@inertiajs/react';

const values = [
    {
        title: 'Built by real instructors',
        description:
            'Every course on Scholaris is created and taught by an instructor our team has reviewed and approved - not auto-generated content.',
    },
    {
        title: 'Progress you can see',
        description:
            'Lesson-by-lesson tracking, resumable video, and scored quizzes mean you always know exactly where you left off and what is left.',
    },
    {
        title: 'Learn at your own pace',
        description:
            'No cohorts and no deadlines. Enroll today or six months from now - your progress is saved either way.',
    },
];

export default function About() {
    return (
        <PublicLayout>
            <Head title="About" />

            <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                    About Scholaris
                </h1>
                <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
                    Scholaris is an online learning platform for students who
                    want to learn practical skills, and for instructors who
                    want a straightforward place to teach them.
                </p>
                <p className="mt-4 text-gray-600 dark:text-gray-400">
                    Students browse a catalog of courses, enroll for free,
                    watch video and text lessons, and check their
                    understanding with module quizzes. Instructors apply,
                    get reviewed by an administrator, and once approved can
                    build and publish their own courses - organizing content
                    into modules, lessons, and quizzes of their own design.
                </p>

                <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3">
                    {values.map((value) => (
                        <div key={value.title}>
                            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                                {value.title}
                            </h2>
                            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                {value.description}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="mt-12 rounded-xl bg-indigo-50 p-6 dark:bg-indigo-950">
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                        Have a question, or interested in teaching on
                        Scholaris?{' '}
                        <Link
                            href={route('contact')}
                            className="font-medium text-indigo-700 hover:underline dark:text-indigo-400"
                        >
                            Get in touch
                        </Link>
                        .
                    </p>
                </div>
            </div>
        </PublicLayout>
    );
}
