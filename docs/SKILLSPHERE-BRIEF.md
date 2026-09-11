# SkillSphere — Project Brief & Handoff

> **How to use this file:** paste or upload it at the start of a new Claude chat. It contains everything decided so far, so a fresh session can pick up with full context.

---

## 1. The situation

**Sprint 5** — build a complete EdTech product using **Java + Spring Boot** (modular monolith).
**Sprint 6** — extend *that same codebase* into an **enterprise microservices** system (Enterprise Java, Spring, Spring Cloud).

Because Sprint 6 reuses Sprint 5, every Sprint 5 decision is judged on one extra criterion: **does it survive the microservices split, or get thrown away?**

### Constraints

| Constraint | Detail |
|---|---|
| **Budget** | **Zero.** Only a Claude Pro subscription. No paid APIs, hosting, or managed services |
| **Claude Pro ≠ API credits** | Claude Code sessions are included; calling the Claude API from the app bills separately. Never architect around paid inference |
| **Machine** | Windows 11. **No JDK, Maven or Gradle installed yet** — this is the first blocker. Docker installed (daemon stopped). XAMPP MySQL available. Node v24 present |
| **Scarce resources** | Claude Pro usage limits and available hours — not money |

### Prior work (separate project, already complete)

`C:\Users\ShashwatMishra\Downloads\final_lms` — **Scholaris**, a Laravel 12 + React/Inertia LMS. Finished, **120 tests passing**, git initialised, initial commit `36ef10b`. Not yet pushed to GitHub (awaiting repo URL). Its domain model (Course → Module → Lesson → Quiz, enrollment, progress, certificates) is a useful reference but was judged **too simple** to repeat as the Sprint 5 project.

---

## 2. What we're building — in plain words

**A platform that tests what you already know, figures out what you're missing, teaches you only that — and then proves to employers that you actually learned it.**

### The contrast

A normal LMS: `Buy course → watch videos 1,2,3 → quiz → certificate.` Everyone gets the same path. The certificate only says "completed a course" — it proves nothing.

SkillSphere:

```
Pick a career goal
      ↓
Diagnostic assessment
      ↓
Skill profile        Java 90% | OOP 72% | Collections 45% | Concurrency 25%
      ↓
Gap vs target role
      ↓
Personalised path  (skips what you know, targets what you don't)
      ↓
Learn → practise → adaptive assessment → real project
      ↓
Verification (process trail + live defence)
      ↓
Skill passport + career-readiness score
```

### The one modeling decision everything rests on

**`Skill` is the first-class entity, not `Course`.**

- A course is merely *evidence* a skill was acquired
- An assessment is a *measurement instrument*
- A career is a *target vector of skills*

This is what separates it from "an LMS with extra screens," and it's why the Sprint 6 services have genuine business boundaries instead of being a CRUD app chopped into boxes.

---

## 3. The thesis — why this product, backed by research

Research (Sept 2026) surfaced two gaps that turn out to be **the same problem**.

### Gap A — Nobody can tell who did the work

- ~**1 in 3 students** at 20 US public research universities regularly use generative AI on assignments (Cornell, May 2026)
- A Brown take-home exam — *harder* than prior years — averaged **96%** against a historical **65–80%** range
- **AI detectors have been abandoned.** Yale, Vanderbilt, Johns Hopkins and Indiana discourage them; ~a dozen universities disabled Turnitin's AI detection
- Researchers: assessment reform is *"necessary and urgent"*

**The take-home assignment — what every LMS is built around — is broken, and there's no replacement.**

### Gap B — Employers can't verify anything

- **90%+** of employers would rather hire someone with a relevant micro-credential
- But only **46%** are expanding skills-based hiring
- **53%** name *verifying skill claims* as their main obstacle

Employers *want* skills-based hiring and can't do it, because they **can't check if the claim is true**.

### Gap C — People quit immediately

- Free online courses complete at **5–15%**
- **50% of dropouts happen in the first two weeks**
- But past the first **30%** of a course → **75%** chance of finishing
- Why they quit: no time 38%, lost motivation 25%, too difficult 14%, irrelevant 10%
- What helps: early hands-on projects **−22%**, cohort/social **−28%**, adaptive learning **−28%**

### Gap D — Buyers now demand proof of efficacy

The 2026 market reset around *"does this actually work?"* — pre/post assessments, adaptive pathways, real analytics.

### The realisation

> Schools can't trust that a student did their own work.
> Employers can't trust that a certificate means anything.

**Same problem: nobody can trust any claim about what a person knows.**

So the positioning is **not** "personalised learning" (hundreds of those exist) but:

> ### Every skill claim comes with proof that can be checked.

**Pitch line:** *"Learning platforms tell you someone finished a course. We prove they can do the job — and show you the evidence."*

---

## 4. The signature feature: assessment that AI can't fake

Research converged on a four-part answer to the cheating crisis: **process documentation, oral defence, authentic tasks, transparent AI-use policy.** This is almost entirely *unbuilt software*.

**1. Process ledger — grade the journey, not just the answer.**
Record drafts over time, revision history, where they got stuck, retries, time-on-task. Real learning leaves a messy human trail; a pasted AI answer appears fully formed at 2am with no history. *We are not detecting AI — we are recording evidence of real work.* That's why this succeeds where detectors failed.

**2. The AI viva — a live oral defence that scales.** ⭐ *strongest idea in the project*
After submission, the system asks questions **generated from the learner's own submission**, with adaptive follow-ups:
> *"On line 14 you chose a HashMap. Why not a TreeMap?"*
> *"Your essay claims X causes Y. What would disprove that?"*

Can't be outsourced: live, specific to *their* work, questions don't exist until they submit.
**Why this is the gap:** universities know oral exams solve cheating, but a human viva for 300 students is impossible. *Oral defence is the accepted answer and it doesn't scale.* Software makes it scale.

**3. AI use declared, not banned.** Learners state what they used AI for and defend their edits. Banning is unenforceable and poor preparation for real work; assessing *judgement about AI* aligns with UNESCO's human-agency framing.

**4. Verified evidence flows into the passport.** Every bar is backed by an adaptive assessment + a project with a process trail + a passed defence. An employer clicks a skill and **sees the evidence** — closing Gap B.

---

## 5. Other differentiating ideas

| Idea | Why it matters |
|---|---|
| **Explainable recommendations** ⭐ | Click any recommendation → see the reasoning chain: *"prerequisite OOP mastered (0.87) ✓ · diagnostic flagged Collections weakest (0.45) · required by target role · 3 gap-questions failed: HashMap vs TreeMap."* Cheap to build (data already exists, just surfaced), and the best answer to "is your AI a black box?" **Highest impact-to-effort ratio in the project** |
| **Misconception-tagged distractors** | Tag each *wrong option* with the misconception it reveals. Pick option C → system knows you believe "HashMap preserves insertion order" → targets *that belief* instead of reteaching the topic. Diagnosing **why** you're wrong, not just **that** you're wrong |
| **Week-1-and-2 rescue** | Aim intervention where 50% of dropouts actually occur |
| **Skill decay** | Skills fade if unused — Docker slides 67% → 61%, triggering a refresher. Realistic, and nobody demos it |
| **What-if simulator** | Drag "study hours/week" → projected readiness over 6 months |
| **Live confusion heatmap** | Instructor sees, per concept, where the class is struggling *right now* |
| **Employer talent search** | Query `Java > 80% AND Docker > 60%` → ranked verified candidates. Third persona; powerful closing demo beat |
| **Peer matching** | Graph-match a student weak in X with one strong in X |

---

## 6. Two non-negotiable credibility rules

**1. Real psychometrics, with names.** The first thing a sharp reviewer asks is *"how is 76% computed?"* If the answer is "we averaged quiz scores," the premise collapses.

Use **Elo** (simple) or **Item Response Theory / 2PL** (impressive) so questions have *difficulty* and learners have *ability* on the same scale — passing a hard question gains more than an easy one. Add **Bayesian Knowledge Tracing** for mastery over time. Then "91%" means *P(mastery) = 0.91 given this response history*, and you can show the formula. This converts the weakest point into the strongest.

**2. Cold start has an answer.** Adaptive systems need calibrated content. With no learner data the engine is guessing. **Fix:** seed instructor-declared difficulty as a Bayesian prior, let Elo correct it as responses arrive. Stating this in the review reads as maturity.

**Bonus:** the impressive maths — adaptive engine, skill inference, mastery, readiness, at-risk prediction — is **deterministic, free, offline and predictable in a demo**. The LLM is garnish; the psychometrics are the meal.

---

## 7. Scope: a spine plus three showpieces

Five pillars means five half-built pillars. Build the **spine** solidly — auth/roles, skill graph, content, assessment engine, skill inference, career mapping — then go deep on exactly three:

1. **Adaptive engine with explainability** — the intellectual core
2. **Verification + AI viva** — the identity
3. **Live arena + confusion detection → instructor intervention** — the real-time core

Stub the rest as clearly-labelled roadmap. *Three working pillars beat five broken ones*, and deliberate scoping earns more respect than sprawl.

---

## 8. Demo strategy

> **A demo rewards visible causality and audience participation — not architectural elegance.** Nobody can *see* Kafka. They can see thirty phones on a leaderboard.

### The eight-minute run

| Time | Beat |
|---|---|
| 0:00 | **"Everyone take out your phone."** QR → reviewers join a live challenge, leaderboard on the projector |
| 1:30 | Two students side by side take the diagnostic, **answer differently, get different paths** |
| 3:00 | Click **"Why this?"** → show the reasoning chain |
| 4:00 | Wrong answer → system names the **specific misconception**, not the topic |
| 5:00 | Third wrong answer → **instructor dashboard alerts live** on the second screen |
| 6:00 | Project submitted → graded → **skill bar moves 45% → 63%** |
| 7:00 | **Skill passport + readiness** update. Employer view: search skills, student appears |
| 7:45 | One slide: Sprint 6 service map |

Story arc: **diagnose → personalise → explain → intervene → verify → employ.**

### The showstopper

1. A reviewer submits code — **written by AI, deliberately**
2. System accepts it, then asks about *that specific code*
3. Reviewer can't answer the follow-ups
4. Screen: **"Submission accepted. Understanding not verified."**
5. Then a real student defends theirs, and their skill bar moves with evidence attached

Ninety seconds, solving a problem **every person in that room is personally dealing with**.

---

## 9. Architecture

### Sprint 5 — modular monolith

```
React (Vite + Tailwind)
        ↓  REST + JWT  /  WebSocket (STOMP)
Spring Boot
 ┌──────────────────────────────────────┐
 │ identity · course · learning         │
 │ assessment · skill · career          │
 │ verification/viva · analytics        │
 │ notification                         │
 └──────────────────────────────────────┘
        ↓
PostgreSQL  (+ pgvector if embeddings needed)
```

Keep module boundaries strict from day one — no cross-module table joins, communicate via interfaces/events. **This is what makes Sprint 6 an extraction instead of a rewrite.**

### Sprint 6 — microservices

```
                    API Gateway (Spring Cloud Gateway)
                    Discovery (Eureka) · Config Server
                                  │
      ┌───────────┬───────────┬───┴───────┬───────────┐
      ▼           ▼           ▼           ▼           ▼
  Identity    Learning     Course    Assessment    Skill
      │           │           │           │           │
      ▼           ▼           ▼           ▼           ▼
   Career   Verification  Realtime   Analytics  Notification
      └───────────┴───────────┴───────────┴───────────┘
                          Kafka (event bus)
                    database-per-service · Resilience4j
```

Each service has a genuine business reason to exist — not an artificial split.

### Real-time auth note

Stateless JWT can't revoke instantly. For "suspend a user → they're out immediately," add a **Redis denylist** checked per request *and* on socket subscribe. Validate JWT in the **STOMP CONNECT frame** via a `ChannelInterceptor`, and authorise per-topic (a student subscribing to `/topic/course/42` must actually be enrolled in course 42).

---

## 10. Zero-cost stack

| Need | Free option |
|---|---|
| Backend host | **Oracle Cloud Always Free** (~4 ARM cores, 24GB RAM, no expiry — runs the whole Sprint 6 stack) |
| Postgres | Neon or Supabase |
| Redis | Upstash |
| Kafka | Self-hosted Redpanda or Kafka in Docker (Redpanda is lighter on RAM) |
| Frontend | Vercel / Netlify / Cloudflare Pages |
| Email | Brevo or Resend free tier |
| Code sandbox | Docker locally |
| Public URL for phones | **Cloudflare Tunnel** — this is how the QR demo works |
| AI | **Pre-generate content in Claude Code → ship as seed data** (primary). Ollama locally (live tutor). Gemini/Groq free tier (fallback) |

**For the demo, run locally under Docker Compose** — no cold starts, no rate limits, works if venue WiFi dies.

**Cut because they genuinely cost money:** video transcoding pipelines, WebRTC classrooms (TURN servers), managed auth (Auth0/Clerk), managed vector DBs. None of these were differentiators anyway.

### Email/SMTP note
Gmail SMTP needs **2-Step Verification enabled + a 16-char App Password** (the normal password won't work — Google killed that in 2022). Real sites use transactional providers (SES/SendGrid/Mailgun/Postmark/Resend) with SPF/DKIM/DMARC. Always send mail **asynchronously via a queue**, never inline in the request.

---

## 11. Working practices

- **Commit constantly** — losing work to a context reset is the expensive failure here
- **Keep `ARCHITECTURE.md` and `DECISIONS.md` in the repo** — a cold session catches up in one file read, which directly stretches Claude Pro usage
- **Batch generative work** — questions, distractors, skill graphs, seed data in dedicated sessions
- **Don't rebuild what works** — the validated LMS domain shape ports to JPA almost directly; spend saved time on the skill engine

---

## 12. Open items

1. **Install JDK 21 + Maven** — hard blocker, nothing can be built or run until this is done
2. Confirm **SkillSphere** as the final name
3. Decide the three showpieces are locked (recommended: adaptive+explainability, verification/viva, live arena)
4. Push Scholaris to GitHub — repo URL still needed (suggested name: `scholaris` or `scholaris-lms`, *not* `final_lms`)
5. **Next design step:** the **skill graph + inference engine** — everything reads from it, and getting its shape wrong is the expensive mistake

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
