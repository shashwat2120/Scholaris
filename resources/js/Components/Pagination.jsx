import { Link } from '@inertiajs/react';

/**
 * Renders Laravel's default paginator `links` array (prev, page numbers, next).
 */
export default function Pagination({ links }) {
    if (!links || links.length <= 3) return null;

    return (
        <nav
            aria-label="Pagination"
            className="flex flex-wrap items-center justify-center gap-1"
        >
            {links.map((link, index) => {
                const label = link.label
                    .replace('&laquo;', '«')
                    .replace('&raquo;', '»');

                if (!link.url) {
                    return (
                        <span
                            key={index}
                            aria-disabled="true"
                            className="rounded-md px-3 py-1.5 text-sm text-gray-300 dark:text-gray-600"
                        >
                            {label}
                        </span>
                    );
                }

                return (
                    <Link
                        key={index}
                        href={link.url}
                        preserveScroll
                        aria-current={link.active ? 'page' : undefined}
                        className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                            link.active
                                ? 'bg-indigo-600 text-white'
                                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'
                        }`}
                    >
                        {label}
                    </Link>
                );
            })}
        </nav>
    );
}
