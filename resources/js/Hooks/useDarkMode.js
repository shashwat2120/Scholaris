import { useEffect, useState } from 'react';

/**
 * Mirrors the `dark` class already applied synchronously by the inline
 * script in app.blade.php (which runs before React hydrates, to avoid a
 * flash of the wrong theme), and lets components toggle + persist it.
 */
export default function useDarkMode() {
    const [isDark, setIsDark] = useState(
        () =>
            typeof document !== 'undefined' &&
            document.documentElement.classList.contains('dark'),
    );

    useEffect(() => {
        document.documentElement.classList.toggle('dark', isDark);
        try {
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
        } catch {
            // Storage may be unavailable (private browsing, disabled site
            // data); the toggle still works for the current page view.
        }
    }, [isDark]);

    return [isDark, setIsDark];
}
