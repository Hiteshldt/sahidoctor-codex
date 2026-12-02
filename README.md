# SahiDoctor

A Codex rebuild of SahiDoctor (original: https://github.com/Hiteshldt/sahidoctor), my own project.

SahiDoctor is a care-navigation demo for typed or spoken sample phrases in English, Hindi, Hinglish, Tamil, and Bengali. It shows which local rules matched and lets you try booking, cancelling, and processing a synthetic appointment.

[Open the live demo](https://sahidoctor-codex.vercel.app)

## Run without keys

With Docker and Compose installed, run this from the repository root.

```sh
docker compose up
```

Open the demo at [http://localhost:3000](http://localhost:3000). Docker builds the image on the first run. Use `docker compose down` to stop the workspace.

For local development, use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

## Try the demo

1. On **Find care**, choose a language and use **Try sample text**, or use browser speech recognition in a supported browser. Press **Find a care category** to see the matching phrase and specialty.
2. Open **View demo appointments**, choose a clinic and date, and reserve an available time. Times use India Standard Time.
3. In **Partner portal**, check in and complete the visit. Switch to **History** to see each change for completed or cancelled appointments. You can also cancel a fresh booking from **Appointments** to free the slot.
4. To try the emergency path safely, use the sample text `I cannot breathe`. The local emergency card takes precedence over other matches. Do not click the call link as part of a demo.

![Patient routing with a matched Hindi phrase](docs/screenshots/patient-routing.jpg)

![Partner portal with a completed demo visit](docs/screenshots/partner-history.jpg)

## Design and limits

- The deterministic routing and emergency checks run on device after the page has loaded. The shell and initial page load need a connection. Microphone access depends on browser support and permissions. Browser recognition may use a network service.
- The emergency match list is illustrative and limited. It cannot diagnose conditions or determine whether a person is safe. The app links to India's emergency number as documented by the [Ministry of Home Affairs](https://www.mha.gov.in/emergency-response-support-system-erss). English emergency phrase categories were checked against [London Ambulance Service](https://www.londonambulance.nhs.uk/our-services/emergency-care/calling-999/). Translated demo phrases are test fixtures without clinical validation.
- All clinics and appointments are synthetic. The patient and partner screens share this browser's storage. The partner role is a demonstration without clinical authentication, cross-device synchronization, or a connection to real appointments.
- The public demo runs without a provider. For local experiments, copy `.env.example` to `.env.local` and set `OPENAI_API_KEY` and a compatible `OPENAI_MODEL`. An available provider can receive ambiguous text only after explicit consent. Supply sample text only. The server returns only an allowed specialty or the local result. Add authentication and rate limits before enabling a paid provider on any public instance.

## Check the project

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

See [PLAN.md](PLAN.md) for acceptance criteria, [AGENTS.md](AGENTS.md) for repository conventions, and [EVIDENCE.md](EVIDENCE.md) for the eight Codex lifecycle stages.
