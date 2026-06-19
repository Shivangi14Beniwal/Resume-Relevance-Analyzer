import { buildDeterministicReport } from "./explainer.js";

function setToArray(s) {
  return Array.from(s || []);
}

/**
 * Builds the exact (and only) payload sent to /api/analyze. Note what's
 * NOT in here: no raw resume text, no raw GitHub repo text, no raw job
 * description text. Only already-extracted skill names, project titles,
 * and numbers the deterministic engine computed.
 */
export function buildFactsPayload({ matchScore, matched, jdSkills, rankedProjects, missingSkills, resumeEntries, resumeSkills }) {
  const resumeRanked = rankedProjects.filter((p) => p.source === "resume");
  const top = resumeRanked[0];
  const gap = resumeRanked.length > 1 ? resumeRanked[0].relevance - resumeRanked[1].relevance : 0;
  const atsCandidates = Array.from(jdSkills)
    .filter((s) => resumeSkills.has(s))
    .map((skill) => ({ skill }));

  return {
    matchScore,
    matchedSkills: setToArray(matched),
    jdSkills: setToArray(jdSkills),
    topProjectTitle: rankedProjects[0]?.title || null,
    projects: rankedProjects.slice(0, 6).map((p) => ({
      id: p.id,
      title: p.title,
      source: p.source,
      relevance: p.relevance,
      matchedSkills: setToArray(p.matched),
    })),
    missingSkills: missingSkills.map((m) => ({ skill: m.skill, relevantToJD: m.relevantToJD })),
    reorderCandidate: resumeRanked.length > 1
      ? {
          currentOrderTitles: resumeEntries.map((e) => e.title),
          recommendedOrderTitles: resumeRanked.map((p) => p.title),
          topTitle: top.title,
          gap,
        }
      : null,
    atsCandidates,
  };
}

export async function requestAiAnalysis(facts, { timeoutMs = 13000 } = {}) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(facts),
      signal: controller.signal,
    });
    clearTimeout(id);
    if (!res.ok) return null;
    const json = await res.json();
    if (json.mode !== "ai") return null;
    return json;
  } catch {
    clearTimeout(id);
    return null;
  }
}

/**
 * Always returns a complete, usable report. Tries the AI layer first;
 * any field it didn't return (missing, invalid, rate-limited, no API key
 * configured) falls back to the deterministic explanation for that exact
 * item — never a gap, never a crash.
 */
export async function getAnalysisReport(scoringInputs) {
  const deterministic = buildDeterministicReport(scoringInputs);
  const facts = buildFactsPayload(scoringInputs);
  const ai = await requestAiAnalysis(facts);

  if (!ai) return deterministic;

  const projectMap = new Map((ai.projectExplanations || []).map((p) => [p.id, p]));
  const skillMap = new Map((ai.missingSkillExplanations || []).map((m) => [m.skill, m]));

  return {
    mode: "ai",
    model: ai.model,
    matchExplanation: ai.matchExplanation || deterministic.matchExplanation,
    projectExplanations: deterministic.projectExplanations.map((d) => projectMap.get(d.id) || d),
    missingSkillExplanations: deterministic.missingSkillExplanations.map((d) => skillMap.get(d.skill) || d),
    reorderRecommendations: ai.reorderRecommendations?.length ? ai.reorderRecommendations : deterministic.reorderRecommendations,
    atsNotes: ai.atsNotes?.length ? ai.atsNotes : deterministic.atsNotes,
  };
}
