import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Automated accessibility audit, run against real rendered pages (not
 * jsdom) so CSS-driven issues - color contrast above all - are actually
 * caught. Each page is checked once in light mode and once in dark mode,
 * since dark mode has its own set of color tokens that can independently
 * fail contrast even when the light palette passes.
 */

async function expectNoViolations(page) {
    const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'best-practice'])
        // Inertia's built-in navigation-progress indicator (configured in
        // resources/js/app.jsx) renders third-party nprogress markup
        // (`<div id="nprogress"><div class="bar" role="bar">...`) that we
        // don't own and can't change without patching node_modules. Its
        // `role="bar"` isn't a valid ARIA role, which is a real upstream
        // quirk, but it's a transient, non-interactive loading indicator
        // with no content for a screen reader to miss - excluded here so
        // it doesn't mask genuine issues in our own markup.
        .exclude('#nprogress')
        .analyze();

    expect(
        results.violations,
        formatViolations(results.violations),
    ).toEqual([]);
}

function formatViolations(violations) {
    if (violations.length === 0) return '';

    return violations
        .map(
            (v) =>
                `\n[${v.impact}] ${v.id}: ${v.description}\n  ${v.nodes
                    .map((n) => n.target.join(' '))
                    .join('\n  ')}`,
        )
        .join('\n');
}

async function setDarkMode(page) {
    await page.addInitScript(() => {
        localStorage.setItem('theme', 'dark');
    });
}

async function login(page, email, password = 'password') {
    await page.goto('/login');
    await page.getByLabel('Email').fill(email);
    // Exact match - the show/hide toggle button's aria-label ("Show
    // password") is otherwise also a substring match for "Password" and
    // makes this locator ambiguous (strict-mode violation).
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Log in' }).click();
    await page.waitForURL(/dashboard/);
}

test.describe('Public pages', () => {
    for (const theme of ['light', 'dark']) {
        test.describe(`${theme} mode`, () => {
            test.beforeEach(async ({ page }) => {
                if (theme === 'dark') await setDarkMode(page);
            });

            test('landing page', async ({ page }) => {
                await page.goto('/');
                await expectNoViolations(page);
            });

            test('course catalog', async ({ page }) => {
                await page.goto('/catalog');
                await expectNoViolations(page);
            });

            test('login page', async ({ page }) => {
                await page.goto('/login');
                await expectNoViolations(page);
            });

            test('register page', async ({ page }) => {
                await page.goto('/register');
                await expectNoViolations(page);
            });
        });
    }
});

test.describe('Student dashboard', () => {
    for (const theme of ['light', 'dark']) {
        test(`${theme} mode`, async ({ page }) => {
            if (theme === 'dark') await setDarkMode(page);
            await login(page, 'alice.johnson@example.com');
            await expectNoViolations(page);
        });
    }
});

test.describe('Instructor course editor', () => {
    for (const theme of ['light', 'dark']) {
        test(`${theme} mode`, async ({ page }) => {
            if (theme === 'dark') await setDarkMode(page);
            await login(page, 'john.carter@example.com');
            await page.goto('/courses');
            await page.getByRole('link', { name: 'Manage' }).first().click();
            await expectNoViolations(page);
        });
    }
});

test.describe('Admin dashboard', () => {
    for (const theme of ['light', 'dark']) {
        test(`${theme} mode`, async ({ page }) => {
            if (theme === 'dark') await setDarkMode(page);
            await login(page, 'admin@example.com');
            await expectNoViolations(page);
        });
    }
});
