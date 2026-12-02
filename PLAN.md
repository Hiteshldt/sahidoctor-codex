# Build plan

Use the original SahiDoctor as a read-only reference. Build a new public demo with original code, synthetic doctor profiles, and no integration with real appointments.

| Order | Deliverable | Acceptance criteria |
| --- | --- | --- |
| 1 | Next.js App Router, TypeScript, Tailwind, and Vitest | Install from a lockfile. Lint, typecheck, test, and build run from npm scripts. |
| 2 | Voice and typed input, deterministic multilingual routing, optional LLM | Hindi, Hinglish, English, Tamil, and Bengali demo inputs route without keys. Typed routing works without a connection after the app has loaded. A detected emergency goes directly to the emergency card and never calls the LLM. Optional classification requires explicit consent and returns a constrained specialty. |
| 3 | Synthetic doctor directory, slot booking, and partner portal | Book and cancel demo appointments. A slot can only have one active booking per browser. Partner marks a visit checked in and completed. Both views reflect changes in the same browser profile. |
| 4 | Tests, review, and documentation | Exercise routing, emergency precedence, malformed provider responses, duplicate bookings, and status transitions. Request Codex review on feature PRs. Record findings and rerun checks. Include screenshots and key-free setup. |
| 5 | Public release and automation | Publish the GitHub repository, issue a runnable release, deploy on Vercel, and configure PR and weekly CI. Verify the public URLs and run the CI workflow at least once. |

## Improvements over the reference

1. **Traceable routing and explicit provider consent.** Show the phrase matches and the routing source beside the result. Ambiguous input stays undecided unless the user explicitly chooses optional classification. Verify that the emergency and known-rule paths never call the provider and that an invalid model response cannot become a result.
2. **Auditable demo booking lifecycle.** Use the same pure transition rules for patient cancellation and partner actions. Show the sequence of appointment events in the portal. Verify that duplicate requests cannot consume a second slot, illegal transitions leave records unchanged, and cancelling releases the slot.

The demo does not collect real patient details. Its emergency phrase list is illustrative and has limited coverage. Live provider support is optional and the shipped demo remains key-free.
