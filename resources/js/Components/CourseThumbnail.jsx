const gradients = [
    'from-indigo-500 to-violet-600',
    'from-sky-500 to-indigo-600',
    'from-fuchsia-500 to-purple-600',
    'from-emerald-500 to-teal-600',
    'from-amber-500 to-orange-600',
];

function gradientFor(id) {
    return gradients[id % gradients.length];
}

export default function CourseThumbnail({
    course,
    className = 'h-40 w-full',
}) {
    if (course.thumbnail_path) {
        return (
            <img
                src={`/storage/${course.thumbnail_path}`}
                alt=""
                className={`${className} object-cover transition duration-300 group-hover:scale-105`}
            />
        );
    }

    return (
        <div
            className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br text-white ${gradientFor(course.id)} ${className}`}
        >
            <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="absolute -bottom-4 -right-4 h-28 w-28 opacity-15 transition duration-500 group-hover:scale-110 group-hover:opacity-25"
            >
                <path d="M12 3 1 9l11 6 9-4.909V17h2V9L12 3Z" />
                <path d="M5 13.18v4.34C5 19.9 8.13 22 12 22s7-2.1 7-4.48v-4.34l-7 3.82-7-3.82Z" />
            </svg>
            <span className="relative text-sm font-medium opacity-90">
                {course.category?.name ?? 'Course'}
            </span>
        </div>
    );
}
