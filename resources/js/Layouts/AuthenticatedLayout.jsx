import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import NotificationBell from '@/Components/NotificationBell';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import ThemeToggle from '@/Components/ThemeToggle';
import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function AuthenticatedLayout({ header, children }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const roles = auth.roles ?? [];
    const isAdmin = roles.includes('admin');
    const isInstructor = roles.includes('instructor');
    const canManageCourses = isAdmin || isInstructor;
    const dashboardHref = user ? route('dashboard') : null;

    const [showingNavigationDropdown, setShowingNavigationDropdown] =
        useState(false);

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
            <nav className="border-b border-gray-100 bg-white dark:border-gray-700 dark:bg-gray-800">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 justify-between">
                        <div className="flex">
                            <div className="flex shrink-0 items-center">
                                <Link href="/" className="flex items-center gap-2">
                                    <ApplicationLogo
                                        className="block h-8 w-auto fill-current text-indigo-600"
                                        aria-hidden="true"
                                    />
                                    <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                        Scholaris
                                    </span>
                                </Link>
                            </div>

                            <div className="hidden space-x-8 sm:-my-px sm:ms-10 sm:flex">
                                <NavLink
                                    href={route('catalog.index')}
                                    active={route().current('catalog.*')}
                                >
                                    Browse Courses
                                </NavLink>

                                {dashboardHref && (
                                    <NavLink
                                        href={dashboardHref}
                                        active={route().current('dashboard')}
                                    >
                                        Dashboard
                                    </NavLink>
                                )}

                                {canManageCourses && (
                                    <NavLink
                                        href={route('courses.index')}
                                        active={route().current('courses.*')}
                                    >
                                        My Courses
                                    </NavLink>
                                )}

                                {isAdmin && (
                                    <div className="flex items-center">
                                        <Dropdown>
                                            <Dropdown.Trigger>
                                                <button
                                                    type="button"
                                                    className={`inline-flex items-center gap-1 border-b-2 px-1 pt-1 text-sm font-medium leading-5 transition duration-150 ease-in-out focus:outline-none ${
                                                        route().current(
                                                            'admin.instructors.*',
                                                        ) ||
                                                        route().current(
                                                            'admin.students.*',
                                                        ) ||
                                                        route().current(
                                                            'admin.categories.*',
                                                        )
                                                            ? 'border-indigo-400 text-gray-900 dark:text-gray-100'
                                                            : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:border-gray-600 dark:hover:text-gray-200'
                                                    }`}
                                                >
                                                    Admin
                                                    <svg
                                                        className="h-4 w-4"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        viewBox="0 0 20 20"
                                                        fill="currentColor"
                                                    >
                                                        <path
                                                            fillRule="evenodd"
                                                            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                                            clipRule="evenodd"
                                                        />
                                                    </svg>
                                                </button>
                                            </Dropdown.Trigger>
                                            <Dropdown.Content align="left">
                                                <Dropdown.Link
                                                    href={route(
                                                        'admin.instructors.index',
                                                    )}
                                                >
                                                    Manage Instructors
                                                </Dropdown.Link>
                                                <Dropdown.Link
                                                    href={route(
                                                        'admin.students.index',
                                                    )}
                                                >
                                                    Manage Students
                                                </Dropdown.Link>
                                                <Dropdown.Link
                                                    href={route(
                                                        'admin.categories.index',
                                                    )}
                                                >
                                                    Manage Categories
                                                </Dropdown.Link>
                                            </Dropdown.Content>
                                        </Dropdown>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="hidden sm:ms-6 sm:flex sm:items-center sm:gap-2">
                            <ThemeToggle />
                            {user && <NotificationBell />}
                            {user ? (
                                <div className="relative ms-3">
                                    <Dropdown>
                                        <Dropdown.Trigger>
                                            <span className="inline-flex rounded-md">
                                                <button
                                                    type="button"
                                                    className="inline-flex items-center rounded-md border border-transparent bg-white px-3 py-2 text-sm font-medium leading-4 text-gray-500 transition duration-150 ease-in-out hover:text-gray-700 focus:outline-none dark:bg-gray-800 dark:text-gray-300 dark:hover:text-gray-100"
                                                >
                                                    {user.name}

                                                    <svg
                                                        className="-me-0.5 ms-2 h-4 w-4"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        viewBox="0 0 20 20"
                                                        fill="currentColor"
                                                    >
                                                        <path
                                                            fillRule="evenodd"
                                                            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                                            clipRule="evenodd"
                                                        />
                                                    </svg>
                                                </button>
                                            </span>
                                        </Dropdown.Trigger>

                                        <Dropdown.Content>
                                            <Dropdown.Link
                                                href={route('profile.edit')}
                                            >
                                                Profile
                                            </Dropdown.Link>
                                            <Dropdown.Link
                                                href={route('logout')}
                                                method="post"
                                                as="button"
                                            >
                                                Log Out
                                            </Dropdown.Link>
                                        </Dropdown.Content>
                                    </Dropdown>
                                </div>
                            ) : (
                                <div className="flex items-center gap-4">
                                    <Link
                                        href={route('login')}
                                        className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                                    >
                                        Register
                                    </Link>
                                </div>
                            )}
                        </div>

                        <div className="-me-2 flex items-center gap-1 sm:hidden">
                            <ThemeToggle />
                            {user && <NotificationBell />}
                            <button
                                onClick={() =>
                                    setShowingNavigationDropdown(
                                        (previousState) => !previousState,
                                    )
                                }
                                aria-label={
                                    showingNavigationDropdown
                                        ? 'Close navigation menu'
                                        : 'Open navigation menu'
                                }
                                aria-expanded={showingNavigationDropdown}
                                className="inline-flex items-center justify-center rounded-md p-2 text-gray-500 transition duration-150 ease-in-out hover:bg-gray-100 hover:text-gray-500 focus:bg-gray-100 focus:text-gray-500 focus:outline-none dark:text-gray-400 dark:hover:bg-gray-700"
                            >
                                <svg
                                    className="h-6 w-6"
                                    stroke="currentColor"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        className={
                                            !showingNavigationDropdown
                                                ? 'inline-flex'
                                                : 'hidden'
                                        }
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M4 6h16M4 12h16M4 18h16"
                                    />
                                    <path
                                        className={
                                            showingNavigationDropdown
                                                ? 'inline-flex'
                                                : 'hidden'
                                        }
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                <div
                    className={
                        (showingNavigationDropdown ? 'block' : 'hidden') +
                        ' sm:hidden'
                    }
                >
                    <div className="space-y-1 pb-3 pt-2">
                        <ResponsiveNavLink
                            href={route('catalog.index')}
                            active={route().current('catalog.*')}
                        >
                            Browse Courses
                        </ResponsiveNavLink>

                        {dashboardHref && (
                            <ResponsiveNavLink
                                href={dashboardHref}
                                active={route().current('dashboard')}
                            >
                                Dashboard
                            </ResponsiveNavLink>
                        )}

                        {canManageCourses && (
                            <ResponsiveNavLink
                                href={route('courses.index')}
                                active={route().current('courses.*')}
                            >
                                My Courses
                            </ResponsiveNavLink>
                        )}

                        {isAdmin && (
                            <ResponsiveNavLink
                                href={route('admin.instructors.index')}
                                active={route().current(
                                    'admin.instructors.*',
                                )}
                            >
                                Manage Instructors
                            </ResponsiveNavLink>
                        )}

                        {isAdmin && (
                            <ResponsiveNavLink
                                href={route('admin.students.index')}
                                active={route().current(
                                    'admin.students.*',
                                )}
                            >
                                Manage Students
                            </ResponsiveNavLink>
                        )}

                        {isAdmin && (
                            <ResponsiveNavLink
                                href={route('admin.categories.index')}
                                active={route().current(
                                    'admin.categories.*',
                                )}
                            >
                                Manage Categories
                            </ResponsiveNavLink>
                        )}
                    </div>

                    {user ? (
                        <div className="border-t border-gray-200 pb-1 pt-4 dark:border-gray-700">
                            <div className="px-4">
                                <div className="text-base font-medium text-gray-800 dark:text-gray-200">
                                    {user.name}
                                </div>
                                <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                    {user.email}
                                </div>
                            </div>

                            <div className="mt-3 space-y-1">
                                <ResponsiveNavLink
                                    href={route('profile.edit')}
                                >
                                    Profile
                                </ResponsiveNavLink>
                                <ResponsiveNavLink
                                    method="post"
                                    href={route('logout')}
                                    as="button"
                                >
                                    Log Out
                                </ResponsiveNavLink>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-1 border-t border-gray-200 pb-1 pt-4 dark:border-gray-700">
                            <ResponsiveNavLink href={route('login')}>
                                Log in
                            </ResponsiveNavLink>
                            <ResponsiveNavLink href={route('register')}>
                                Register
                            </ResponsiveNavLink>
                        </div>
                    )}
                </div>
            </nav>

            {header && (
                <header className="bg-white shadow dark:bg-gray-800 dark:shadow-none dark:ring-1 dark:ring-white/5">
                    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                        {header}
                    </div>
                </header>
            )}

            <main>{children}</main>
        </div>
    );
}
