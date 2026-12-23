# Read to Speak — Smart English Learning Platform (A2 → C1)
## Graduation Project Report

**Prepared by:** Saleh Muamar  
**LinkedIn:** [linkedin.com/in/saleh-muamar](https://www.linkedin.com/in/saleh-muamar/)  
**WhatsApp:** `+962 78 041 6659`  
**Year:** 2026  
**Domain:** EdTech & Full-Stack Web Engineering  
**Project Path:** `F:\New folder (4)\read-to-speak`

---

## 1. Abstract

**Read to Speak** is a bilingual (**English / Arabic RTL**) full-stack web learning platform designed to bridge the most common gap among English learners: **understanding English passively without being able to speak it actively**.

The system organizes every study session around a focused **45-minute Input → Output → Review loop** spanning six CEFR proficiency tiers (**A2 → C1**):
1. **Input Phase:** Studio-quality **Neural HD audio** with millisecond-exact word synchronization, interactive seek timeline, real-time speed/repeat controls, **Shadow Mode**, and a **hidden-by-default reading passage** to train pronunciation before sight-reading.
2. **Listen & Type Phase:** Sentence-by-sentence **Dictation** and meaning-based **Dictogloss**, powered by an `LCS Word Diff` + `Levenshtein Distance` scoring engine.
3. **Output Phase:** A persistent **5-Use Word Tracking Grid** (`0/5 → Activated`), 4 personal speaking prompts with browser voice recording (`SpeechRecognition`), and an **AI Study Partner** that corrects grammar, upgrades phrasing, and automatically credits target vocabulary in PostgreSQL 18.

---

## 2. Problem Statement & Objectives

### Problem
- Many learners spend years consuming scattered videos and memorizing isolated word lists, remaining trapped in **passive recognition**.
- Existing tools often separate listening, reading, grammar, and speaking, or lock core features behind paywalls.
- Default browser TTS voices sound robotic and lack accurate word-level synchronization, weakening shadowing practice.

### Objectives
1. Deliver a structured **A2 → C1** curriculum with **36 original units** and **18 Grammar in Context lessons**.
2. Provide free, cached **Neural HD TTS** (`msedge-tts`) with **1-to-1 `WordBoundary` karaoke synchronization**.
3. Enforce active vocabulary conversion through a persistent **5-use tracking grid** integrated with an **AI Study Partner**.
4. Support **Dictation & Dictogloss** with visual word-diff scoring and typo detection.
5. Include a **Placement Test**, **Interactive Method Tour**, **Printable A4 Worksheets**, and an **AI Unit Generator**.

---

## 3. System Architecture & Tech Stack

| Layer | Technology | Rationale |
|---|---|---|
| **Framework & Language** | Next.js `16.5.3` (App Router + Turbopack) + React `19.3.1` + TypeScript (strict) | Unified frontend and secure server API routes keeping secrets server-side. |
| **Styling & Fonts** | Tailwind CSS `4.3.3` + `Newsreader` + `Inter` + `IBM Plex Sans Arabic` | Editorial responsive design with native `RTL/LTR` and `@media print` A4 sheets. |
| **Database** | PostgreSQL 18 (`pg (node-postgres)`, JSONB & user_id FK) | Fast, zero-config local persistence for progress, tracking, chats, and custom units. |
| **Neural Audio & Sync** | `msedge-tts` (`audio-24khz-48kbitrate-mono-mp3` + `WordBoundary`) | Natural US/UK voices with cached MP3 + exact word timing metadata. |
| **Speech Input** | Web Speech API (`SpeechRecognition`) | Direct in-browser voice transcription for speaking prompts and AI chat. |
| **Validation** | `zod` | Strict runtime schema validation on all API endpoints. |
| **Testing** | Vitest `3.2.7` | Fast unit tests for core logic, dictation diffing, and curriculum integrity. |

```mermaid
flowchart LR
    U["Learner (EN / Arabic RTL)"] --> UI["Next.js App Router UI"]
    UI --> L["6 Levels (A2 -> C1) · 36 Units"]
    UI --> P["Placement Test · Method Tour · Grammar"]
    L --> TTS["/api/tts (msedge-tts + WordBoundary Cache)"]
    L --> LT["Listen & Type (LCS Diff + Levenshtein)"]
    L --> AI["/api/ai-partner (Grammar Fix + Auto-Credit)"]
    L --> GEN["/api/generate-unit (Custom AI Units)"]
    AI --> DB[("PostgreSQL 18 (user_id FK)")]
    L --> PRG["/api/units/[unitId]/progress"]
    PRG --> DB
    GEN --> DB
```

---

## 4. Database Schema (PostgreSQL 18)

```mermaid
erDiagram
    user_profile {
        INTEGER id PK
        TEXT current_level
        TEXT locale
        INTEGER streak_days
        INTEGER total_sessions
        TEXT updated_at
    }
    unit_progress {
        TEXT unit_id PK
        INTEGER listen_count
        INTEGER shadow_count
        INTEGER reading_completed
        INTEGER audio_completed
        INTEGER session_seconds
        TEXT updated_at
    }
    word_tracking {
        TEXT unit_id PK
        TEXT word_id PK
        INTEGER uses_count
        INTEGER activated
        TEXT example_used
        TEXT updated_at
    }
    ai_messages {
        INTEGER id PK
        TEXT unit_id
        TEXT role
        TEXT content
        TEXT grammar_correction
        TEXT natural_upgrade
        TEXT detected_words_json
        TEXT created_at
    }
    custom_units {
        TEXT id PK
        TEXT level
        TEXT data_json
        TEXT created_at
    }
```

- All SQL queries use **prepared parameterized statements** to prevent SQL injection.
- **`WAL` mode** improves concurrency and local durability.

---

## 5. CEFR-Aligned Curriculum

Built referencing **Oxford 3000/5000**, **British Council LearnEnglish**, and **Cambridge English Profile (EGP)**:

| Level | Built-in Units | Words / Unit | Sample Linked Grammar |
|---|---:|---:|---|
| **A2 Foundation** | 5 Units + 1 Review | 20 words | `going to / will`, `Past Simple vs Continuous`, `Comparatives` |
| **B1 Core** | 5 Units + 1 Review | 15 words | `but / however`, `in order to / so that`, `Rhetorical Questions` |
| **B1+ Bridge** | 5 Units + 1 Review | 15 words | `Modals of Deduction`, `Relative Clauses`, `Conditionals` |
| **B2 Advanced** | 5 Units + 1 Review | 15 words | `although vs despite`, `Third Conditional`, `used to / be used to` |
| **B2+ Near-Advanced** | 5 Units + 1 Review | 15 words | `Participle Clauses`, `Past Modals` |
| **C1 Mastery** | 5 Units + 1 Review | 15 words | `Inversion`, `Cleft Sentences`, `Critical Distinctions` |

**Total:** **36 original units** + **18 Grammar in Context lessons** + unlimited custom units via `/generator`.

---

## 6. Key Engineering Highlights

1. **Exact Word-Boundary Karaoke Sync (`v3`):**
   - Buffers streamed JSON frames completely from `msedge-tts`'s `metadataStream`.
   - Maps `WordBoundary` timestamps 1-to-1 onto whole passage tokens without substring drift.
   - Updates active highlight via `requestAnimationFrame` (60fps) + binary search.
   - Verified on full `b1-unit-01` passage: **`142 / 142`** exact word matches.
2. **Interactive Audio Player & Instant Disk Cache:**
   - Circular play button, draggable seek timeline bar (`00:00 / 00:57`), real-time **Speed (`0.75x / 1x / 1.25x`)** with `preservesPitch = true`, and dynamic mid-playback **Repeat (`1x / 2x / 3x / 5x`)**.
   - Local cache (`data/tts-cache/`) speeds up replays from `2086ms` → **`35ms`**.
3. **Listen & Type (`Dictation` & `Dictogloss`):**
   - Pure TypeScript LCS word diff with gap-aware Levenshtein typo detection (edit distance `<= 2`).
   - Instant visual diff (`correct`, `typo`, `missing`, `extra`), hint generator, accuracy score (%), and target-word coverage (%).
4. **AI Study Partner:**
   - Supports `GEMINI_API_KEY` and `OPENAI_API_KEY` plus a zero-key **Local Coach Mode**.
   - Auto-credits detected target words directly into `word_tracking` in PostgreSQL 18.

---

## 7. Verification Results

| Check | Command / Target | Result |
|---|---|---|
| **Typecheck** | `npm run typecheck` (`tsc --noEmit`) | **PASS** (0 errors) |
| **Unit Tests** | `npm test` (`vitest run`) | **PASS** (`14 / 14` tests across 3 suites) |
| **Production Build** | `npm run build` (`next build`) | **PASS** (`13 / 13` routes) |
| **Word Sync Test** | `POST /api/tts` (`includeTimings: true`) on `b1-unit-01` | **PASS** (`142 / 142` exact matches) |
| **Live Route Checks** | HTTP GET across core pages & all 36 units | **PASS** (`HTTP 200`) |
| **Cache Replay Speed** | Cold vs warm `/api/tts` | `2086ms` → **`35ms`** |

---

## 8. Future Work

1. Optional offline local neural TTS (`Kokoro-82M`) or commercial `ElevenLabs` integration.
2. Phoneme-level pronunciation scoring and progress analytics charts.
3. Multi-user authentication and cloud deployment.
4. Installable mobile **PWA** with offline study mode.

---

**Built by Saleh Muamar** · [LinkedIn](https://www.linkedin.com/in/saleh-muamar/) · WhatsApp: `+962 78 041 6659`
