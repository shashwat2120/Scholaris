# Scholaris — Project Documentation

Scholaris is a full-stack Learning Management System (LMS) where instructors author courses (modules → lessons → quizzes), students enroll and learn through them, and admins oversee the whole platform. This document covers the three user roles, how access is granted and enforced, the end-to-end workflows each role goes through, and the technical architecture of the codebase.

---

## 1. Tech Stack

| Layer | Technology |
|---|---|
| Backend framework | Laravel 12 (PHP 8.2+) |
| Frontend | React 18 via Inertia.js 2 (no separate REST/JSON API — server returns page components directly) |
| Styling | Tailwind CSS (class-based dark mode) |
| Database | MySQL (XAMPP in local dev) |
| Auth scaffolding | Laravel Breeze |
| Roles & permissions | `spatie/laravel-permission` |
| PDF generation | `barryvdh/laravel-dompdf` (course completion certificates) |
| UI primitives | Headless UI (`@headlessui/react`) for accessible modals/dialogs |
| Route helper | Tightenco Ziggy (Laravel route names usable in React) |
| Build tool | Vite |
| Testing | PHPUnit (Feature + Unit tests, SQLite in-memory) |

Inertia means there is **no traditional REST API layer** — controllers return `Inertia::render('Page/Name', [...props])` and React renders that page directly, sharing routing/session/auth state with the backend seamlessly.

---

## 2. Roles Overview

Scholaris has exactly three roles, managed by Spatie's role system (not raw string columns):

| Role | Who they are | How they're created |
|---|---|---|
| **Student** | Learners who enroll in and complete courses | Self-registers, picks "Student" at signup — **active immediately** |
| **Instructor** | Course authors/teachers | Self-registers, picks "Instructor" at signup — **starts `pending`, needs admin approval** |
| **Admin** | Platform operators | **Not selectable at registration** — provisioned directly in the database (seeder/tinker/manual DB insert). There is no self-service path to becoming an admin. |

A user has exactly one role for the lifetime of the account (assigned once at registration via `$user->assignRole($request->role)`; nothing in the app currently lets a user switch roles later).

### Account status (separate from role)

Independent of role, every user also has a **status**: `active`, `pending`, or `suspended` (a fourth state, "deleted", is a soft-delete — the row still exists but is excluded from normal queries).

- **Students** are created `active` and stay that way unless an admin suspends them.
- **Instructors** are created `pending` and cannot log in (see below) until an admin approves them.
- **Admins** suspend/reactivate/soft-delete both instructors and students from the admin panel.

A global middleware, `EnsureAccountIsActive`, runs on **every** request for a logged-in user. If `status !== 'active'`, it immediately force-logs the user out (invalidating their session) and redirects to the login page with a status-specific message. This means a suspension takes effect instantly, mid-session — it is not just a login-time check.

---

## 3. Registration & Instructor Approval Workflow

```mermaid
flowchart TD
    A[Visitor fills registration form] --> B{Picks role}
    B -->|Student| C[Account created, status=active]
    C --> D[Auto-logged in → Student Dashboard]
    B -->|Instructor| E[Account created, status=pending]
    E --> F[NOT logged in — redirected to Login<br/>with 'awaiting admin approval' message]
    F --> G[Admin reviews pending instructors<br/>in Admin → Manage Instructors]
    G -->|Approve| H[status → active<br/>DB notification sent to instructor]
    G -->|Suspend/Reject| I[status → suspended<br/>DB notification sent]
    H --> J[Instructor can now log in<br/>and create courses]
```

- Registration itself requires no approval for students; an instructor account is unusable (cannot log in at all) until an admin flips it to `active`.
- Every approve/suspend/reactivate action fires an in-app (database-backed) notification to the affected instructor, surfaced via the bell icon in the top nav.
- Admins can also **suspend** an already-active instructor at any time (e.g. policy violation) — this instantly logs them out on their next request and blocks login until reactivated. Suspending an instructor also **archives** any of their currently-published courses, so students don't keep discovering courses from a suspended teacher.
- Admins can soft-delete an instructor or student entirely (`destroy` action) — the account is deactivated but the historical data (courses taught, enrollments, progress) is preserved rather than hard-deleted.

---

## 4. What Each Role Can Do

### 4.1 Student

Students are the "consumer" role — browse, enroll, learn, get certified.

| Capability | Notes |
|---|---|
| Browse the public catalog | Search by title/instructor, filter by category, paginated |
| View a course's detail page | Modules/lesson list, instructor, category, rating |
| Enroll in a published course | One click, free (no payment flow) |
| Work through lessons | Text, video (with resume/progress tracking), or downloadable resource files |
| **Sequential unlocking** | A lesson/quiz is locked until the item immediately before it (in course order) is completed/passed — students cannot skip ahead by guessing a URL; enforced both in the UI (locked/greyed items) and server-side (a locked route access redirects back with an error) |
| Take quizzes | Multiple-choice, scored automatically against a per-quiz pass threshold; retakable |
| Ask/answer questions on a lesson | One-level-deep Q&A thread per lesson; the instructor is notified of new questions, the original asker is notified of replies |
| Track progress | Per-course completion %, per-lesson watched-seconds/completion state |
| Download a certificate | Available once a course is 100% complete; real PDF download plus an on-screen printable version |
| Leave a rating & review | One review per student per course (editable, not stackable) |
| Get notified | New replies to their questions, course-completed congratulations |
| Manage their own profile | Name/email, password, delete account |

Students **cannot** create or edit course content, cannot see draft courses (except their own past enrollment stays valid even if a course is later archived), and cannot access the admin or instructor areas — attempting to visit those routes is blocked by role middleware.

### 4.2 Instructor

Instructors author and manage their own courses only — they have no visibility into other instructors' unpublished content.

| Capability | Notes |
|---|---|
| Create a course | Title, description, category, thumbnail; starts as `draft` |
| Build course content | Modules → Lessons (text / video / downloadable resource) → an optional Quiz per module → Questions → Answer options (exactly one marked correct) |
| Reorder/edit/delete any of the above | Full CRUD on their own courses' structure |
| Publish / unpublish / archive a course | Draft → Published makes it visible in the catalog and enrollable; Archived keeps existing enrollments intact but blocks new enrollments |
| View course analytics | Per-lesson completion funnel, per-quiz pass rates and per-question accuracy — helps spot where students get stuck |
| Preview content as a student would see it | Bypasses the sequential-lock — an instructor can jump to any lesson/quiz in their own course for review, regardless of "completion" |
| Answer student questions | Replies are visually badged "Instructor"; can delete any comment on their own course's lessons (moderation) |
| Get notified | New enrollments in their course, new student questions |

Instructors **cannot** touch another instructor's course (enforced by `CoursePolicy` — ownership check, not just role check), cannot access `/admin/*`, and cannot approve/suspend other instructors.

An instructor must be `status = active` to exercise authoring rights at all — even holding the `instructor` role, a `pending` or `suspended` instructor is denied by the policy (`create`/`update`/`publish`/`delete` all check `$user->status === 'active'` in addition to ownership).

### 4.3 Admin

Admins operate the platform itself rather than teach — they have full authoring rights (the course policy treats `admin` as always owning every course) plus exclusive access to platform-management screens.

| Capability | Notes |
|---|---|
| Approve / suspend / reactivate instructor accounts | The only role that can move an instructor out of `pending` |
| Suspend / reactivate / remove students | Moderation of the student base |
| Manage categories | Create/rename/delete the course categories used across the catalog |
| View/edit/delete **any** course | Same authoring UI instructors use, but not ownership-restricted |
| View the admin dashboard | Platform-wide stats (pending-approval count, totals, etc.) |
| Everything an instructor can do, on any course | Because `CoursePolicy::owns()` short-circuits to `true` for `hasRole('admin')` |

Admins are **not** self-registrable — there's no UI path to becoming one. In this project, the single seeded admin account (`admin@example.com`) is created directly by the database seeder; in a real deployment an admin would be provisioned by direct database/CLI access (e.g. `php artisan tinker`), not through the app itself. This is a deliberate security boundary: nobody can escalate themselves to admin through the product's own UI.

---

## 5. Access-Control Architecture

Access is enforced in layers, from broad to specific:

1. **Route middleware** (`routes/web.php`) — every route is grouped behind `auth`, `verified`, and where relevant a Spatie `role:` middleware (`role:admin`, `role:admin|instructor`, `role:student`). This is the first gate — wrong role never even reaches the controller.
2. **`EnsureAccountIsActive` middleware** (global, every request) — kills the session immediately if the account isn't `active`, regardless of role.
3. **`CoursePolicy`** (`app/Policies/CoursePolicy.php`) — fine-grained authorship rules: who can view/create/update/publish/delete a *specific* course. This is where "instructor, but only their own courses" and "active status required to author" are actually enforced — role middleware alone can't express that.
4. **`ChecksCourseAccess` trait** (`app/Http/Controllers/Concerns/ChecksCourseAccess.php`) — governs *content consumption* rather than authorship: does this user have an active enrollment in this course? It also computes the sequential lock/unlock state for every lesson and quiz, and is the single source of truth both the backend (redirects a direct URL hit to a locked item) and the frontend (renders locked items as non-clickable) rely on.

```mermaid
flowchart LR
    R[Request] --> M1[auth + verified middleware]
    M1 --> M2[role:admin / instructor / student middleware]
    M2 --> M3[EnsureAccountIsActive]
    M3 --> P{Controller}
    P -->|authoring action| CP[CoursePolicy: ownership + status check]
    P -->|content/learning action| CA[ChecksCourseAccess: enrollment + sequential-lock check]
```

---

## 6. Course-Building & Learning Data Model

```mermaid
erDiagram
    USER ||--o{ COURSE : "teaches (instructor_id)"
    USER ||--o{ ENROLLMENT : "enrolls as student"
    CATEGORY ||--o{ COURSE : categorizes
    COURSE ||--o{ MODULE : contains
    MODULE ||--o{ LESSON : contains
    MODULE ||--o| QUIZ : "has one"
    QUIZ ||--o{ QUESTION : contains
    QUESTION ||--o{ QUESTION_OPTION : "has options (1 correct)"
    COURSE ||--o{ ENROLLMENT : has
    COURSE ||--o{ REVIEW : receives
    USER ||--o{ REVIEW : writes
    USER ||--o{ LESSON_PROGRESS : tracks
    LESSON ||--o{ LESSON_PROGRESS : "tracked by"
    USER ||--o{ QUIZ_ATTEMPT : attempts
    QUIZ ||--o{ QUIZ_ATTEMPT : "attempted by"
    QUIZ_ATTEMPT ||--o{ QUIZ_ATTEMPT_ANSWER : records
    LESSON ||--o{ LESSON_COMMENT : "Q&A on"
    LESSON_COMMENT ||--o{ LESSON_COMMENT : "replies (self-referential)"
```

**Content hierarchy**: `Course → Module → Lesson` (text / video / downloadable resource) and, optionally, one `Quiz` per module → `Question`s → `QuestionOption`s (exactly one option flagged `is_correct` per question).

**Sequential unlocking** walks this exact hierarchy in order — every lesson in a module, then that module's quiz, then the next module's lessons, and so on — and a student can only reach the next item once the one before it is complete (lesson) or passed (quiz). The owning instructor and admins bypass this and can jump anywhere, for previewing.

**Learning data**: `Enrollment` (student ↔ course, with a status of `active`/`completed`) tracks who is taking what; `LessonProgress` tracks per-lesson watch time/completion; `QuizAttempt` + `QuizAttemptAnswer` record every quiz submission (not just the latest — retakes are additive, not overwriting), with pass/fail computed against the quiz's configured pass threshold.

---

## 7. Notifications

All notifications are **database-only** (no email sending) and surfaced via the bell icon in the top nav, backed by Laravel's standard polymorphic `notifications` table.

| Notification | Trigger | Recipient |
|---|---|---|
| `InstructorStatusChanged` | Admin approves / suspends / reactivates an instructor | The instructor |
| `NewEnrollment` | A student enrolls in a course | The course's instructor |
| `CourseCompleted` | A student finishes 100% of a course | The student themself |
| `NewLessonQuestion` | A student posts a new top-level question on a lesson | The course's instructor |
| `NewLessonReply` | Someone replies to a lesson question | The original asker |

---

## 8. Directory Structure

```
app/
├── Http/
│   ├── Controllers/
│   │   ├── Admin/          CategoryController, DashboardController, InstructorController, StudentController
│   │   ├── Instructor/     DashboardController
│   │   ├── Student/        DashboardController
│   │   ├── Auth/           (Breeze scaffolding: registration, login, password reset, email verification)
│   │   ├── Concerns/       ChecksCourseAccess.php  — shared enrollment/lock-state logic
│   │   └── ...              CourseController, ModuleController, LessonController, QuizController,
│   │                         QuestionController, QuestionOptionController, EnrollmentController,
│   │                         ProgressController, ReviewController, CatalogController,
│   │                         CertificateController, LearningController, QuizAttemptController,
│   │                         LessonCommentController, NotificationController, ProfileController, PageController
│   └── Middleware/         EnsureAccountIsActive.php, HandleInertiaRequests.php
├── Models/                 User, Course, Category, Module, Lesson, Quiz, Question, QuestionOption,
│                            Enrollment, LessonProgress, QuizAttempt, QuizAttemptAnswer,
│                            LessonComment, Review
├── Notifications/          InstructorStatusChanged, NewEnrollment, CourseCompleted,
│                            NewLessonQuestion, NewLessonReply
└── Policies/                CoursePolicy.php

resources/js/
├── Pages/
│   ├── Admin/               Dashboard, Categories/, Instructors/, Students/
│   ├── Instructor/           Dashboard
│   ├── Student/               Dashboard
│   ├── Courses/                Index, Create, Edit (module/lesson/quiz builder), Analytics + Partials/
│   ├── Catalog/                 Index (browse/search), Show (course detail + reviews)
│   ├── Learn/                    Show (lesson viewer) + Partials/ (CourseSidebar, LessonDiscussion)
│   ├── Quiz/                      Take (question form + results view)
│   ├── Certificates/               Show (printable + PDF download)
│   ├── Auth/, Profile/, Pages/       (login/register, account settings, About/Contact/Terms/Privacy)
│   ├── Welcome.jsx, Error.jsx
├── Layouts/                  AuthenticatedLayout, GuestLayout, PublicLayout
└── Components/                 shared UI: Modal, NotificationBell, StarRating, ThemeToggle, Pagination, etc.

database/
├── migrations/               one table per concept (see ER diagram above) + Spatie's permission tables
└── seeders/                   RolesAndPermissionsSeeder, DatabaseSeeder (creates the one admin), DemoDataSeeder (courses/users/enrollments)

tests/
└── Feature/, Unit/            PHPUnit coverage per feature (roles, enrollment, progress, quizzes,
                                reviews, certificates, discussions, sequential access, analytics, etc.)
```

---

## 9. Cross-Cutting Features

- **Dark mode** — class-based Tailwind dark mode, toggled via a persistent header button, applied consistently across every page in all three role areas (verified with automated accessibility scans — zero contrast/ARIA violations).
- **Accessibility** — modals use Headless UI with proper accessible names; all custom controls carry ARIA roles/labels; verified with `axe-core`.
- **Custom error pages** — a single branded `Error.jsx` page handles 404/403/500/etc. in production, while local development keeps full Laravel debug pages.
- **SEO** — meta description/Open Graph tags on the public shell.
- **Certificates** — real PDF generation (`barryvdh/laravel-dompdf`) alongside a print-friendly on-screen version, gated on `Enrollment.status === 'completed'`.

---

## 10. Testing

The test suite (PHPUnit, SQLite in-memory, `RefreshDatabase`) covers, per role and per feature: role-based route access, course ownership rules, enrollment and progress tracking, quiz scoring and retakes, sequential lesson/quiz locking (including the instructor-bypass case), lesson Q&A permissions, reviews, certificates, and course analytics — run via:

```bash
php artisan test
```
