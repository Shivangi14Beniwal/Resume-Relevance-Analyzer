import { extractSkillsFromText } from "./skillDictionary.js";

function jaccard(setA, setB) {
  if (setA.size === 0 && setB.size === 0) return 0;
  let intersectionSize = 0;
  for (const item of setA) if (setB.has(item)) intersectionSize++;
  const unionSize = setA.size + setB.size - intersectionSize;
  return unionSize === 0 ? 0 : intersectionSize / unionSize;
}

function intersect(setA, setB) {
  const out = new Set();
  for (const item of setA) if (setB.has(item)) out.add(item);
  return out;
}

function difference(setA, setB) {
  const out = new Set();
  for (const item of setA) if (!setB.has(item)) out.add(item);
  return out;
}

/**
 * Build the unified project list used for ranking: resume entries (real
 * text blocks pulled from the uploaded PDF) plus GitHub repos (real data
 * from the public API). Nothing here is generated — only labeled and scored.
 */
export function buildProjectList(resumeEntries, githubRepos, jdSkills) {
  const fromResume = resumeEntries.map((entry, i) => {
    const skills = extractSkillsFromText(entry.text);
    return {
      id: `resume-${i}`,
      source: "resume",
      title: entry.title,
      raw: entry.raw,
      skills,
      matched: intersect(skills, jdSkills),
      relevance: Math.round(jaccard(skills, jdSkills) * 100),
    };
  });

  const fromGithub = githubRepos.map((repo, i) => {
    const skills = extractSkillsFromText(repo.text);
    return {
      id: `github-${i}`,
      source: "github",
      title: repo.name,
      url: repo.url,
      description: repo.description,
      skills,
      matched: intersect(skills, jdSkills),
      relevance: Math.round(jaccard(skills, jdSkills) * 100),
    };
  });

  return [...fromResume, ...fromGithub]
    .sort((a, b) => b.relevance - a.relevance || b.matched.size - a.matched.size);
}

/**
 * Overall resume + GitHub vs. job description match score.
 */
export function computeMatchScore(resumeText, githubRepos, jdText) {
  const resumeSkills = extractSkillsFromText(resumeText);
  const githubSkills = new Set();
  for (const repo of githubRepos) {
    for (const s of extractSkillsFromText(repo.text)) githubSkills.add(s);
  }
  const combinedSkills = new Set([...resumeSkills, ...githubSkills]);
  const jdSkills = extractSkillsFromText(jdText);

  const matched = intersect(combinedSkills, jdSkills);
  const matchScore = jdSkills.size === 0 ? 0 : Math.round((matched.size / jdSkills.size) * 100);

  return {
    resumeSkills,
    githubSkills,
    combinedSkills,
    jdSkills,
    matched,
    matchScore: Math.min(matchScore, 100),
  };
}

/**
 * Skills that show up in GitHub work but aren't mentioned anywhere in the
 * resume text — these are candidates to add, since they're already real.
 */
export function findMissingSkills(resumeSkills, githubSkills, jdSkills) {
  const candidates = difference(githubSkills, resumeSkills);
  const list = Array.from(candidates).map((skill) => ({
    skill,
    relevantToJD: jdSkills.has(skill),
  }));
  // Relevant-to-the-JD skills surface first.
  list.sort((a, b) => Number(b.relevantToJD) - Number(a.relevantToJD));
  return list;
}

/**
 * Template-based suggestions built only from already-extracted facts —
 * never free-generated text about experience the candidate doesn't have.
 */
export function buildSuggestions({ rankedProjects, resumeEntries, missingSkills, matchScore }) {
  const suggestions = [];

  const resumeRanked = rankedProjects.filter((p) => p.source === "resume");
  if (resumeRanked.length > 1) {
    const top = resumeRanked[0];
    const currentTopIndex = resumeEntries.findIndex((e) => e.title === top.title);
    if (currentTopIndex > 0) {
      suggestions.push(
        `Move "${top.title}" to the top of your Projects section — it's the strongest match for this role at ${top.relevance}% relevance.`
      );
    }
  }

  for (const m of missingSkills.filter((m) => m.relevantToJD).slice(0, 3)) {
    suggestions.push(
      `Add "${m.skill}" to your resume — it's used in your GitHub work and the role specifically asks for it.`
    );
  }

  const topMatchedSkills = Array.from(rankedProjects[0]?.matched || []).slice(0, 3);
  if (topMatchedSkills.length) {
    suggestions.push(
      `Make ${topMatchedSkills.join(", ")} more visible near the top of your resume — these directly match the job description.`
    );
  }

  if (matchScore < 40) {
    suggestions.push(
      "Your current overlap with this job description is low. Before reordering, double-check this role is the right fit — reordering existing content can only do so much."
    );
  } else if (matchScore >= 80) {
    suggestions.push("Strong overlap already. Small reordering and emphasis changes should be enough — no need to add anything new.");
  }

  if (suggestions.length === 0) {
    suggestions.push("Your resume already reads in a relevant order for this job description. No structural changes recommended.");
  }

  return suggestions;
}
