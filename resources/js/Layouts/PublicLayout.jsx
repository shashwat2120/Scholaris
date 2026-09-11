import ApplicationLogo from '@/Components/ApplicationLogo';
import ThemeToggle from '@/Components/ThemeToggle';
import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const footerColumns = [
    {
        heading: 'Product',
        links: [
            { label: 'Browse Courses', href: () => route('catalog.index') },
            { label: 'Become an Instructor', href: () => route('register') },
        ],
    },
    {
        heading: 'Company',
        links: [
            { label: 'About', href: () => route('about') },
            { label: 'Contact', href: () => route('contact') },
        ],
    },
    {
        heading: 'Legal',
        links: [
            { label: 'Terms of Service', href: () => route('terms') },
            { label: 'Privacy Policy', href: () => route('privacy') },
        ],
    },
];

export default function PublicLayout({ children }) {
    const { auth } = usePage().props;
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <div className="flex min-h-screen flex-col bg-white dark:bg-gray-900">
            <header
                className={`sticky top-0 z-40 border-b transition-all duration-300 ${scrolled ? 'border-gray-100 bg-white/80 backdrop-blur-md dark:border-gray-800 dark:bg-gray-900/80' : 'border-transparent bg-transparent'}`}
            >
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                    <Link href="/" className="flex items-center gap-2">
                        <ApplicationLogo className="h-8 w-auto fill-current text-indigo-600" />
                        <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            Scholaris
                        </span>
                    </Link>

                    <nav className="flex items-center gap-6">
                        <Link
                            href={route('catalog.index')}
                            className="hidden text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 sm:inline"
                        >
                            Browse Courses
                        </Link>
                        <ThemeToggle />
                        {auth.user ? (
                            <Link
                                href={route('dashboard')}
                                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={route('login')}
                                    className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href={route('register')}
                                    className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
                                >
                                    Get started
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
            </header>

            <main className="flex-1">{children}</main>

            <footer className="border-t border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
                        <div className="col-span-2 sm:col-span-1">
                            <div className="flex items-center gap-2">
                                <ApplicationLogo
                                    className="h-7 w-auto fill-current text-indigo-600"
                                    aria-hidden="true"
                                />
                                <span className="text-base font-semibold text-gray-900 dark:text-gray-100">
                                    Scholaris
                                </span>
                            </div>
                            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                                Learn new skills, at your own pace.
                            </p>
                        </div>

                        {footerColumns.map((column) => (
                            <div key={column.heading}>
                                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                    {column.heading}
                                </p>
                                <ul className="mt-3 space-y-2">
                                    {column.links.map((link) => (
                                        <li key={link.label}>
                                            <Link
                                                href={link.href()}
                                                className="text-sm text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
                                            >
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    <div className="mt-10 border-t border-gray-200 pt-6 text-center text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
                        &copy; {new Date().getFullYear()} Scholaris. All
                        rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
}
