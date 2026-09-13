# SkillSphere — Full Project Specification

**Sprint 5:** Java + Spring Boot (modular monolith) · **Sprint 6:** Enterprise Java + Spring Cloud (microservices)

---

## Part 1 — What we are building

### 1.1 One-line definition

**SkillSphere is a learning platform where every claim about what a person knows comes with proof that can be checked.**

It tests you before it teaches you, builds a path only through what you're missing, verifies that you genuinely learned it, and produces evidence an employer can actually inspect.

### 1.2 The problem

Two things broke at the same time, and they turn out to be one problem.

**Schools can no longer tell who did the work.** Around a third of students at 20 US public research universities regularly use generative AI on assignments. One Brown take-home exam, harder than previous years, averaged 96% against a 65–80% historical range. AI detectors were tried and abandoned — Yale, Vanderbilt, Johns Hopkins and Indiana now discourage them, and roughly a dozen universities switched off Turnitin's AI detection. The take-home assignment, which every LMS on earth is built around, no longer measures anything.

**Employers can no longer trust credentials.** Over 90% of employers say they'd rather hire someone with a relevant micro-credential. Only 46% are expanding skills-based hiring. The reason: 53% say *verifying skill claims* is their main obstacle.

Both reduce to the same sentence:

> **Nobody can trust any claim about what a person actually knows.**

That is the gap SkillSphere fills. Not "personalised learning" — hundreds of products do that. **Verifiable learning.**

### 1.3 The founding design decision

**`Skill` is the first-class entity, not `Course`.**

| Traditional LMS | SkillSphere |
|---|---|
| Course is the product | Skill is the product |
| Course completion is the goal | Skill mastery is the goal |
| A lesson is content you consume | A lesson is *evidence* toward a skill |
| A quiz is a gate | A quiz is a *measurement instrument* |
| A certificate says "finished" | A passport says "can do, here's proof" |
| Career is not modelled | A career is a *target vector of skills* |

Everything else in this document follows from that single decision — including why the Sprint 6 microservices have real boundaries instead of being a CRUD app chopped into pieces.

### 1.4 The learner journey

```
Register → Choose career goal (e.g. "Backend Java Developer")
    ↓
Diagnostic assessment  (adaptive, ~20 items, 15 min)
    ↓
Skill profile built     Java 90% · OOP 72% · Collections 45% · Concurrency 25%
    ↓
Gap analysis vs target role
    ↓
Personalised path generated  (skips what you know — with stated reasons)
    ↓
Learn → Practise → Adaptive assessment
    ↓                      ↓
    ↓              wrong answer → misconception identified → targeted remediation
    ↓                      ↓
    ↓              3 related failures → instructor alerted live
    ↓
Real project  →  process ledger records the journey
    ↓
AI Viva  →  defend your own submission, live
    ↓
Evidence recorded → Skill passport updated → Career readiness recalculated
    ↓
Employer can search, open the passport, and inspect the evidence
```

---

## Part 2 — Who uses it

| Persona | What they do | Key screens |
|---|---|---|
| **Learner** | Sets a career goal, takes diagnostics, follows a generated path, learns, practises, builds projects, defends them in viva, owns a skill passport | Dashboard, Path, Lesson, Practice, Project, Viva, Passport |
| **Instructor** | Authors content and items, tags skills and misconceptions, reviews projects, responds to confusion alerts, runs live arenas | Authoring, Item bank, Class heatmap, Alerts, Arena control, Review queue |
| **Admin** | Manages the skill graph and career catalogue, approves instructors, moderates, monitors platform health | Skill graph editor, Career roles, User management, Platform dashboard |
| **Employer** *(stretch)* | Searches verified skills, opens a candidate passport, inspects evidence | Talent search, Passport viewer, Evidence trail |

---

## Part 3 — What we will develop: the nine modules

These are the Sprint 5 modules. In Sprint 6 each becomes a microservice — the boundaries are drawn now so extraction is a move, not a rewrite.

### Module 1 — Identity
Registration, login, JWT issue and refresh, role assignment (learner / instructor / admin / employer), instructor approval workflow, account status with instant revocation, profile management.

**Notable:** stateless JWT can't revoke instantly, so a **Redis denylist** is checked per request *and* on WebSocket subscribe. Suspend a user and they are out mid-session.

### Module 2 — Skill Engine ⭐ *the heart*
The skill graph, mastery estimation, and everything that reads from it.

- **Skill graph** — skills as nodes, prerequisites as directed edges (a DAG), with cycle detection on edit
- **Ability estimation** — Elo rating and IRT (2PL) so questions have *difficulty* and learners have *ability* on one scale
- **Mastery tracking** — Bayesian Knowledge Tracing gives P(mastery) over time, not a running average
- **Item calibration** — question difficulty starts from an instructor-declared prior and self-corrects from real responses (this is the cold-start answer)
- **Skill decay** — mastery erodes with disuse, triggering refreshers
- **Gap analysis** — current profile vs target role requirements
- **Readiness scoring** — weighted aggregation across a role's required skills

**Everything here is deterministic maths.** No AI service, no cost, no latency, and predictable in a live demo.

### Module 3 — Content
Courses, modules and lessons (text / video-embed / resource), but with a critical difference: **every lesson is tagged to the skills it teaches**, and every item to the skills it measures. Content is an input to the skill engine, not the product itself. Includes authoring CRUD, ordering, draft/publish/archive lifecycle, and ownership policies.

### Module 4 — Assessment Engine
- **Diagnostic assessment** — adaptive item selection that maximises information gain (ask the question that tells us the most, not the next question in a list)
- **Adaptive practice** — difficulty tracks ability in real time
- **Misconception diagnosis** — every *wrong option* is tagged with the belief it reveals. Choosing option C doesn't mean "wrong"; it means *"believes HashMap preserves insertion order"* — and remediation targets that belief, not the whole topic
- **Checkpoints** — mastery confirmation before a path advances
- Attempt history, per-item response records, timing

### Module 5 — Verification Engine ⭐ *the identity of the product*
This is the module nobody else has built.

**5a. Process ledger** — records *how* the work happened: draft snapshots over time, revision history, run/test events, large-paste events, declared AI usage, time-on-task, points of struggle. Real learning leaves a messy human trail; a pasted answer appears fully formed with no history. **We are not detecting AI — we are recording evidence of real work.** That distinction is exactly why detectors failed and this won't.

**5b. AI Viva** — the showpiece. After submission, the system generates questions **from the learner's own submission** and asks adaptive follow-ups:

> *"On line 14 you chose a HashMap. Why not a TreeMap?"*
> *"Your design has no retry on that call. Was that deliberate?"*

It cannot be outsourced: it is live, specific to *their* artefact, and the questions do not exist until they submit. Universities already know oral defence solves cheating — they don't use it because a human viva for 300 students is impossible. **Oral defence is the accepted answer and it doesn't scale. Software makes it scale.** That is the entire product thesis in one feature.

**5c. Declared AI use** — learners state what they used AI for and defend their edits. Banning is unenforceable and poor preparation for real work; assessing *judgement about AI* is the honest response.

**5d. Evidence store** — every verified outcome (assessment, project, viva, instructor sign-off) becomes an immutable evidence record linked to a skill, with a weight. The passport is derived from evidence, never self-reported.

### Module 6 — Career Engine
Career role catalogue, required-skill vectors with weights and thresholds, gap computation, **learning path generation** (topological walk of the skill DAG, filtered by gaps, ordered by prerequisites and role weighting), path re-planning as mastery changes, and the **skill passport** with career-readiness score.

**Explainability is built in here.** Every path step stores its rationale:

```
Why "Collections" next?
├── Prerequisite "OOP" mastered (0.87) ✓
├── Diagnostic flagged Collections weakest (0.45)
├── Required by target role: Backend Java Developer (weight 0.8)
└── 3 gap-questions failed: HashMap vs TreeMap
```

Cheap to build — the data already exists, we simply persist and surface the decision trace — and it is the complete answer to "is your AI a black box?"

### Module 7 — Real-time Engine
WebSocket/STOMP over SockJS fallback.

- **Live arena** — instructor launches a timed challenge, learners join by QR, answers stream in, leaderboard updates live for everyone
- **Confusion detection** — three related failures inside a window fires an instructor alert *without refresh*
- **Class heatmap** — per-concept struggle, live, during a session
- **Presence** — who is online, who is in a lesson
- **Live passport updates** — skill bars move as evidence lands
- **Push notifications** — replacing polling

**Auth on sockets:** JWT validated in the STOMP `CONNECT` frame via a `ChannelInterceptor`, plus per-topic authorisation (subscribing to `/topic/course/42` requires actual enrolment in course 42).

### Module 8 — Analytics & Early Intervention
Event-sourced learning events feeding:

- **At-risk scoring** — engagement slope, performance trend, failure clustering, inactivity
- **Week-1-and-2 rescue** — 50% of all dropouts happen in the first two weeks, so intervention is aimed there specifically
- **Instructor dashboards** — cohort heatmaps, item analysis, funnel
- **Learner analytics** — progress, projected readiness
- **What-if simulator** — drag study-hours-per-week, see projected readiness over six months

### Module 9 — Notification
In-app notification store, real-time delivery, digest emails (async via queue), preferences.

---

## Part 4 — What we will use: the technology stack

### 4.1 Sprint 5 — backend

| Concern | Choice | Why |
|---|---|---|
| Language | **Java 21 (LTS)** | Records, pattern matching, virtual threads |
| Framework | **Spring Boot 3.x** | Sprint requirement; the enterprise standard |
| Web | **Spring Web (REST)** | Stateless JSON API — the shape Sprint 6 needs |
| Security | **Spring Security + JWT** (jjwt) | Role-based, stateless, gateway-ready |
| Persistence | **Spring Data JPA / Hibernate** | Repository abstraction, mature |
| Database | **PostgreSQL 16** | Recursive CTEs for graph traversal, JSONB for rationale payloads, free |
| Migrations | **Flyway** | Versioned, reviewable schema |
| Real-time | **Spring WebSocket + STOMP** | Native, no external broker needed for Sprint 5 |
| Cache / state | **Redis** | Sessions, JWT denylist, arena live state, leaderboards |
| Mapping | **MapStruct** | Compile-time DTO mapping, no reflection cost |
| Boilerplate | **Lombok** | Keeps entities readable |
| Validation | **Bean Validation (Jakarta)** | Declarative request validation |
| API docs | **springdoc-openapi** | Swagger UI — demos well, documents itself |
| Testing | **JUnit 5, Mockito, Testcontainers, Spring Boot Test** | Real Postgres in tests, not H2 lies |
| Build | **Maven** | Sprint-standard, predictable |
| Containers | **Docker + Docker Compose** | Whole stack up with one command |

### 4.2 Sprint 5 — frontend

| Concern | Choice |
|---|---|
| Framework | **React 18 + Vite** |
| Styling | **Tailwind CSS** (dark mode) |
| Routing | **React Router** |
| Server state | **TanStack Query** — caching, refetch, optimistic updates |
| Client state | **Zustand** — light, no boilerplate |
| Charts | **Recharts** — radar for skill profile, bars for the passport |
| Real-time | **STOMP.js + SockJS** |
| HTTP | **Axios** with JWT refresh interceptor |

### 4.3 The AI layer — zero cost

| Use | Approach |
|---|---|
| **Question banks, distractors, misconception tags, skill graphs, seed data** | **Pre-generated in Claude Code sessions, shipped as Flyway seed data.** Free at runtime, faster, higher quality, and cannot fail during a demo |
| **Viva question generation** | **Ollama running locally** (Llama 3.1 8B / Qwen 2.5). Free forever, offline, and "we run inference locally" is a strong privacy answer in review |
| **Fallback** | Gemini or Groq free tier |
| **Adaptive engine, mastery, readiness, at-risk** | **Not AI at all** — Elo, IRT, BKT in plain Java |

> The maths is the meal; the LLM is the garnish. Our most impressive capability costs nothing and behaves deterministically on stage.

### 4.4 Sprint 6 — microservices additions

| Concern | Choice |
|---|---|
| Gateway | **Spring Cloud Gateway** — routing, auth filter, rate limiting |
| Discovery | **Eureka** |
| Config | **Spring Cloud Config Server** |
| Messaging | **Kafka** (or **Redpanda** — lighter on RAM) |
| Resilience | **Resilience4j** — circuit breaker, retry, bulkhead |
| Tracing | **Micrometer Tracing + Zipkin** |
| Metrics | **Prometheus + Grafana** |
| Data | **Database per service** |
| Orchestration | **Docker Compose**, optionally Kubernetes |

### 4.5 Hosting — zero budget

| Need | Free option |
|---|---|
| Backend | **Oracle Cloud Always Free** (~4 ARM cores, 24GB RAM, no expiry — runs the whole Sprint 6 stack) |
| Postgres | Neon or Supabase |
| Redis | Upstash |
| Frontend | Vercel / Cloudflare Pages |
| Email | Brevo or Resend free tier (async via queue) |
| Public URL for phones | **Cloudflare Tunnel** — this is how the QR demo works |

**For the review itself, run locally under Docker Compose.** No cold starts, no rate limits, works if the venue WiFi dies.

**Deliberately cut** (these genuinely cost money and were never differentiators): video transcoding, WebRTC classrooms with TURN servers, managed auth (Auth0/Clerk), managed vector databases.

---

## Part 5 — Domain model

### Core entities

```
User ──< LearnerSkillState >── Skill ──< SkillPrerequisite >── Skill
                                 │                    (self-referential DAG)
                                 ├──< LessonSkill >── Lesson ──< Module ──< Course
                                 ├──< Item (question)
                                 └──< RoleSkillRequirement >── CareerRole

Item ──< ItemOption ──> Misconception
Item ──< Response (user, correct, time, ability_before/after)

User ──< LearningPath ──< PathStep (skill, activity, status, rationale JSONB)
User ──< Submission ──< ProcessEvent
                    └──< VivaSession ──< VivaTurn
User ──< Evidence (skill, type, source, weight, verified_at)
User ──< LearningEvent  →  RiskScore
```

### Entities that carry the differentiation

| Entity | Key fields | Why it matters |
|---|---|---|
| `LearnerSkillState` | `ability_theta`, `mastery_probability`, `confidence`, `last_practiced_at`, `decay_rate` | The live model of a person |
| `Item` | `difficulty_b`, `discrimination_a`, `elo_rating`, `times_seen` | Self-calibrating item bank |
| `Misconception` | `skill_id`, `name`, `remediation_hint` | Diagnoses *why* wrong, not *that* wrong |
| `PathStep.rationale` | JSONB decision trace | Powers "Why this?" explainability |
| `ProcessEvent` | `type`, `payload`, `timestamp` | Evidence of real work |
| `VivaTurn` | `question`, `answer`, `evaluation`, `score` | The defence record |
| `Evidence` | `skill_id`, `type`, `source_id`, `weight`, `verified_at` | Makes the passport checkable |

### Skill-graph queries
Prerequisite traversal uses **PostgreSQL recursive CTEs** rather than N+1 JPA walks — the "what is this learner ready for?" query is one recursive query with a cycle guard.

---

## Part 6 — Real-time event catalogue

| Event | Direction | Consumers |
|---|---|---|
| `presence.updated` | client → server → broadcast | Instructor dashboard |
| `arena.started` / `arena.question.published` | server → all participants | Learner devices |
| `arena.answer.submitted` | client → server | Scoring, leaderboard |
| `arena.leaderboard.updated` | server → all | Projector view |
| `confusion.detected` | server-internal → instructor topic | Instructor alert panel |
| `skill.mastery.updated` | server → learner topic | Live passport bars |
| `viva.turn.issued` / `viva.turn.answered` | bidirectional | Viva session |
| `notification.created` | server → user topic | Notification bell |
| `risk.flagged` | server → instructor topic | Intervention queue |

In Sprint 6 these become **Kafka topics**, and the realtime service becomes a consumer that fans out to WebSocket subscribers.

---

## Part 7 — Scope

### Sprint 5 — build

**Spine (must work):** identity and roles · skill graph · content authoring · item bank · adaptive diagnostic · path generation · basic passport · REST API · React UI.

**Three showpieces (go deep):**
1. **Adaptive engine + explainability** — the intellectual core
2. **Verification: process ledger + AI viva** — the identity
3. **Live arena + confusion detection** — the real-time core

**Stub with honest labels:** employer talent search, skill decay, what-if simulator, peer matching.

> Three working pillars beat five broken ones. Deliberate scoping earns more respect in review than sprawl.

### Sprint 6 — extract

```
                    API Gateway (Spring Cloud Gateway)
                    Eureka Discovery · Config Server
                                  │
      ┌───────────┬───────────┬───┴───────┬───────────┐
      ▼           ▼           ▼           ▼           ▼
  Identity    Content     Assessment    Skill      Career
      │           │           │           │           │
      ▼           ▼           ▼           ▼           ▼
 Verification  Realtime   Analytics  Notification
      └───────────┴───────────┴───────────┘
                    Kafka event bus
            database-per-service · Resilience4j
            Prometheus + Grafana · Zipkin tracing
```

**Why each service genuinely deserves to exist** — the question that decides whether Sprint 6 is real or theatre:

| Service | Independent reason |
|---|---|
| Verification | CPU-heavy LLM inference, bursty, needs isolation — completely different scaling curve |
| Realtime | Stateful connections, scales on concurrent sockets not request rate |
| Assessment | Read-heavy item selection on every answer; hottest path in the system |
| Analytics | Batch/stream consumer, tolerates lag, must never slow the learner path |
| Identity | Security boundary; changes rarely, must be independently hardened |

---

## Part 8 — Build order

| Phase | Work |
|---|---|
| **0. Foundation** | Install JDK 21 + Maven *(current blocker)*, Spring Boot skeleton, Docker Compose (Postgres + Redis), Flyway baseline, CI |
| **1. Identity** | Entities, JWT, roles, Redis denylist, React auth shell |
| **2. Skill graph** | Skill/prerequisite entities, DAG validation, recursive CTE queries, admin graph editor |
| **3. Item bank + content** | Items, options, misconceptions, skill tagging, authoring UI, **Claude-generated seed data** |
| **4. Adaptive engine** | Elo → IRT → BKT, item selection by information gain, diagnostic flow |
| **5. Path + explainability** | Gap analysis, path generation, rationale persistence, "Why this?" UI |
| **6. Verification** | Process ledger capture, submission flow, Ollama viva generation, evidence store |
| **7. Passport + career** | Role catalogue, readiness scoring, passport UI with evidence drill-down |
| **8. Real-time** | STOMP infrastructure, arena, confusion detection, live alerts |
| **9. Analytics** | Event stream, at-risk scoring, dashboards |
| **10. Polish** | Demo seed data, dark mode, accessibility, rehearsal |

---

## Part 9 — Non-functional

**Security** — BCrypt/Argon2 hashing, short-lived access + rotating refresh tokens in httpOnly cookies, Redis denylist for instant revocation, per-topic WebSocket authorisation, method-level `@PreAuthorize`, ownership policies, rate limiting on auth endpoints, generic auth errors to prevent enumeration, OWASP dependency scanning.

**Testing** — unit tests for the psychometric engine (this is where correctness genuinely matters — a wrong Elo update is invisible but poisons everything), `@DataJpaTest` for repositories, `@WebMvcTest` for controllers, **Testcontainers** integration tests against real Postgres, WebSocket integration tests, and a seeded end-to-end demo path that is rehearsed.

**Performance** — item selection under 100ms (it runs on every answer), skill-graph traversal via recursive CTE not N+1, Redis-cached leaderboards, async email and analytics via queue, DB indexes on every foreign key and hot query path.

**Observability** — structured JSON logging with correlation IDs, Spring Actuator health and metrics, Prometheus scraping, distributed tracing in Sprint 6.

---

## Part 10 — The demo

> A demo rewards **visible causality and audience participation**, not architectural elegance. Nobody in the room can see Kafka. They can see thirty phones on a leaderboard.

| Time | Beat |
|---|---|
| 0:00 | *"Everyone take out your phone."* QR → reviewers join a live arena, leaderboard on the projector |
| 1:30 | Two learners side by side take the diagnostic, **answer differently, get visibly different paths** |
| 3:00 | Click **"Why this?"** → the reasoning chain appears |
| 4:00 | Wrong answer → system names the **specific misconception**, not the topic |
| 5:00 | Third related failure → **instructor dashboard alerts live** on the second screen |
| 6:00 | Project submitted → process ledger shown → **skill bar moves 45% → 63%** |
| 7:00 | **Passport + readiness** update; employer view finds the candidate |
| 7:45 | One slide: the Sprint 6 service map |

**The showstopper** — run this and the room stops taking notes:

1. A reviewer submits code **written by AI, deliberately**
2. The system accepts it, then asks about *that specific code*
3. The reviewer cannot answer the follow-ups
4. Screen reads: **"Submission accepted. Understanding not verified."**
5. A real learner then defends theirs, and their skill bar moves with evidence attached

Ninety seconds, solving a problem every person in that room is personally dealing with.

---

## Part 11 — The two credibility rules

**1. Every number must have a formula.** The first thing a sharp reviewer asks is *"how is 76% computed?"* If the answer is "we averaged some quiz scores," the entire premise collapses in one question. With Elo/IRT/BKT, "91%" means *P(mastery) = 0.91 given this response history*, and the formula can be shown on screen. This converts the weakest point into the strongest.

**2. Cold start has a stated answer.** Adaptive systems need calibrated content; with no learner data the engine is guessing. Ours seeds instructor-declared difficulty as a Bayesian prior and lets Elo correct it as real responses arrive. Naming your own cold-start problem before the reviewer does reads as maturity.

---

## Sources

- [Widespread AI misuse forces higher education to rethink assessment — Phys.org](https://phys.org/news/2026-05-widespread-ai-misuse-higher-rethink.html)
- [AI Detectors Are Out, New Assessments Are In — Inside Higher Ed](https://www.insidehighered.com/news/tech-innovation/artificial-intelligence/2026/08/05/ai-detectors-are-out-new-approaches-are)
- [Designing AI-resilient assessment: a four-pillar framework — Frontiers](https://www.frontiersin.org/journals/artificial-intelligence/articles/10.3389/frai.2026.1841682/full)
- [Beyond Detection: Redesigning Authentic Assessment in an AI-Mediated World — MDPI](https://www.mdpi.com/2227-7102/15/11/1537)
- [The Conversational Exam: A Scalable Assessment Design for the AI Era — arXiv](https://arxiv.org/pdf/2601.10691)
- [Why Only 46% Of Employers Plan To Expand Skills-Based Hiring In 2026 — Forbes](https://www.forbes.com/sites/carolinecastrillon/2025/12/15/why-only-46-of-employers-plan-to-expand-skills-based-hiring-in-2026/)
- [Skill-based hiring in 2026 — Sertifier](https://sertifier.com/blog/skill-based-hiring-2026/)
- [Online Course Completion Statistics 2026 — Skillademia](https://www.skillademia.com/statistics/online-course-completion-statistics/)
- [2026 EdTech Trends: Navigating the Efficacy Reckoning — OpenFieldX](https://openfieldx.com/edtech-trends-2026/)
