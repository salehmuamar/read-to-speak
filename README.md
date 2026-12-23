# Read to Speak

> **Turn Passive English into Active Speaking (`A2 → C1`)**  
> An interactive, bilingual (**English / Arabic RTL**) full-stack English learning platform combining **Neural HD audio with exact 1-to-1 word sync**, **Listen & Type (Dictation & Dictogloss)**, a **5-Use Word Activation Grid**, **Pronunciation Checking**, an **AI Study Partner**, and **mandatory multi-user PostgreSQL 18 accounts**.

[![Next.js](https://img.shields.io/badge/Next.js-16.5.3-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.1-149ECA?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.3.3-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Vitest](https://img.shields.io/badge/Tests-17%2F17_Passing-6E9F18?logo=vitest)](https://vitest.dev/)

---

## Key Features

- **Unified 45-Minute Methodology (`Input → Output → Review`):** Listen first with the passage hidden, shadow sentence-by-sentence, activate target words 5 times, speak aloud, and consolidate with dedicated Review units.
- **Full CEFR Curriculum (`A2 → C1`):** **6 levels**, **36 original units** (5 core units + 1 Review per level), **18 Grammar in Context lessons**, and a **12-question Placement Test** aligned with Oxford 3000/5000, British Council, and Cambridge references.
- **Neural HD Audio & 1-to-1 Karaoke Sync:** Powered by `msedge-tts` (5 US/UK voices) with optional **ElevenLabs** or offline **Kokoro-82M** support. Uses buffered `WordBoundary` metadata + `60fps` `requestAnimationFrame` binary search, real-time **Speed** (`0.75x / 1x / 1.25x`), **Repeat** (`1x / 2x / 3x / 5x`), **Shadow Mode**, and a draggable seek timeline.
- **Listen & Type (`Dictation` & `Dictogloss`):** Sentence-by-sentence hidden audio dictation with **LCS word-level diff** + **Levenshtein typo tolerance**, instant percentage score, hints, and meaning-reconstruction keyword coverage.
- **5-Use Word Activation Grid:** Track every word across 5 clickable uses (`0/5 → Activated`), add personal example sentences, and persist progress per user in PostgreSQL 18.
- **Pronunciation Check:** Browser SpeechRecognition recording with clarity scoring that flags common Arabic-speaker confusions (`p/b`, `v/f`, `th`).
- **AI Study Partner & Unit Generator:** Supports Gemini / OpenAI with a zero-key **Local Coach Mode** fallback, grammar correction, natural upgrades, auto-crediting of target words, and unlimited custom AI-generated units.
- **Multi-User Accounts:** Sign up / Sign in / Logout (`/account`) secured with `scrypt` password hashing, `timingSafeEqual`, and HTTP-only `SameSite=Lax` SQLite session cookies.
- **Bilingual & Printable:** Instant **EN / العربية (RTL)** toggle plus A4 `@media print` unit worksheets.

---

## System Architecture

![System Architecture (flowchart LR)](./docs/office/diagram_flowchart_lr.png)

## Database Schema (PostgreSQL 18 — 7 Tables, user_id Isolated)

![Database Schema (erDiagram)](./docs/office/diagram_er.png)

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js `16.5.3` (App Router + Turbopack + `cacheComponents: true`) |
| **UI & Styling** | React `19.3.1`, TypeScript (strict), Tailwind CSS `4.3.3`, `lucide-react` |
| **Fonts** | `Inter`, `Newsreader`, `IBM Plex Sans Arabic` |
| **Database** | SQLite via `better-sqlite3` (WAL mode, parameterized SQL) |
| **Audio / TTS** | `msedge-tts` (`audio-24khz-48kbitrate-mono-mp3` + `WordBoundary`), optional ElevenLabs / Kokoro-82M |
| **Validation** | `zod` |
| **Testing** | Vitest `3.2.7` |
| **Deployment** | Multi-stage `Dockerfile` + Railway persistent volume (`/app/data`) |

---

## Getting Started (Local)

### 1. Clone & Install

```bash
git clone https://github.com/salehmuamar/read-to-speak.git
cd read-to-speak
npm install
```

### 2. Environment Variables (Optional)

Copy `.env.example` to `.env.local` if you want to enable external LLM or Pro TTS providers. **The app works out of the box with zero API keys** using free `msedge-tts` and Local Coach Mode.

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | No | Optional Gemini key for AI Study Partner & Unit Generator |
| `OPENAI_API_KEY` | No | Optional OpenAI key (fallback if Gemini is not set) |
| `ELEVENLABS_API_KEY` | No | Optional ElevenLabs cloud studio voice API key |
| `ELEVENLABS_VOICE_ID` | No | ElevenLabs voice ID |
| `KOKORO_TTS_URL` | No | Optional local Kokoro-82M OpenAI-compatible TTS endpoint |
| `KOKORO_VOICE_ID` | No | Kokoro voice ID (default: `af_heart`) |

> **Security note:** Never commit `.env`, `.env.local`, API keys, SQLite database files (`*.db`, `/data/`), or audio caches. All sensitive patterns are excluded in `.gitignore`.

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Verify & Build

```bash
npm run typecheck
npm test
npm run build
npm run start
```

---

## Verified Quality Metrics

| Check | Result |
| :--- | :--- |
| TypeScript (`tsc --noEmit`) | `0` errors |
| Unit Tests (`vitest`) | `17 / 17` passed (`dictation`, `learning-logic`, `pronunciation`, `curriculum`) |
| Production Build (`next build`) | `18 / 18` routes built cleanly |
| Audio Karaoke Sync (`b1-unit-01`) | `142 / 142` exact word match (`~35ms` cached replay) |

---

## Deployment (Railway)

This repository includes a production `Dockerfile` and `railway.json`. For step-by-step instructions (port `3000`, public domain, and persistent Volume at `/app/data`), see [docs/DEPLOY_RAILWAY.md](./docs/DEPLOY_RAILWAY.md).

---

## Documentation

- **Arabic:** [PROJECT_REPORT.md](./docs/PROJECT_REPORT.md) · [SPEAKER_NOTES.md](./docs/SPEAKER_NOTES.md) · [PRESENTATION.html](./docs/PRESENTATION.html) · [README_SUBMISSION.md](./docs/README_SUBMISSION.md)
- **English:** [PROJECT_REPORT_EN.md](./docs/en/PROJECT_REPORT_EN.md) · [SPEAKER_NOTES_EN.md](./docs/en/SPEAKER_NOTES_EN.md) · [PRESENTATION_EN.html](./docs/en/PRESENTATION_EN.html) · [README_SUBMISSION_EN.md](./docs/en/README_SUBMISSION_EN.md)

---

## Author

Built & presented by **Saleh Muamar**  
- LinkedIn: [linkedin.com/in/saleh-muamar](https://www.linkedin.com/in/saleh-muamar/)  
- WhatsApp: [+962 78 041 6659](https://wa.me/962780416659)
