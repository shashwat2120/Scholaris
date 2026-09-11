# Scholaris

A full-stack Learning Management System where instructors author structured courses, students learn through them with enforced sequential progression, and admins govern the platform.

Built with Laravel 12 and React 18 over Inertia.js — server-driven routing and auth with a single-page-app feel, without a separate REST layer to keep in sync.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Demo Accounts](#demo-accounts)
- [Running Tests](#running-tests)
- [Project Structure](#project-structure)
- [Documentation](#documentation)

---

## Features

### For Students

- **Browse & enroll** — searchable, category-filtered course catalog with ratings
- **Sequential unlocking** — a lesson or quiz stays locked until the item before it is completed or passed, enforced server-side as well as in the UI, so the order cannot be skipped by editing the URL
- **Mixed lesson types** — text, video with resume-position tracking, and downloadable resources
- **Quizzes** — auto-scored multiple choice against a per-quiz pass threshold, retakable with every attempt recorded
- **Lesson Q&A** — ask a question on any lesson; the instructor is notified and replies are badged
- **Progress tracking** — per-lesson completion and per-course percentage
- **Certificates** — downloadable PDF plus a printable on-screen version, unlocked at 100% completion
- **Reviews** — one editable rating and review per enrolled course

### For Instructors

- **Course builder** — Course → Modules → Lessons, with an optional quiz per module (Questions → Options, exactly one correct)
- **Full CRUD and reordering** across their own course structure
- **Publishing lifecycle** — draft → published → archived, where archiving preserves existing enrollments but blocks new ones
- **Analytics** — per-lesson completion funnel, quiz pass rates, and per-question accuracy to find where students get stuck
- **Student preview** — jump to any lesson in their own course, bypassing the sequential lock
- **Moderation** — answer or delete comments on lessons in their own courses

### For Admins

- **Instructor approval queue** — instructors register as `pending` and cannot log in until approved
- **Account moderation** — suspend, reactivate, or soft-delete instructors and students; suspending an instructor also archives their published courses
- **Category management** across the catalog
- **Full authoring rights** on any course, not ownership-restricted
- **Platform dashboard** — pending approvals and platform-wide totals

### Cross-Cutting

- **Three-layer access control** — role middleware, a global active-account check that terminates suspended sessions mid-flight, and per-course ownership policies
- **In-app notifications** — enrollments, approvals, Q&A replies, and course completion, surfaced through a header bell
- **Dark mode** — class-based, persistent, applied across every page
- **Accessibility** — Headless UI primitives and ARIA labelling, verified with `axe-core` scans
- **Branded error pages** for 404/403/500

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Laravel 12 (PHP 8.2+) |
| Frontend | React 18 via Inertia.js 2 |
| Styling | Tailwind CSS (class-based dark mode) |
| Database | MySQL 8 |
| Auth scaffolding | Laravel Breeze |
| Roles & permissions | `spatie/laravel-permission` |
| PDF certificates | `barryvdh/laravel-dompdf` |
| UI primitives | Headless UI |
| Routing helper | Ziggy |
| Build tool | Vite |
| Testing | PHPUnit (feature + unit), Playwright + axe-core (accessibility) |

---

## Getting Started

### Prerequisites

- PHP 8.2 or higher
- Composer
- Node.js 18+ and npm
- MySQL 8 (XAMPP, or any local MySQL server)

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd final_lms
   ```

2. **Install dependencies**

   ```bash
   composer install
   npm install
   ```

3. **Create your environment file**

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

4. **Create the database and point `.env` at it**

   Create an empty MySQL database (default name `final_lms`), then set the credentials in `.env`:

   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=final_lms
   DB_USERNAME=root
   DB_PASSWORD=
   ```

5. **Run migrations and seed demo data**

   ```bash
   php artisan migrate --seed
   ```

   This creates the roles, an admin account, demo instructors and students, and a set of fully built courses with enrollments and progress.

6. **Create the storage symlink** (for course thumbnails and lesson resources)

   ```bash
   php artisan storage:link
   ```

7. **Start the development servers**

   ```bash
   composer run dev
   ```

   This runs the Laravel server, the queue listener, and Vite together. The app is then available at **http://localhost:8000**.

   To run them separately instead:

   ```bash
   php artisan serve
   ```

   ```bash
   npm run dev
   ```

---

## Demo Accounts

All seeded accounts use the password **`password`**.

| Role | Email | Notes |
|---|---|---|
| Admin | `admin@example.com` | Full platform access |
| Instructor | `john.carter@example.com` | Active, owns published courses |
| Instructor | `sarah.kim@example.com` | Active |
| Instructor | `emily.davis@example.com` | **Pending** — sits in the admin approval queue |
| Student | `alice.johnson@example.com` | Enrolled, with progress |
| Student | `bob.martinez@example.com` | Enrolled, with progress |

> Admin accounts are intentionally not self-registrable. There is no UI path to becoming an admin — one is provisioned by the seeder or directly in the database.

---

## Running Tests

**Feature and unit tests** — 120 tests, run against an in-memory SQLite database:

```bash
php artisan test
```

**Accessibility scans** — requires the dev server to be running:

```bash
npm run test:a11y
```

---

## Project Structure

```
app/
├── Http/
│   ├── Controllers/
│   │   ├── Admin/          Dashboard, instructor, student and category management
│   │   ├── Instructor/     Instructor dashboard
│   │   ├── Student/        Student dashboard
│   │   ├── Auth/           Breeze authentication scaffolding
│   │   └── Concerns/       ChecksCourseAccess — enrollment and sequential-lock logic
│   └── Middleware/         EnsureAccountIsActive, HandleInertiaRequests
├── Models/                 User, Course, Category, Module, Lesson, Quiz, Question,
│                           QuestionOption, Enrollment, LessonProgress, QuizAttempt,
│                           QuizAttemptAnswer, LessonComment, Review
├── Notifications/          Instructor status, enrollments, Q&A, course completion
└── Policies/               CoursePolicy — ownership and status checks

resources/js/
├── Pages/                  Admin/, Instructor/, Student/, Courses/, Catalog/,
│                           Learn/, Quiz/, Certificates/, Auth/, Profile/
├── Layouts/                Authenticated, Guest, Public
└── Components/             Modal, NotificationBell, StarRating, ThemeToggle, Pagination

database/
├── migrations/             One table per concept, plus Spatie permission tables
└── seeders/                Roles, admin account, and full demo dataset

tests/
└── Feature/, Unit/         Roles, enrollment, progress, quizzes, reviews,
                            certificates, discussions, sequential access, analytics
```

---

## Documentation

Deeper write-ups live in [`docs/`](docs/) and [`PROJECT_DOCUMENTATION.md`](PROJECT_DOCUMENTATION.md):

| Document | Contents |
|---|---|
| [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md) | Full architecture: roles, workflows, access-control layers, data model |
| [docs/ER-DIAGRAM.md](docs/ER-DIAGRAM.md) | Entity-relationship diagram and table-by-table breakdown |
| [docs/SECURITY.md](docs/SECURITY.md) | Authentication, authorization layers, and threat mitigations |
| [docs/SESSIONS.md](docs/SESSIONS.md) | How login sessions work, mapped to the actual code |

---

## License

Released under the [MIT License](https://opensource.org/licenses/MIT).
