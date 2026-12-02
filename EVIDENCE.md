# Codex Evidence Pack

## 1. Understand · 2026-12-02

**What I did.** Inspected the original SahiDoctor repository at revision `9ad486a` using read-only commands. Traced the voice and typed-input paths, deterministic emergency check, offline routing, optional provider boundaries, doctor directory, bookings, and partner scopes. Reviewed the original test inventory and the doctor fixture's schema. Created a separate challenge repository and wrote [AGENTS.md](AGENTS.md) with the verified reference map, intended command interface, conventions, and privacy and safety rules. No source or fixtures were copied. The original directory's mock label is documented, and directory reuse is pending a provenance review.

**Codex and model.** Used the Codex desktop chat with local shell and Git tools. This turn used `gpt-6.2-sol` at **medium** reasoning effort, as recorded in the session metadata. The inherited setting was suitable for tracing several existing modules and checking their boundaries against the source.

**Commands.** Used `git --no-optional-locks status --short --branch`, `git log`, `rg --files`, `rg -n`, and `sed -n` for inspection. Used Node to summarize the doctor JSON schema without printing records. In the new directory used `git init -b main`, `git check-ignore`, `git diff --cached --check`, and `git commit`.

**Results.** Confirmed `.env`, `.env.local`, and `.env.production` are ignored and `.env.example` remains available for a placeholder. The original Git working tree was clean after inspection. Application tests and builds were not run during this documentation-only stage.

**Commit and PR.** Local architecture commit `94c66631f1ea7079a47beb2af392912780236758` contains [AGENTS.md](AGENTS.md) and [.gitignore](.gitignore). The new repository has no GitHub remote yet. Add the public commit link when the remote is available.

**Next stage.** Plan. Write `PLAN.md` with two improvements and acceptance criteria, then wait for approval before Build.
