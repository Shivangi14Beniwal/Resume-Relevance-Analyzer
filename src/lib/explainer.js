// This module turns the already-computed scoring facts (skill sets, ranked
// projects, missing skills) into human-readable explanations with confidence
// scores. It runs with zero external calls, so the tool always produces real
// output even if the AI layer is unavailable, unconfigured, or rate-limited.
//
// Every explanation here is built by filling a template with facts that were
// already extracted elsewhere — nothing is decided or invented in this file.

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

export function explainMatchScore({ matchScore, matched, jdSkills, rankedProjects }) {
  const matchedList = Array.from(matched);
  const confidence = jdSkills.size === 0 ? 15 : clamp(35 + matchedList.length * 8, 15, 92);

  let text;
  if (jdSkills.size === 0) {
    text = "The job description didn't contain enough recognizable technical terms to score confidently. Try pasting the full description, including the requirements section.";
  } else if (matchedList.length === 0) {
    text = `None of the ${jdSkills.size} skills detected in this job description were found in your resume or GitHub projects. This may be a stretch role, or the description may use different terminology than your projects do.`;
  } else {
    text = `${matchedList.length} of the ${jdSkills.size} skills this job asks for were found across your resume and GitHub work: ${matchedList.slice(0, 6).join(", ")}${matchedList.length > 6 ? ", and others" : ""}. ${
      rankedProjects[0] ? `Your strongest evidence is "${rankedProjects[0].title}".` : ""
    }`;
  }

  return { text, confidence: Math.round(confidence) };
}

export function explainProjectRanking(project) {
  const matchedList = Array.from(project.matched);
  const confidence = clamp(25 + matchedList.length * 18, 10, 95);

  let text;
  if (matchedList.length === 0) {
    text = `No direct skill overlap with this job description was detected in "${project.title}". It may still be relevant for reasons this tool can't read from text alone (team, scale, domain).`;
  } else {
    text = `"${project.title}" matches on ${matchedList.length} skill${matchedList.length > 1 ? "s" : ""} this job asks for: ${matchedList.join(", ")}.`;
  }

  return { text, confidence: Math.round(confidence) };
}

export function explainMissingSkill(item, githubRepoNames) {
  const confidence = item.relevantToJD ? 80 : 50;
  const text = item.relevantToJD
    ? `"${item.skill}" is explicitly asked for in the job description and appears in your GitHub work, but isn't mentioned anywhere in your resume text.`
    : `"${item.skill}" shows up in your GitHub work but not in your resume. It isn't directly requested in this job description, so treat this as optional.`;
  return { text, confidence };
}

export function explainReorder({ rankedProjects, resumeEntries }) {
  const resumeRanked = rankedProjects.filter((p) => p.source === "resume");
  const recommendations = [];

  if (resumeRanked.length > 1) {
    const currentOrderTitles = resumeEntries.map((e) => e.title);
    const recommendedOrderTitles = resumeRanked.map((p) => p.title);
    const isAlreadyOrdered = currentOrderTitles.every((t, i) => t === recommendedOrderTitles[i]);

    if (!isAlreadyOrdered) {
      const top = resumeRanked[0];
      const gap = top.relevance - (resumeRanked[1]?.relevance ?? 0);
      recommendations.push({
        text: `Move "${top.title}" to the top of your Projects section — at ${top.relevance}% relevance it's the strongest match here, ahead of the next entry by ${gap} points.`,
        confidence: clamp(40 + gap, 40, 90),
      });
    }
  }

  if (recommendations.length === 0) {
    recommendations.push({
      text: "Your projects are already ordered close to optimal for this job description. No reordering needed.",
      confidence: 60,
    });
  }

  return recommendations;
}

export function explainATS({ resumeSkills, jdSkills }) {
  const ATS_FRIENDLY_PAIRS = [
    ["JavaScript", "JS"],
    ["TypeScript", "TS"],
    ["React", "ReactJS"],
    ["Next.js", "NextJS"],
    ["Node.js", "NodeJS"],
    ["PostgreSQL", "Postgres"],
    ["Machine Learning", "ML"],
    ["Natural Language Processing", "NLP"],
  ];

  const notes = [];

  for (const skill of jdSkills) {
    if (resumeSkills.has(skill)) {
      notes.push({
        text: `"${skill}" already appears in your resume in the same form this job description uses — good for exact-match ATS keyword scans.`,
        confidence: 75,
      });
    }
  }

  if (notes.length === 0) {
    notes.push({
      text: "No exact-phrasing keyword matches were found between your resume and this job description's recognizable skill terms. Consider matching the job description's exact wording where it's truthfully applicable.",
      confidence: 55,
    });
  }

  return notes.slice(0, 4);
}

/**
 * Assembles the full deterministic analysis report — the guaranteed,
 * always-available baseline. The AI layer (if configured) enriches the
 * `text` fields with more natural phrasing but never changes which facts
 * are reported.
 */
export function buildDeterministicReport({ matchScore, matched, jdSkills, rankedProjects, missingSkills, resumeEntries, resumeSkills }) {
  return {
    mode: "deterministic",
    matchExplanation: explainMatchScore({ matchScore, matched, jdSkills, rankedProjects }),
    projectExplanations: rankedProjects.map((p) => ({ id: p.id, ...explainProjectRanking(p) })),
    missingSkillExplanations: missingSkills.map((m) => ({ skill: m.skill, ...explainMissingSkill(m) })),
    reorderRecommendations: explainReorder({ rankedProjects, resumeEntries }),
    atsNotes: explainATS({ resumeSkills, jdSkills }),
  };
}
