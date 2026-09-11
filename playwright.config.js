import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './tests/e2e',
    // `php artisan serve` handles one request at a time, so parallel
    // workers hitting it simultaneously (login + page load + axe scan,
    // times several tests at once) queue up and can exceed the test
    // timeout under load - not a real app issue, just this dev server's
    // concurrency limit. A single worker keeps the suite reliable.
    fullyParallel: false,
    workers: 1,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    reporter: 'list',
    use: {
        baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:8000',
        trace: 'on-first-retry',
        // The app's entrance animations (see app.css's prefers-reduced-motion
        // block) resolve instantly under this setting. Without it, an axe
        // scan can run mid fade-in and flag the animation's transient low
        // opacity as a color-contrast violation, when the actual settled
        // page is fine - this makes the audit reflect final render state.
        reducedMotion: 'reduce',
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
});
