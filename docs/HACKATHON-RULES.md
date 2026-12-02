# Hackathon Rules & Submission Checklist

> **Scaler × Wispr Flow "Build for Bharat" · Round 2**

---

## Hard Rules (from Round 2 Build Requirements)

| # | Requirement | Status |
|---|-------------|--------|
| 1 | **Public GitHub repo** — judges clone & run it | ☐ |
| 2 | **`docker-compose.yml`** — `docker compose up` starts the app | ☐ |
| 3 | **Port exposed** (e.g., `3000:3000`) — shows the app, not a default page | ☐ |
| 4 | **Starts WITHOUT any secret keys** — no OpenAI/Google key required. If a feature needs one, show a "key not set" message | ☐ |
| 5 | **`.env.example`** with placeholder values — app starts without `.env` | ☐ |
| 6 | **300+ lines of own code** — not just a template with small changes | ☐ |
| 7 | **YouTube demo** — public/unlisted, ≤3 min, showing product working | ☐ |
| 8 | **Pitch deck PDF** — text-heavy (they read words, not pictures). Covers: problem/solution, users, dependencies, launch plan | ☐ |
| 9 | **Live link** (optional) — small bonus if it works | ☐ |
| 10 | **One-shot submission** — can submit only once | ☐ |

> ⚠️ **CRITICAL: If `docker compose up` fails, the build cannot move ahead.** This is the single highest-risk failure mode. Test a fresh `git clone → docker compose up` before submitting.

---

## Submission Form Fields

| Field | Value |
|-------|-------|
| Build type | Extension of Round 1 idea |
| Project name | SahiDoctor |
| Theme | Healthcare access |
| State | Arunachal Pradesh (or current state) |
| GitHub URL | `https://github.com/<username>/sahidoctor` |
| YouTube URL | `https://youtu.be/...` |
| Pitch deck | PDF, ≤10 MB |
| Live link | `https://sahidoctor.vercel.app` (optional) |

---

## Pre-Submit Checklist

- [ ] GitHub project is public
- [ ] App starts without any secret keys
- [ ] YouTube demo is public or unlisted
- [ ] Pitch deck is a PDF
- [ ] Read and followed build requirements
- [ ] Fresh `git clone` + `docker compose up` tested by yourself (or a friend)
- [ ] Keep everything public and working until 2 Dec (review period)

---

## What They Submit (Official Wording)

### 1 · Code on GitHub
- Keep public so judges can open it
- Add `docker-compose.yml` — start with one command
- Open port in `docker-compose.yml` (e.g., `ports: - 3000:3000`)
- **Must start without any secret keys** — if a feature needs a key, show "key not set" message
- Add `.env.example` with placeholder values; app must start without `.env`
- Write own code (~300+ lines); a template with small changes won't pass

### 2 · Demo Video on YouTube
- Public or unlisted, **3 minutes or less**
- Show product working

### 3 · Pitch Deck (PDF)
- **"We read the words, not the pictures"** — write key points as text
- Cover:
  - Problem and solution: who has the problem and how the product solves it
  - Who it's for: users and how many there could be
  - What it depends on: voice tools, AI models, other services, and what happens if they get costly or stop working
  - Launch plan: how to reach first users and grow

### 4 · Live Link (Optional)
- Small bonus if it works
- Not having one never counts against you
- Self-hosted

---

## Key FAQ Answers

| Question | Answer |
|----------|--------|
| Must Round 2 idea match Round 1? | No — can extend or start new |
| Is Round 1 required for Round 2? | Yes — must complete Round 1 first |
| Can I fix and resubmit if Docker fails? | Submission is once only |
| Must working API keys be provided? | No — listing env vars in README enough |
| Must video show live voice interaction? | Yes — show product working |
| How long must repo stay public? | Until at least 2 Dec (review period) |

---

## Timeline

| Event | Date |
|-------|------|
| R1 activities close | 29 Nov |
| Round 2 starts | 27 Nov |
| **Submit your build** | **30 Nov, 11:59 PM** |
| R2 results · Finale shortlist | 2 Dec |
| Finale on campus | 13 Dec |
