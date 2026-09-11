import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

export default function NotificationBell() {
    const { notifications = [], unreadNotificationsCount = 0 } =
        usePage().props;
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(e.target)
            ) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () =>
            document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const openNotification = (notification) => {
        if (!notification.read_at) {
            router.patch(
                route('notifications.read', notification.id),
                {},
                { preserveScroll: true, preserveState: true },
            );
        }
        setOpen(false);
    };

    const markAllAsRead = () => {
        router.patch(
            route('notifications.read-all'),
            {},
            { preserveScroll: true, preserveState: true },
        );
    };

    return (
        <div className="relative" ref={containerRef}>
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-label={`Notifications${unreadNotificationsCount > 0 ? ` (${unreadNotificationsCount} unread)` : ''}`}
                aria-expanded={open}
                className="relative inline-flex items-center justify-center rounded-md p-2 text-gray-500 transition duration-150 ease-in-out hover:bg-gray-100 hover:text-gray-700 focus:outline-none dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
            >
                <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-6 w-6"
                >
                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {unreadNotificationsCount > 0 && (
                    <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                        {unreadNotificationsCount > 9
                            ? '9+'
                            : unreadNotificationsCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 z-50 mt-2 w-80 max-w-[90vw] rounded-md bg-white shadow-lg ring-1 ring-black/5 dark:bg-gray-800 dark:ring-white/10">
                    <div className="flex items-center justify-between border-b border-gray-100 px-4 py-2 dark:border-gray-700">
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                            Notifications
                        </p>
                        {unreadNotificationsCount > 0 && (
                            <button
                                onClick={markAllAsRead}
                                className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                            >
                                Mark all as read
                            </button>
                        )}
                    </div>

                    <ul className="max-h-96 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <li className="px-4 py-6 text-center text-sm text-gray-500 dark:text-gray-400">
                                No notifications yet.
                            </li>
                        ) : (
                            notifications.map((notification) => (
                                <li
                                    key={notification.id}
                                    className="border-b border-gray-50 last:border-0 dark:border-gray-700"
                                >
                                    <Link
                                        href={notification.data.url}
                                        onClick={() =>
                                            openNotification(notification)
                                        }
                                        className={`block px-4 py-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${
                                            notification.read_at
                                                ? 'text-gray-500 dark:text-gray-400'
                                                : 'bg-indigo-50/50 font-medium text-gray-900 dark:bg-indigo-900/50 dark:text-gray-100'
                                        }`}
                                    >
                                        {notification.data.message}
                                    </Link>
                                </li>
                            ))
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
}
