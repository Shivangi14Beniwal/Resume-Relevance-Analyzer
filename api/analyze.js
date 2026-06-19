// POST /api/analyze
// Vercel Node.js serverless function (Edge-compatible CommonJS style).
//
// Receives a closed-set facts payload (skill names, project titles, numbers)
// already extracted by the client-side deterministic engine. Calls Gemini to
// write natural-language explanations for those facts. Never generates a skill
// name, project name, or number — only prose for items that already exist in
// the payload.
//
// If GEMINI_API_KEY is missing, or the call fails for any reason, returns a
// non-200 so the client falls back to its own deterministic explanations.

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const TIMEOUT_MS = 14000;

const SYSTEM_PROMPT = `You are a concise writing assistant inside a resume analysis tool.

You will receive a JSON object of FACTS already extracted by deterministic code — skill names, project titles, relevance percentages, and match counts.

YOUR ONLY JOB: write clear, 1-3 sentence natural-language explanations and confidence scores (0-100) for each item described in the input.

ABSOLUTE RULES — violating any of these makes the output unusable:
1. NEVER mention any skill, technology, project, company, certification, or achievement not literally present in the input JSON.
2. NEVER change or contradict any number (matchScore, relevance, counts).
3. NEVER invent experience, roles, or qualifications.
4. Keep each "text" field to 1-3 sentences maximum.
5. Set "confidence" lower when evidence is thin; never exceed 92.

Return ONLY valid JSON — no markdown, no code fences, no preamble — matching this exact shape:
{
  "matchExplanation": { "text": string, "confidence": number },
  "projectExplanations": [ { "id": string, "text": string, "confidence": number } ],
  "missingSkillExplanations": [ { "skill": string, "text": string, "confidence": number } ],
  "reorderRecommendations": [ { "text": string, "confidence": number } ],
  "atsNotes": [ { "text": string, "confidence": number } ]
}`;

function clamp(n, lo, hi) {
  if (typeof n !== "number" || isNaN(n)) return lo;
  return Math.max(lo, Math.min(hi, Math.round(n)));
}
function truncate(s, max = 420) {
  return typeof s === "string" ? s.slice(0, max) : "";
}

function sanitize(aiJson, facts) {
  const allowedIds = new Set((facts.projects || []).map((p) => p.id));
  const allowedSkills = new Set((facts.missingSkills || []).map((m) => m.skill));

  return {
    matchExplanation:
      aiJson.matchExplanation && typeof aiJson.matchExplanation.text === "string"
        ? { text: truncate(aiJson.matchExplanation.text), confidence: clamp(aiJson.matchExplanation.confidence, 0, 92) }
        : null,
    projectExplanations: Array.isArray(aiJson.projectExplanations)
      ? aiJson.projectExplanations
          .filter((p) => allowedIds.has(p.id) && typeof p.text === "string")
          .map((p) => ({ id: p.id, text: truncate(p.text), confidence: clamp(p.confidence, 0, 92) }))
      : [],
    missingSkillExplanations: Array.isArray(aiJson.missingSkillExplanations)
      ? aiJson.missingSkillExplanations
          .filter((m) => allowedSkills.has(m.skill) && typeof m.text === "string")
          .map((m) => ({ skill: m.skill, text: truncate(m.text), confidence: clamp(m.confidence, 0, 92) }))
      : [],
    reorderRecommendations: Array.isArray(aiJson.reorderRecommendations)
      ? aiJson.reorderRecommendations
          .filter((r) => typeof r.text === "string")
          .slice(0, 4)
          .map((r) => ({ text: truncate(r.text), confidence: clamp(r.confidence, 0, 92) }))
      : [],
    atsNotes: Array.isArray(aiJson.atsNotes)
      ? aiJson.atsNotes
          .filter((a) => typeof a.text === "string")
          .slice(0, 5)
          .map((a) => ({ text: truncate(a.text), confidence: clamp(a.confidence, 0, 92) }))
      : [],
  };
}

export default async function handler(req, res) {
  // CORS preflight
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") { res.status(200).end(); return; }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  console.log("GEMINI =", process.env.GEMINI_API_KEY ? "FOUND" : "MISSING");
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({ error: "AI reasoning not configured (missing GEMINI_API_KEY). Client will use deterministic fallback." });
    return;
  }

  let facts;
  try {
    facts = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    if (!facts || !Array.isArray(facts.projects)) throw new Error("bad shape");
  } catch {
    res.status(400).json({ error: "Invalid request body." });
    return;
  }

  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;
    const geminiRes = await fetch(url, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: `${SYSTEM_PROMPT}\n\nINPUT FACTS:\n${JSON.stringify(facts, null, 2)}` }] }],
        generationConfig: { temperature: 0.25, responseMimeType: "application/json" },
      }),
    });
    clearTimeout(tid);

    if (!geminiRes.ok) {
      const body = await geminiRes.text();
      res.status(502).json({ error: `Gemini error ${geminiRes.status}: ${body.slice(0, 200)}` });
      return;
    }

    const data = await geminiRes.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) { res.status(502).json({ error: "Empty Gemini response." }); return; }

    let parsed;
    try { parsed = JSON.parse(raw); }
    catch { res.status(502).json({ error: "Gemini returned non-JSON." }); return; }

    res.status(200).json({ mode: "ai", model: GEMINI_MODEL, ...sanitize(parsed, facts) });
  } catch (err) {
    clearTimeout(tid);
    res.status(502).json({ error: err.name === "AbortError" ? "AI request timed out." : (err.message || "Unknown error") });
  }
}
