# Resume Relevance Analyzer

AI-assisted resume relevance analyzer for students targeting internships and placements.
Compares a resume PDF + GitHub profile against a job description and produces a match score,
ranked projects, missing-but-real skills, AI-written explanations, ATS notes, and a
reordered resume preview — all traceable to real evidence. No invented experience, ever.

## Core principle

The AI layer (Gemini) is only ever asked to *write prose* about facts the deterministic
engine already extracted. It is never asked to produce a skill name, project name, score,
or any claim about the candidate's history. The tool works fully without the AI key — it
falls back to rule-based explanations automatically.

---

## Project structure

```
resume-relevance-analyzer/
├── api/
│   └── analyze.js          Vercel serverless function — Gemini API call
├── src/
│   ├── App.jsx             State machine: upload → analyzing → results → optimized
│   ├── config.js           Developer name + email (edit before deploying)
│   ├── components/
│   │   ├── FogBackground.jsx
│   │   ├── AnalyzingState.jsx
│   │   ├── GlassCard.jsx
│   │   ├── Header.jsx
│   │   ├── Footer.jsx           "Built for Digital Heroes" button
│   │   ├── UploadPanel.jsx
│   │   ├── ScoreRing.jsx
│   │   ├── MatchExplanation.jsx ← AI output #1
│   │   ├── ProjectRanking.jsx   ← AI output #2
│   │   ├── MissingSkills.jsx    ← AI output #3
│   │   ├── Suggestions.jsx      ← AI output #4 (reorder)
│   │   ├── ATSOptimization.jsx  ← AI output #5
│   │   ├── ConfidenceBadge.jsx
│   │   ├── ModeBadge.jsx        shows "AI-assisted" vs "Rule-based fallback"
│   │   ├── ResumePreview.jsx
│   │   └── OptimizedResume.jsx
│   └── lib/
│       ├── skillDictionary.js   ~150-term curated skill dictionary + extractor
│       ├── pdfParser.js         pdf.js text extraction (lazy-loaded)
│       ├── extractor.js         Resume section + project parsing
│       ├── githubApi.js         GitHub public REST API client
│       ├── scoring.js           Match score, project ranking, missing skills
│       ├── explainer.js         Deterministic fallback explanations + confidence
│       └── aiClient.js          Builds facts payload, calls /api/analyze, merges
├── vercel.json
├── .env.example
├── vite.config.js
├── tailwind.config.js
└── package.json
```

---

## Local development

```bash
npm install
```

Create `.env.local` (never committed):
```
GEMINI_API_KEY=your_key_here
```

Get a free key (no credit card) at https://aistudio.google.com/app/apikey

```bash
npm run dev
```

Vite dev server: http://localhost:5173
The `/api/analyze` serverless function only runs on Vercel. Locally, the AI layer
won't respond (fetch to /api/analyze will 404) and the tool silently uses its
deterministic fallback — all features remain functional.

To test the serverless function locally, install Vercel CLI and run `vercel dev`.

---

## Deploy to Vercel (free, ₹0)

### 1 — Push to GitHub

```bash
git init
git add .
git commit -m "Resume Relevance Analyzer — AI-assisted"
git branch -M main
git remote add origin https://github.com/<your-username>/resume-relevance-analyzer.git
git push -u origin main
```

### 2 — Import on Vercel

1. Go to https://vercel.com → **Add New → Project**
2. Import the GitHub repo
3. Framework auto-detected as **Vite** — leave defaults:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Under **Environment Variables**, add:
   - `GEMINI_API_KEY` → your key from Google AI Studio
5. Click **Deploy**

### 3 — Verify

- Open the live URL, upload a PDF resume, enter a GitHub username, paste a job description
- Results page should show the **"AI-assisted"** badge in the Match Explanation panel
- If Gemini is rate-limited or the key is wrong, it degrades to **"Rule-based fallback"** — no error shown to user

---

## What the AI is and isn't doing

| What Gemini does | What Gemini never does |
|---|---|
| Writes prose explaining why projects were ranked | Name a skill not in the payload |
| Explains why a skill is missing from the resume | Invent a project or role |
| Writes ATS phrasing notes about existing keywords | Change any relevance number |
| Suggests reordering rationale | Claim experience that wasn't extracted |

Every AI output is validated server-side: project explanations are filtered to only
IDs present in the request; missing-skill explanations are filtered to only skill names
present in the request. Any extra items Gemini adds are silently dropped.

---

## Notes

- GitHub's anonymous API rate limit: 60 requests/hour per IP. Fine for demo/trial use.
- PDF parsing uses heuristics — works well for standard bullet-style resumes.
- The tool runs entirely client-side except for the AI explanation call, which goes
  through the serverless function so the Gemini key is never exposed in the browser.
