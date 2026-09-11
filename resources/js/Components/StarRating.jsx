function Star({ filled }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill={filled ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.5"
            className="h-4 w-4"
        >
            <path
                strokeLinejoin="round"
                d="M10 2.5l2.35 4.76 5.25.76-3.8 3.7.9 5.23L10 14.5l-4.7 2.45.9-5.23-3.8-3.7 5.25-.76L10 2.5Z"
            />
        </svg>
    );
}

/**
 * Read-only star display. Pass `interactive` + `onChange` for a picker.
 */
export default function StarRating({
    value,
    count,
    interactive = false,
    onChange,
    showLabel = true,
    className = 'text-amber-400',
}) {
    const rounded = Math.round(value ?? 0);

    if (interactive) {
        return (
            <div className={`flex gap-1 ${className}`} role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((n) => (
                    <button
                        key={n}
                        type="button"
                        role="radio"
                        aria-checked={value === n}
                        aria-label={`${n} star${n === 1 ? '' : 's'}`}
                        onClick={() => onChange(n)}
                        className="p-0.5"
                    >
                        <Star filled={n <= (value ?? 0)} />
                    </button>
                ))}
            </div>
        );
    }

    return (
        <span className={`inline-flex items-center gap-1 ${className}`}>
            <span className="flex" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} filled={n <= rounded} />
                ))}
            </span>
            {showLabel && (
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    {value ? value.toFixed(1) : 'No ratings yet'}
                    {count ? ` (${count})` : ''}
                </span>
            )}
        </span>
    );
}
