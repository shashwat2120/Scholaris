import CourseThumbnail from '@/Components/CourseThumbnail';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link, usePage } from '@inertiajs/react';

function CourseCard({ course }) {
    return (
        <Link
            href={route('catalog.show', course.slug)}
            className="group block overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100 transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:bg-gray-800 dark:ring-gray-700"
        >
            <CourseThumbnail course={course} />
            <div className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                    {course.category?.name ?? 'General'}
                </p>
                <h3 className="mt-1 font-semibold text-gray-900 dark:text-gray-100 group-hover:text-indigo-600">
                    {course.title}
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {course.instructor?.name}
                </p>
                <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                    {course.modules_count} module
                    {course.modules_count === 1 ? '' : 's'}
                </p>
            </div>
        </Link>
    );
}

function Icon({ path, className = 'h-6 w-6' }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <path d={path} />
        </svg>
    );
}

const ICONS = {
    instructor: 'M12 14a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 7c0-3.314 3.134-6 7-6s7 2.686 7 6M17 8l2 2 3-3',
    track: 'M4 19V5m0 14h16M8 15l3-3 2.5 2.5L18 9',
    quiz: 'M9 12.5 11 14.5 15.5 10M12 3l8 4v5c0 4.5-3.4 7.5-8 9-4.6-1.5-8-4.5-8-9V7l8-4Z',
    pace: 'M12 8v4l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z',
    certificate: 'M8 3h8l1 6-5 4-5-4 1-6ZM6.5 13 4 21l5-2 3 2 3-2 5 2-2.5-8',
    community: 'M17 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM7 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm10 4c2.5 0 4 1.3 4 3v2h-6v-2c0-.7-.1-1.3-.4-1.9.8-.7 1.5-1.1 2.4-1.1Zm-10 0c-2.5 0-6 1.3-6 4v2h9v-2c0-2.7-3.5-4-3-4Zm5-2a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
};

const features = [
    {
        icon: 'instructor',
        title: 'Real, approved instructors',
        description:
            'Every course is built by an instructor our admin team has vetted — not auto-generated content.',
        span: 'lg:col-span-2',
    },
    {
        icon: 'track',
        title: 'Lesson-by-lesson tracking',
        description:
            'Resume video exactly where you left off, and watch your completion bar fill as you go.',
        span: '',
    },
    {
        icon: 'quiz',
        title: 'Scored module quizzes',
        description:
            'Check your understanding with instant scoring against an instructor-set pass threshold.',
        span: '',
    },
    {
        icon: 'pace',
        title: 'Learn at your own pace',
        description:
            'No cohorts, no deadlines. Pick up a course today or six months from now — your progress is saved.',
        span: 'lg:col-span-2',
    },
];

const steps = [
    {
        title: 'Create your account',
        description:
            'Sign up as a student in seconds, or apply as an instructor for admin approval.',
    },
    {
        title: 'Enroll in a course',
        description:
            'Browse the catalog by category and enroll in any published course for free.',
    },
    {
        title: 'Learn and get tracked',
        description:
            'Watch lessons, pass quizzes, and see your progress update in real time on your dashboard.',
    },
];

const testimonials = [
    {
        name: 'Emma Brown',
        role: 'Student · Web Development track',
        quote: 'Being able to see exactly which lessons I have left made it easy to actually finish a course for once.',
    },
    {
        name: 'Carlos Mendez',
        role: 'Instructor · Data Fundamentals',
        quote: 'Publishing a course, tracking who is stuck on which quiz, and managing enrollments all live in one dashboard.',
    },
    {
        name: 'Priya Nair',
        role: 'Student · Backend Basics',
        quote: 'The resume-where-you-left-off feature on video lessons is such a small thing but I use it constantly.',
    },
];

function DashboardMockup() {
    return (
        // Purely illustrative chrome (fake browser bar, fake lesson list) -
        // hidden from assistive tech so it isn't announced as if it were
        // real, navigable content, consistent with the decorative blob/
        // shimmer elements elsewhere on this page.
        <div className="relative" aria-hidden="true">
            <div
                className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-br from-indigo-200/60 via-violet-200/40 to-transparent blur-2xl"
            />
            <div className="animate-float overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-gray-900/5 dark:bg-gray-800 dark:ring-white/10">
                <div className="flex items-center gap-1.5 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-4 py-3">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-green-300" />
                    <span className="ml-3 text-xs font-medium text-gray-500 dark:text-gray-400">
                        scholaris.app/learn
                    </span>
                </div>

                <div className="grid grid-cols-5">
                    <div className="col-span-2 space-y-1 border-r border-gray-100 dark:border-gray-700 p-4">
                        <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                            Module 2 · Flexbox &amp; Grid
                        </p>
                        {[
                            { label: 'Intro to Flexbox', done: true },
                            { label: 'Building a Grid Layout', done: true },
                            { label: 'Responsive Breakpoints', done: false, active: true },
                            { label: 'Module Quiz', done: false },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className={`flex items-center gap-2 rounded-lg px-2 py-2 text-xs ${item.active ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-400'}`}
                            >
                                <span
                                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${item.done ? 'bg-green-500 text-white' : item.active ? 'bg-indigo-600 text-white' : 'bg-gray-200 dark:bg-gray-600'}`}
                                >
                                    {item.done && (
                                        <svg
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="3"
                                            className="h-2.5 w-2.5"
                                        >
                                            <path d="m5 13 4 4L19 7" />
                                        </svg>
                                    )}
                                </span>
                                <span className="truncate font-medium">
                                    {item.label}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="col-span-3 p-4">
                        <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-gray-900">
                            <img
                                src="/images/hero-lesson-poster.svg"
                                alt=""
                                className="absolute inset-0 h-full w-full object-cover"
                            />
                            <div
                                aria-hidden="true"
                                className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent"
                            />
                            <span className="absolute h-12 w-12 animate-ping rounded-full bg-white/40" />
                            <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-indigo-600 shadow-lg">
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                    className="h-5 w-5 translate-x-0.5"
                                >
                                    <path d="M8 5v14l11-7L8 5Z" />
                                </svg>
                            </span>
                        </div>
                        <p className="mt-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
                            Responsive Breakpoints
                        </p>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                            <div className="h-full w-2/3 rounded-full bg-indigo-600" />
                        </div>
                        <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                            6:12 watched of 9:20
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function Welcome({ featuredCourses, categories }) {
    const { auth } = usePage().props;

    return (
        <PublicLayout>
            <Head title="Welcome" />

            <div className="bg-white dark:bg-gray-900">
                    <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50 to-white dark:from-gray-800 dark:to-gray-900">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 overflow-hidden"
                        >
                            <div className="absolute -left-24 -top-24 h-72 w-72 animate-blob rounded-full bg-indigo-300/30 blur-3xl" />
                            <div className="absolute -right-16 top-10 h-72 w-72 animate-blob rounded-full bg-violet-300/30 blur-3xl [animation-delay:4s]" />
                            <div className="absolute bottom-0 left-1/3 h-72 w-72 animate-blob rounded-full bg-sky-300/20 blur-3xl [animation-delay:8s]" />
                        </div>

                        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:py-24 lg:px-8">
                            <div className="text-center lg:text-left">
                                <span className="inline-flex animate-fade-in-up items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300">
                                    <Icon path="M12 2 2 7l10 5 10-5-10-5Z" className="h-3.5 w-3.5" />
                                    Now open for new instructors
                                </span>
                                <h1 className="mx-auto mt-4 max-w-xl animate-fade-in-up text-4xl font-bold tracking-tight text-gray-900 dark:text-gray-100 sm:text-5xl lg:mx-0">
                                    Learn new skills,{' '}
                                    <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                                        at your own pace
                                    </span>
                                </h1>
                                <p className="mx-auto mt-4 max-w-xl animate-fade-in-up text-lg text-gray-600 dark:text-gray-400 [animation-delay:100ms] lg:mx-0">
                                    Enroll in courses built by real instructors,
                                    watch video lessons, and track your progress
                                    every step of the way.
                                </p>
                                <div className="mt-8 flex animate-fade-in-up flex-col justify-center gap-4 [animation-delay:200ms] sm:flex-row lg:justify-start">
                                    <Link
                                        href={route('catalog.index')}
                                        className="rounded-md bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-md"
                                    >
                                        Browse courses
                                    </Link>
                                    {!auth.user && (
                                        <Link
                                            href={route('register')}
                                            className="rounded-md bg-white px-6 py-3 text-sm font-semibold text-gray-900 dark:text-gray-100 ring-1 ring-gray-300 transition hover:-translate-y-0.5 hover:bg-gray-50 hover:shadow-md dark:bg-gray-800 dark:ring-gray-600 dark:hover:bg-gray-700"
                                        >
                                            Become an instructor
                                        </Link>
                                    )}
                                </div>

                                <div className="mx-auto mt-10 flex max-w-lg animate-fade-in-up flex-wrap justify-center gap-2 [animation-delay:300ms] lg:mx-0 lg:justify-start">
                                    {categories.map((name) => (
                                        <span
                                            key={name}
                                            className="rounded-full bg-white px-3 py-1 text-xs font-medium text-gray-600 dark:text-gray-400 ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700"
                                        >
                                            {name}
                                        </span>
                                    ))}
                                </div>

                                <p className="mx-auto mt-4 flex max-w-lg animate-fade-in-up items-center justify-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 [animation-delay:350ms] lg:mx-0 lg:justify-start">
                                    <Icon
                                        path="M9 12.5 11 14.5 15.5 10M12 3l8 4v5c0 4.5-3.4 7.5-8 9-4.6-1.5-8-4.5-8-9V7l8-4Z"
                                        className="h-4 w-4 text-indigo-500"
                                    />
                                    Free to enroll &middot; No credit card required
                                </p>
                            </div>

                            <div className="hidden animate-fade-in-up [animation-delay:200ms] md:block">
                                <DashboardMockup />
                            </div>
                        </div>
                    </section>

                    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                        <div className="text-center">
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                Why learn on Scholaris
                            </h2>
                            <p className="mx-auto mt-2 max-w-xl text-sm text-gray-500 dark:text-gray-400">
                                Built around the parts of online learning that
                                actually make you finish a course.
                            </p>
                        </div>
                        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {features.map((feature) => (
                                <div
                                    key={feature.title}
                                    className={`group rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100 transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:bg-gray-800 dark:ring-gray-700 ${feature.span}`}
                                >
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-900 dark:text-indigo-400">
                                        <Icon path={ICONS[feature.icon]} />
                                    </div>
                                    <h3 className="mt-4 font-semibold text-gray-900 dark:text-gray-100">
                                        {feature.title}
                                    </h3>
                                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                        {feature.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="bg-gray-50 dark:bg-gray-800/50">
                        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                            <h2 className="text-center text-2xl font-bold text-gray-900 dark:text-gray-100">
                                How it works
                            </h2>
                            <div className="relative mt-12 grid grid-cols-1 gap-10 sm:grid-cols-3">
                                <div
                                    aria-hidden="true"
                                    className="absolute left-0 right-0 top-5 hidden h-px bg-gray-200 dark:bg-gray-700 sm:block"
                                />
                                {steps.map((step, index) => (
                                    <div
                                        key={step.title}
                                        className="relative text-center"
                                    >
                                        <span className="relative z-10 mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white ring-4 ring-gray-50 dark:ring-gray-900">
                                            {index + 1}
                                        </span>
                                        <h3 className="mt-4 font-semibold text-gray-900 dark:text-gray-100">
                                            {step.title}
                                        </h3>
                                        <p className="mx-auto mt-2 max-w-xs text-sm text-gray-600 dark:text-gray-400">
                                            {step.description}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {featuredCourses.length > 0 && (
                        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                            <div className="flex items-center justify-between">
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    Featured courses
                                </h2>
                                <Link
                                    href={route('catalog.index')}
                                    className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                                >
                                    View all &rarr;
                                </Link>
                            </div>
                            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {featuredCourses.map((course) => (
                                    <CourseCard
                                        key={course.id}
                                        course={course}
                                    />
                                ))}
                            </div>
                        </section>
                    )}

                    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                        <h2 className="text-center text-2xl font-bold text-gray-900 dark:text-gray-100">
                            What learners are saying
                        </h2>
                        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
                            {testimonials.map((t) => (
                                <figure
                                    key={t.name}
                                    className="flex flex-col rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700"
                                >
                                    <Icon
                                        path="M7 8c-2.2 0-4 1.8-4 4v6h6v-6H6c0-1.1.9-2 2-2V8Zm10 0c-2.2 0-4 1.8-4 4v6h6v-6h-3c0-1.1.9-2 2-2V8Z"
                                        className="h-6 w-6 text-indigo-200"
                                    />
                                    <blockquote className="mt-3 flex-1 text-sm text-gray-700 dark:text-gray-300">
                                        {t.quote}
                                    </blockquote>
                                    <figcaption className="mt-4 border-t border-gray-100 dark:border-gray-700 pt-4">
                                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                            {t.name}
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            {t.role}
                                        </p>
                                    </figcaption>
                                </figure>
                            ))}
                        </div>
                    </section>

                    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
                        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-700 px-8 py-14 text-center shadow-xl">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 overflow-hidden"
                            >
                                <div className="absolute -left-10 -top-10 h-56 w-56 animate-blob rounded-full bg-white/10 blur-3xl" />
                                <div className="absolute -right-10 bottom-0 h-56 w-56 animate-blob rounded-full bg-white/10 blur-3xl [animation-delay:6s]" />
                            </div>
                            <h2 className="relative text-2xl font-bold text-white sm:text-3xl">
                                Ready to start learning?
                            </h2>
                            <p className="relative mx-auto mt-2 max-w-lg text-sm text-indigo-100">
                                Join Scholaris today. It is free for students,
                                and instructor applications are reviewed
                                quickly.
                            </p>
                            <div className="relative mt-7 flex flex-col justify-center gap-4 sm:flex-row">
                                <Link
                                    href={
                                        auth.user
                                            ? route('catalog.index')
                                            : route('register')
                                    }
                                    className="rounded-md bg-white px-6 py-3 text-sm font-semibold text-indigo-700 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                                >
                                    {auth.user
                                        ? 'Browse courses'
                                        : 'Create your free account'}
                                </Link>
                            </div>
                        </div>
                    </section>
            </div>
        </PublicLayout>
    );
}
