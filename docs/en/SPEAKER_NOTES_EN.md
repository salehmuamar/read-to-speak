# Read to Speak — Oral Defense Script & Jury Q&A
**Presenter:** Saleh Muamar  
**LinkedIn:** https://www.linkedin.com/in/saleh-muamar/  
**Suggested Duration:** 5–7 minutes + 2-minute Live Demo

---

## Slide-by-Slide Speaker Notes

1. **Slide 1 (Cover):**
   > "Good morning/afternoon everyone. My name is **Saleh Muamar**, and my graduation project is **Read to Speak** — a full-stack English learning platform spanning **A2 to C1**, built to turn passive reading and listening knowledge into active speaking."

2. **Slide 2 (The Problem):**
   > "The core problem most learners face isn't a lack of content — it's scattered study and passive recognition. Learners understand words when reading, yet freeze during live conversations because they never practice active output inside the same session."

3. **Slide 3 (The Solution):**
   > "**Read to Speak** unifies all four skills inside a focused **45-minute session**, delivering **36 original units**, **18 Grammar in Context lessons**, and a full bilingual **English / Arabic RTL** interface — with zero paywalls."

4. **Slide 4 (Methodology):**
   > "The platform enforces a clear three-stage loop: **Input first** (hiding the passage while listening and shadowing), **Output second** (activating each word 5 times plus speaking prompts and AI coaching), and **Review** units to reinforce retention."

5. **Slide 5 (CEFR Curriculum):**
   > "Vocabulary and grammar structures are mapped against **Oxford 3000/5000**, **British Council LearnEnglish**, and **Cambridge English Profile**, covering **A2 through C1**."

6. **Slide 6 (Neural HD Audio & Sync):**
   > "A major engineering highlight is audio quality and sync. We integrated **msedge-tts** Neural HD voices with buffered **WordBoundary** timestamp extraction, driven at 60fps with `requestAnimationFrame` and binary search. On the full **B1 Unit 01** passage, we achieved a **142/142 exact word match**, with cached replays returning in **35ms**."

7. **Slide 7 (Listen & Type):**
   > "We built a dedicated **Listen & Type** tab offering both **Dictation** (sentence-by-sentence) and **Dictogloss** (meaning reconstruction), powered by an **LCS Word Diff** and **Levenshtein** typo detector."

8. **Slides 8–9 (Tracking & AI):**
   > "Every word uses a 5-checkbox tracking grid backed by **PostgreSQL 18**, and our **AI Study Partner** corrects grammar, suggests native phrasing, and automatically credits used target words."

9. **Slides 10–12 (Stack, Verification & Closing):**
   > "The app is built with **Next.js 16**, **strict TypeScript**, **Tailwind CSS v4**, **PostgreSQL 18 (`pg (node-postgres)`)**, **Zod**, and **Vitest**. It passes **0 type errors**, **14/14 unit tests**, and a clean **13/13 route production build**. Thank you — let me now walk you through a live demo on `http://localhost:3000`."

---

## Anticipated Jury Questions & Answers

1. **How did you fix audio-to-word highlight drift?**
   - Instead of approximating via `currentTime / duration`, we buffer complete JSON frames from `msedge-tts`'s `WordBoundary` stream, map them 1-to-1 to whole passage tokens, and update highlights via `requestAnimationFrame` using binary search (`O(log n)`).
2. **Does the app work without paid AI API keys?**
   - Yes. It uses local PostgreSQL 18 storage, includes a built-in **Local Coach Mode** for grammar feedback and word auto-crediting, caches synthesized MP3 + timing JSON locally, and automatically falls back to browser Web Speech API if offline.
3. **How do you ensure security and input validation?**
   - All PostgreSQL 18 queries use prepared parameterized statements to prevent SQL injection, every API route validates payloads via **Zod**, and LLM API keys remain strictly server-side in environment variables.
4. **How was quality verified?**
   - Via strict `tsc --noEmit`, 14 automated **Vitest** unit tests (covering activation logic, inflection matching, LCS diffing, and curriculum integrity), clean `next build`, and live HTTP verification across the server routes.
