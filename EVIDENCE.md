# Codex Evidence Pack

## 1. Understand · 2026-12-02

**What I did.** Inspected the original SahiDoctor repository at revision `9ad486a` using read-only commands. Traced the voice and typed-input paths, deterministic emergency check, offline routing, optional provider boundaries, doctor directory, bookings, and partner scopes. Reviewed the original test inventory and the doctor fixture's schema. Created a separate challenge repository and wrote [AGENTS.md](AGENTS.md) with the verified reference map, intended command interface, conventions, and privacy and safety rules. No source or fixtures were copied. The original directory's mock label is documented, and directory reuse is pending a provenance review.

**Codex and model.** Used the Codex desktop chat with local shell and Git tools. This turn used `gpt-6.2-sol` at **medium** reasoning effort, as recorded in the session metadata. The inherited setting was suitable for tracing several existing modules and checking their boundaries against the source.

**Commands.** Used `git --no-optional-locks status --short --branch`, `git log`, `rg --files`, `rg -n`, and `sed -n` for inspection. Used Node to summarize the doctor JSON schema without printing records. In the new directory used `git init -b main`, `git check-ignore`, `git diff --cached --check`, and `git commit`.

**Results.** Confirmed `.env`, `.env.local`, and `.env.production` are ignored and `.env.example` remains available for a placeholder. The original Git working tree was clean after inspection. Application tests and builds were not run during this documentation-only stage.

**Commit and PR.** Local architecture commit `94c66631f1ea7079a47beb2af392912780236758` contains [AGENTS.md](AGENTS.md) and [.gitignore](.gitignore). [View the architecture commit](https://github.com/Hiteshldt/sahidoctor-codex/commit/94c66631f1ea7079a47beb2af392912780236758).

**Next stage.** Plan. Write `PLAN.md` with two improvements and acceptance criteria, then wait for approval before Build.

## 2. Plan · 2026-12-02

**What I did.** Wrote [PLAN.md](PLAN.md) with the rebuild order, acceptance criteria, and two improvements. The user gave approval to proceed through implementation and publishing in this Codex chat.

**Codex and model.** Codex desktop with `gpt-6.2-sol` at **high** effort, as recorded for the implementation turn, to map the existing architecture to concrete boundaries and test cases without inventing requirements.

**Commands and results.** Ran `git diff --cached --check` for the plan. Application checks start in Build. Verified access to the intended GitHub account with `gh auth status`.

**Commit and PR.** Plan baseline lives in [commit `9f1b957`](https://github.com/Hiteshldt/sahidoctor-codex/commit/9f1b957). Feature PRs start with Build.

## 3. Build · 2026-12-02

**What I did.** Implemented a fresh Next.js/Tailwind project in feature PRs. The patient UI accepts text or browser speech for five language options, displays matching rules, and treats consented provider output as a restricted optional classification. The second feature added synthetic clinics, India-time slots, cancellation, partner check-in/completion, and visible booking history. No reference assets, secrets, or patient data were copied.

**Codex and model.** Codex desktop, `gpt-6.2-sol` at **high** effort, for scaffold and incremental implementation with a GitHub CLI PR per feature.

**Commands and results.** `npm install`, `npm run lint`, `npm run typecheck`, `npm run build`, and `gh pr create`. The feature branches built successfully. The PostCSS scaffold lint warning was fixed.

**Links.** [Foundation PR #1](https://github.com/Hiteshldt/sahidoctor-codex/pull/1) · [Routing PR #2](https://github.com/Hiteshldt/sahidoctor-codex/pull/2) · [Appointments PR #3](https://github.com/Hiteshldt/sahidoctor-codex/pull/3)

## 4. Test · 2026-12-02

**What I did.** Added Vitest coverage for five language paths, emergency precedence, false phrase boundaries, ambiguous input, provider consent and failure, Indian dates near UTC midnight, duplicate slots, cancellations, and allowed appointment transitions.

**Codex and model.** Codex desktop, `gpt-6.2-sol` at **high** effort, for deterministic regressions and edge-case selection. The optional provider is mocked in tests, so no API credentials or internet access are needed to execute them.

**Commands and results.** `npm test` passed all 19 cases. `npm run lint`, `npm run typecheck`, and `npm run build` passed.

**Links.** [Domain regression PR #4](https://github.com/Hiteshldt/sahidoctor-codex/pull/4)

## 5. Review · 2026-12-02

**What I did.** Posted `@codex review` on each implementation PR. GitHub did not return a review during this stage, so I ran a separate Codex CLI review on a detached read-only worktree. It reported two priority-1 emergency display issues and one priority-2 cross-tab booking conflict. The fixes keep a positive check visible through language changes, check the full voice transcript on submission, and serialize competing reservations in IndexedDB transactions. Added regressions for long input and competing reservations. I also checked that leaving the page aborts active browser recognition.

**Codex and model.** The separate CLI review used `gpt-6.1-terra` at **high** effort to examine the application and tests across UI, provider, and storage boundaries. The desktop build turn used `gpt-6.2-sol` at **high** effort for the targeted corrections.

**Commands and results.** `gh pr comment --body "@codex review"`, `codex exec --ignore-user-config --sandbox read-only --ephemeral -c 'model_reasoning_effort="high"' review --base 9f1b957`, `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build`. All 21 tests and the three checks passed.

**Links.** [Review fixes PR #5](https://github.com/Hiteshldt/sahidoctor-codex/pull/5)

## 6. Document · 2026-12-02

**What I did.** Wrote README setup and demo walkthrough with the original-project credit, optional environment examples, safety boundaries, and two production-browser screenshots. Added a standalone Docker image and Compose service with a loopback port and no provider keys.

**Codex and model.** Codex desktop, `gpt-6.2-sol` at **high** effort, and Codex browser tools for the visual evidence and interaction checks.

**Commands and results.** `docker compose config -q` and `docker compose up -d` passed. Verified all three HTML pages, missing consent, deterministic emergency routing, unconfigured-provider fallback, and an oversized request against the container. In the production browser, verified Hindi matching, emergency persistence through a language change, and booking through partner check-in and completion. Physical microphone and configured-provider calls were not exercised.

**Links.** [README](README.md) · [Patient screenshot](docs/screenshots/patient-routing.jpg) · [Partner screenshot](docs/screenshots/partner-history.jpg) · [Documentation PR #6](https://github.com/Hiteshldt/sahidoctor-codex/pull/6)

## 7. Ship · 2026-12-02

**What I did.** Pushed the independent repository publicly under Hiteshldt, linked a new Vercel project, promoted the production build, and cut the key-free source release. The reference checkout remained clean at `9ad486a`.

**Codex and model.** Codex desktop, `gpt-6.2-sol` at **high** effort, using the GitHub and Vercel CLIs and an unauthenticated HTTP smoke test.

**Commands and results.** `gh repo create --public`, `git push`, `vercel link`, `vercel deploy --prod --yes`, `vercel inspect`, and `gh release create v0.1.0`. Vercel reported Ready. The public homepage, appointment page, partner portal, and deterministic emergency endpoint passed HTTP checks without authentication.

**Links.** [Public repository](https://github.com/Hiteshldt/sahidoctor-codex) · [Production URL](https://sahidoctor-codex.vercel.app) · [Runnable source release](https://github.com/Hiteshldt/sahidoctor-codex/releases/tag/v0.1.0)

## 8. Automate · 2026-12-02

**What I did.** Added a least-privilege [GitHub Actions workflow](.github/workflows/checks.yml) that installs from the lockfile and runs lint, typecheck, Vitest, and the production build. It runs for PRs, pushes to main, manual runs, and Mondays at 06:17 UTC (11:47 IST). No credentials are configured.

**Codex and model.** Codex desktop, `gpt-6.2-sol` at **high** effort, for a small reproducible workflow and GitHub Actions verification.

**Commands and results.** `gh api` verified the pinned action revisions, and `gh run watch 46873639612 --exit-status` confirmed the PR run passed. The first weekly trigger has not elapsed yet.

**Links.** [Automation PR #7](https://github.com/Hiteshldt/sahidoctor-codex/pull/7) · [Passing PR run](https://github.com/Hiteshldt/sahidoctor-codex/actions/runs/46873639612)

## Submission polish · 2026-12-02

**What changed.** Refined the responsive care, appointments, and partner screens. Active appointments now follow slot order, with a separate history for completed and cancelled visits. Typing or changing the input language detaches stale speech handlers. A second read-only review found an edge case when a user submitted during dictation; the app now waits for the transcript before accepting analysis. The regression test simulates delayed speech containing an emergency phrase.

**Codex and model.** Used the desktop Codex turn with `gpt-6.2-sol` at high effort to combine browser QA, code fixes, and publishing. Used `gpt-6.1-terra` at high effort for a separate read-only review of the polish diff.

**Commands and results.** `npm test` passed all 24 cases. Lint, typecheck, production build, and dependency audit passed. Checked Hindi and Tamil routing, emergency precedence, booking order, cancellation, and partner history in the desktop and mobile browser. Microphone events and configured-provider responses were simulated in tests. The rebuilt key-free image served all three routes.

**Links.** [Polish PR #9](https://github.com/Hiteshldt/sahidoctor-codex/pull/9) · [Production](https://sahidoctor-codex.vercel.app) · [Updated screenshots](docs/screenshots)
