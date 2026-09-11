# Scholaris — Entity-Relationship Diagram

![Entity-Relationship Diagram for Scholaris](er-diagram.png)

This page explains the diagram above in plain language — what each box represents, and how they connect. If you're presenting this in a review, this is the order to walk through it in.

---

## The big picture

Everything in Scholaris revolves around one idea: **an instructor builds a course, and a student works through it.** The diagram has 14 tables, but they fall into just four groups:

1. **People** — `USER`, `CATEGORY`
2. **Course content** (what an instructor builds) — `COURSE`, `MODULE`, `LESSON`, `QUIZ`, `QUESTION`, `QUESTION_OPTION`
3. **Student activity** (what a student does) — `ENROLLMENT`, `LESSON_PROGRESS`, `QUIZ_ATTEMPT`, `QUIZ_ATTEMPT_ANSWER`
4. **Social features** — `REVIEW`, `LESSON_COMMENT`

---

## 1. People

### `USER`
Every person in the system — admin, instructor, or student — is a row in this one table. What role someone has is stored separately (via a roles system), not as a column here. The `status` column (`active`, `pending`, `suspended`) controls whether they can log in at all.

### `CATEGORY`
A simple list of subjects a course can belong to — "Web Development," "Design," "Marketing," etc. One category can have many courses.

---

## 2. Course content — the part an instructor builds

This is a straightforward nested hierarchy, and it's the easiest way to understand the whole diagram: **a course contains modules, a module contains lessons and (optionally) one quiz, and a quiz contains questions, and each question has options.**

```
COURSE
 └─ MODULE (e.g. "HTML & CSS Fundamentals")
     ├─ LESSON (e.g. "What is HTML?" — text, video, or downloadable resource)
     ├─ LESSON
     └─ QUIZ (e.g. "HTML & CSS Basics")
         └─ QUESTION (e.g. "Which tag defines the main content area?")
             └─ QUESTION_OPTION (each answer choice; exactly one is marked correct)
```

- **`COURSE`** — the top-level thing a student enrolls in. Belongs to one `CATEGORY` and one instructor (`USER`). Has a `status` of `draft`, `published`, or `archived` — only published courses show up in the public catalog.
- **`MODULE`** — a named section of a course (like a chapter), in a specific `order`.
- **`LESSON`** — the actual content a student reads or watches. The `content_type` column decides whether it's a text lesson, a video, or a downloadable file.
- **`QUIZ`** — each module can have at most one quiz, with a `pass_score_percent` threshold.
- **`QUESTION`** and **`QUESTION_OPTION`** — a quiz's questions and their multiple-choice answers. Only one option per question is ever marked `is_correct`.

---

## 3. Student activity — what happens when someone takes the course

This is where the diagram tracks *progress*, separately from the content itself. Content (above) doesn't change per student; these tables record what one specific student has done.

- **`ENROLLMENT`** — the record that a student joined a course. Its `status` (`active` or `completed`) is what unlocks the certificate.
- **`LESSON_PROGRESS`** — one row per student per lesson, tracking whether they've finished it (`is_completed`) and how far (`progress_percentage`). This is also what powers the "you must finish this before moving to the next one" locking behavior.
- **`QUIZ_ATTEMPT`** — every time a student submits a quiz, a new row is created here (retakes don't overwrite old attempts — they add a new one), recording their `score_percent` and whether they `passed`.
- **`QUIZ_ATTEMPT_ANSWER`** — the individual answers within one attempt, so a student can review exactly which questions they got right or wrong afterward.

---

## 4. Social features

- **`REVIEW`** — a star rating plus optional comment a student leaves on a course they're enrolled in. One review per student per course.
- **`LESSON_COMMENT`** — the Q&A thread underneath each lesson. Notice it points to itself (`parent_id`) — that's how a *reply* to a question is stored: as another row in the same table, linked back to the original comment.

---

## How to read the connecting lines

Each line between two boxes has little symbols at each end describing "how many of one relate to how many of the other":

- A single line (`||`) means **exactly one**.
- A crow's-foot (`o{`) means **zero or many**.

So `COURSE ||--o{ MODULE` reads as: **one course has zero or many modules**, but **every module belongs to exactly one course.** Every relationship in this diagram follows that same "one parent, many children" shape — nothing in this schema is many-to-many except indirectly, through a linking table (e.g., a student and a course are connected *through* `ENROLLMENT`, not directly).

---

## The one-sentence summary

*A course is built as a tree (course → modules → lessons/quizzes → questions → options), and a separate set of tables mirrors that same tree to record what each individual student has actually done with it.*
