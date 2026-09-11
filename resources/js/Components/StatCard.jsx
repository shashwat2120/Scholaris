const colorStyles = {
    indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-400',
    green: 'bg-green-50 text-green-600 dark:bg-green-900 dark:text-green-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-900 dark:text-amber-400',
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400',
    gray: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
};

export default function StatCard({ label, value, icon, color = 'indigo' }) {
    return (
        <div className="flex items-center gap-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
            {icon && (
                <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${colorStyles[color]}`}
                >
                    {icon}
                </div>
            )}
            <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gray-500 dark:text-gray-400">
                    {label}
                </p>
                <p className="mt-0.5 text-2xl font-semibold tracking-tight text-gray-900 dark:text-gray-100">
                    {value}
                </p>
            </div>
        </div>
    );
}
