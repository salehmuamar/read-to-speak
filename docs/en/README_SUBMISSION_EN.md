# Read to Speak — Graduation Project Submission & Quick-Start Guide
**Built by:** Saleh Muamar  
**LinkedIn:** [linkedin.com/in/saleh-muamar](https://www.linkedin.com/in/saleh-muamar/)  
**WhatsApp:** `+962 78 041 6659`

---

## Documentation Structure (`docs/`)

### English Version (`docs/en/`)
| File | Description |
|---|---|
| [PRESENTATION_EN.html](./PRESENTATION_EN.html) | Interactive 12-slide presentation deck (Browser + PDF export) |
| [PROJECT_REPORT_EN.md](./PROJECT_REPORT_EN.md) | Full academic & technical report with Mermaid diagrams |
| [SPEAKER_NOTES_EN.md](./SPEAKER_NOTES_EN.md) | 5–7 minute oral defense script & Jury Q&A |
| [README_SUBMISSION_EN.md](./README_SUBMISSION_EN.md) | Quick-start setup & verification guide |

### Arabic Version (`docs/`)
- `PRESENTATION.html`, `PROJECT_REPORT.md`, `SPEAKER_NOTES.md`, `README_SUBMISSION.md`

---

## Running Locally

```powershell
cd "F:\New folder (4)\read-to-speak"
npm install
npm run dev
```
Open: **http://localhost:3000**

### Production Mode
```powershell
npm run build
npm run start
```

### Typecheck & Unit Tests
```powershell
npm run typecheck   # Strict TypeScript check
npm test            # Vitest test suite (14 tests)
```

### Optional Live LLM Setup
The app works out of the box with **Local Coach Mode** (no API key required). To enable Gemini or OpenAI live replies:
1. Copy `.env.example` to `.env.local`.
2. Add `GEMINI_API_KEY` or `OPENAI_API_KEY`.
3. Restart the server.

---

## Presenting & Exporting Slides to PDF
1. Open `docs/en/PRESENTATION_EN.html` in Chrome or Edge.
2. Navigate using `←` / `→` keys or click **Fullscreen**.
3. To export as PDF (1 slide per page), press **`Ctrl + P`**, select **Save as PDF**, and enable **Background graphics**.

---
**Built by Saleh Muamar** · [LinkedIn](https://www.linkedin.com/in/saleh-muamar/) · WhatsApp: `+962 78 041 6659`
