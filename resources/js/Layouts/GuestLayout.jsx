import ApplicationLogo from '@/Components/ApplicationLogo';
import ThemeToggle from '@/Components/ThemeToggle';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="relative grid min-h-screen grid-cols-1 lg:grid-cols-2">
            <div className="absolute right-4 top-4 z-10">
                <ThemeToggle />
            </div>
            <aside
                aria-label="About Scholaris"
                className="hidden flex-col justify-between bg-gradient-to-br from-indigo-600 to-violet-700 p-12 text-white lg:flex"
            >
                <Link href="/" className="flex items-center gap-2">
                    <ApplicationLogo className="h-9 w-auto fill-current text-white" />
                    <span className="text-xl font-semibold">Scholaris</span>
                </Link>

                <div>
                    <p className="text-2xl font-semibold leading-snug">
                        Learn new skills, at your own pace.
                    </p>
                    <p className="mt-3 max-w-sm text-sm text-indigo-100">
                        Enroll in courses built by real instructors, watch
                        video lessons, take quizzes, and track your progress
                        every step of the way.
                    </p>
                </div>

                <p className="text-xs text-indigo-200">
                    &copy; {new Date().getFullYear()} Scholaris
                </p>
            </aside>

            <main className="flex flex-col items-center justify-center bg-gray-50 px-6 py-12 dark:bg-gray-900">
                <Link href="/" className="mb-8 flex items-center gap-2 lg:hidden">
                    <ApplicationLogo className="h-9 w-auto fill-current text-indigo-600" />
                    <span className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                        Scholaris
                    </span>
                </Link>

                <div className="w-full max-w-md overflow-hidden rounded-lg bg-white px-6 py-8 shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                    {children}
                </div>
            </main>
        </div>
    );
}
