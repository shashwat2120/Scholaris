import ApplicationLogo from '@/Components/ApplicationLogo';
import { Head, Link } from '@inertiajs/react';

const statusContent = {
    403: {
        title: "You don't have access to this page",
        description:
            'Your account may not have permission to view this, or you might need to log in with a different account.',
    },
    404: {
        title: 'Page not found',
        description:
            "The page you're looking for doesn't exist, may have been moved, or the link might be out of date.",
    },
    419: {
        title: 'Page expired',
        description:
            'Your session took too long and expired for security reasons. Please go back and try again.',
    },
    429: {
        title: 'Too many requests',
        description:
            "You've made too many requests in a short time. Please wait a moment and try again.",
    },
    500: {
        title: 'Something went wrong',
        description:
            "We hit an unexpected error on our end. It's been logged, and it's not something you did.",
    },
    503: {
        title: 'Down for maintenance',
        description:
            "Scholaris is briefly offline for scheduled maintenance. Please check back in a few minutes.",
    },
};

export default function Error({ status }) {
    const { title, description } = statusContent[status] ?? {
        title: 'Unexpected error',
        description: 'Something unexpected happened. Please try again.',
    };

    return (
        <>
            <Head title={`${status} - ${title}`} />

            <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-indigo-50 to-white px-4 dark:from-gray-800 dark:to-gray-900">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                    <div className="absolute -left-24 -top-24 h-72 w-72 animate-blob rounded-full bg-indigo-300/30 blur-3xl" />
                    <div className="absolute -right-16 top-10 h-72 w-72 animate-blob rounded-full bg-violet-300/30 blur-3xl [animation-delay:4s]" />
                </div>

                <div className="relative w-full max-w-md text-center">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2"
                    >
                        <ApplicationLogo className="h-9 w-auto fill-current text-indigo-600" />
                        <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            Scholaris
                        </span>
                    </Link>

                    <p className="mt-10 text-7xl font-bold text-indigo-600 dark:text-indigo-400">
                        {status}
                    </p>
                    <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {title}
                    </h1>
                    <p className="mt-3 text-gray-600 dark:text-gray-400">{description}</p>

                    <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                        <Link
                            href="/"
                            className="rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-md"
                        >
                            Go to homepage
                        </Link>
                        <Link
                            href={route('catalog.index')}
                            className="rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-gray-900 ring-1 ring-gray-300 transition hover:-translate-y-0.5 hover:bg-gray-50 hover:shadow-md dark:bg-gray-800 dark:text-gray-100 dark:ring-gray-600 dark:hover:bg-gray-700"
                        >
                            Browse courses
                        </Link>
                    </div>
                </div>
            </main>
        </>
    );
}
