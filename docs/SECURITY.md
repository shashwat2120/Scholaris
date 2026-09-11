# Scholaris — Security Overview

A verified rundown of how this project handles security, organized by the categories a reviewer typically asks about. Every claim below was checked directly against the code, not assumed — file references are included so you can point at the actual source during a review.

---

## 1. Authentication

- **Laravel Breeze** scaffolding — session-based auth, not a custom-built login system.
- Passwords are **bcrypt-hashed automatically** via a model cast (`'password' => 'hashed'` in [app/Models/User.php](../app/Models/User.php)) — never stored or logged in plain text.
- **Brute-force protection is real, not just theoretical**: [app/Http/Requests/Auth/LoginRequest.php](../app/Http/Requests/Auth/LoginRequest.php) locks out login attempts after **5 failures**, keyed by email + IP, with an increasing lockout timer.
- **Email verification** required before reaching protected routes (`verified` middleware) — signed, time-limited links.
- Password-reset tokens are **hashed in the database**, never stored raw, and expire after 60 minutes.

## 2. Authorization (who can do what)

Layered, not a single check — worth walking through as a stack:

1. **Route middleware** (`role:admin`, `role:admin|instructor`, `role:student`) — wrong role never reaches the controller.
2. **`EnsureAccountIsActive`** middleware — runs on *every* request; a suspended/pending account is force-logged-out immediately, mid-session, not just blocked at login.
3. **`CoursePolicy`** — ownership-level checks a role middleware can't express (e.g. "instructor, but only *their own* course," and even then only if their status is `active`).
4. **`ChecksCourseAccess`** trait — enrollment gating plus the sequential-unlock logic for course content.

## 3. Mass-assignment protection

Every model uses an explicit `$fillable` whitelist (verified on `User`: `name, email, password, status` — notably **`role` is not fillable**). Role assignment only ever happens through explicit `assignRole()` calls in controller code, so a tampered registration payload can't smuggle in `role=admin` or similar.

## 4. Injection & XSS

- **SQL injection**: all queries go through Eloquent/the query builder, which parameterizes bindings automatically — no raw string-concatenated SQL anywhere in the app.
- **XSS**: React (JSX) auto-escapes all rendered output by default; nothing in the app uses `dangerouslySetInnerHTML`.
- **CSRF**: every state-changing request carries Laravel's CSRF token (`XSRF-TOKEN` cookie + `X-XSRF-TOKEN` header), verified automatically by Laravel's built-in middleware.

## 5. File uploads

Course thumbnails are validated (`CourseRequest`: `['nullable', 'image', 'max:2048']`) — type and size checked server-side, not just via the HTML `accept` attribute, and stored under Laravel's managed `storage/app/public` disk with generated filenames (no user-controlled path/filename reaches the filesystem).

## 6. Privilege escalation prevention

No path exists — self-service or otherwise — to become an admin. Admin accounts are provisioned directly in the database (seeder/tinker), never through the app's own UI. This is a deliberate boundary, not an oversight.

## 7. What's honestly not hardened yet

Worth having ready if asked — this is more credible than overclaiming:

- No rate limiting on course enrollment, review submission, or Q&A posting (spam-able, if not abuse-tested).
- No CSP (Content-Security-Policy) headers configured.
- No automated dependency-vulnerability scanning (e.g. `composer audit` / Dependabot) wired into a CI pipeline — there's no CI pipeline at all yet.

---

### One-line summary if pressed for time

*"Security is layered rather than single-point: Breeze handles authentication with real brute-force protection, Spatie roles plus a course-ownership policy handle authorization, Eloquent and React close off injection and XSS by default, and there's no way to self-escalate to admin. The honest gaps are rate-limiting on lower-risk actions and no CI-level dependency scanning yet."*
