# Docker & Deployment

---

## Project Structure

```
sahidoctor/
├── .env.example                    # Placeholder env vars
├── .gitignore
├── docker-compose.yml
├── Dockerfile
├── next.config.ts
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── README.md
│
├── public/
│   └── favicon.ico
│
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout (mobile viewport meta)
│   │   ├── page.tsx                # Home screen
│   │   └── api/
│   │       └── analyze/
│   │           └── route.ts        # POST /api/analyze
│   │
│   ├── components/
│   │   ├── HomeScreen.tsx
│   │   ├── ListeningScreen.tsx
│   │   ├── EmergencyScreen.tsx
│   │   ├── ConfirmationScreen.tsx
│   │   ├── ResultScreen.tsx
│   │   ├── OPDBrief.tsx
│   │   ├── BodyAreaGrid.tsx
│   │   ├── DemoPanel.tsx
│   │   ├── LanguageSelector.tsx
│   │   ├── MicButton.tsx
│   │   └── ReplayButton.tsx
│   │
│   ├── hooks/
│   │   ├── useSpeechRecognition.ts
│   │   ├── useSpeechSynthesis.ts
│   │   └── useAnalyze.ts
│   │
│   ├── lib/
│   │   ├── analyzeSymptoms.ts      # LLM + Fallback engine
│   │   ├── fallbackEngine.ts       # Rule-based symptom matcher
│   │   ├── redFlagDetector.ts      # Client-side emergency check
│   │   ├── clinicMatcher.ts        # Filter clinics by specialty
│   │   └── glossary.ts             # Hindi medical term mappings
│   │
│   ├── data/
│   │   ├── clinics.json            # 12 mock clinics
│   │   ├── glossary.json           # Medical glossary
│   │   ├── emergencyKeywords.json  # Red-flag terms
│   │   ├── specialtyMap.json       # Body area → specialist
│   │   └── demoTranscripts.json    # 4 demo samples
│   │
│   └── types/
│       └── index.ts                # Zod schemas + TypeScript types
│
└── __tests__/
    ├── redFlagDetector.test.ts
    ├── fallbackEngine.test.ts
    ├── glossary.test.ts
    ├── schemas.test.ts
    └── clinicMatcher.test.ts
```

---

## Dockerfile

```dockerfile
# Multi-stage build for Next.js (server mode)
FROM node:20-alpine AS builder
WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm ci

# Copy source & build
COPY . .
RUN npm run build

# Production image
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Copy built artifacts
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

EXPOSE 3000

CMD ["node", "server.js"]
```

---

## docker-compose.yml

```yaml
version: '3.8'

services:
  sahidoctor:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: sahidoctor
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      # App starts WITHOUT these keys — they are optional
      # - OPENAI_API_KEY=
      # - GEMINI_API_KEY=
    restart: unless-stopped
```

---

## next.config.ts

```typescript
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',  // Produces standalone server for Docker
  images: {
    unoptimized: true,    // No external image optimization needed
  },
};

export default nextConfig;
```

> ⚠️ **Must use `output: 'standalone'`**, NOT `output: 'export'` (static export doesn't support API routes, which we need for server-side LLM calls).

---

## .env.example

```bash
# SahiDoctor Environment Variables
# App works WITHOUT any of these keys set.
# If provided, enables LLM-powered analysis (smarter routing).

# Option A: OpenAI
OPENAI_API_KEY=sk-your-openai-key-here

# Option B: Google Gemini
GEMINI_API_KEY=your-gemini-api-key-here

# If neither is set, app runs in "offline mode" using
# the built-in rule-based symptom routing engine.
```

---

## README.md (for GitHub repo)

```markdown
# SahiDoctor 🏥
> Voice-first medical specialist router for India

## Quick Start (Docker)
```bash
docker compose up --build
```
Open http://localhost:3000

## Without Docker
```bash
npm install && npm run dev
```
Open http://localhost:3000

## API Keys (Optional)
Copy `.env.example` to `.env` and add your key for smarter analysis.
App works fully without any keys.

## Demo
4 clickable demo transcripts on the home screen.
Or speak into the mic in Hindi/Hinglish/English.

## Tech Stack
Next.js 15 · TypeScript · Tailwind CSS · Web Speech API · Zod

## License
MIT
```

---

## Vercel Deployment (Live Link Bonus)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy (set OPENAI_API_KEY or GEMINI_API_KEY in Vercel env vars)
vercel --prod
```

> Vercel natively runs Next.js with API routes — no Docker needed for the live link. Set the API key in Vercel's environment variables dashboard for the deployed version.

---

## Critical Docker Testing Checklist

```bash
# 1. Clean build test (simulates judge's machine)
git clone https://github.com/<username>/sahidoctor.git /tmp/sahidoctor-test
cd /tmp/sahidoctor-test
docker compose up --build

# 2. Verify: 
#    - localhost:3000 shows SahiDoctor home screen (NOT default Next.js page)
#    - No crash or error in Docker logs
#    - No "API key required" blocking error
#    - "Offline mode" banner visible
#    - Demo transcripts clickable and produce results

# 3. Clean up
docker compose down
rm -rf /tmp/sahidoctor-test
```
