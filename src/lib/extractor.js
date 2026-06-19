// Heuristic, deterministic resume parsing.
// We never invent content — this module only locates and groups text
// that already exists in the PDF.

const HEADER_PATTERNS = [
  { key: "projects",       re: /^(personal |academic |key |major |notable )?projects?\s*:?$/i },
  { key: "experience",     re: /^(work |professional )?experience\s*:?$|^internships?\s*:?$|^work history\s*:?$/i },
  { key: "skills",         re: /^(technical |core |key )?skills(\s*(&|and)\s*(tools|technologies))?\s*:?$|^core competencies\s*:?$|^technical expertise\s*:?$/i },
  { key: "education",      re: /^education(\s*&\s*training)?\s*:?$|^academic background\s*:?$/i },
  { key: "certifications", re: /^(certifications?|licenses?(\s*&\s*certifications?)?|courses?)\s*:?$/i },
  { key: "achievements",   re: /^(achievements?|awards?(\s*&\s*honours?)?|honours?|accomplishments?)\s*:?$/i },
  { key: "summary",        re: /^(summary|objective|profile|about(\s*me)?|career\s*(objective|summary))\s*:?$/i },
  { key: "publications",   re: /^publications?\s*:?$/i },
  { key: "languages",      re: /^(languages?|spoken languages?)\s*:?$/i },
  { key: "interests",      re: /^(interests?|hobbies|extracurricular)\s*:?$/i },
];

// Characters that commonly begin a bullet in PDFs (including Unicode variants
// that pdf.js preserves) and Markdown-style dashes.
const BULLET_RE = /^[-–—•*▪●◦‣∙○▸►→✓✔◆■]/;

// Strong anchors that reliably indicate a project/role title in plain PDFs:
//   "Project Name | Tech1, Tech2"         → pipe separator
//   "Company, City   2022–2024"           → trailing year or year range
//   "Project Name (React, Node.js)"       → parenthesised stack
// We deliberately do NOT match lines that merely start with an uppercase
// letter, because description sentences ("Built a real-time…") do too.
const TITLE_PIPE_RE = /\|/;
const TITLE_DATE_RE = /\b(19|20)\d{2}\b/;
const TITLE_PAREN_RE = /\([A-Za-z][^)]{2,}\)/;

function isLikelyTitle(line) {
  if (line.length > 110) return false;
  if (BULLET_RE.test(line)) return false;
  return TITLE_PIPE_RE.test(line) || TITLE_DATE_RE.test(line) || TITLE_PAREN_RE.test(line);
}

function normaliseHeader(line) {
  const trimmed = line.trim();

  // Handles PDF extraction like:
  // P ROJECTS
  // E DUCATION
  // E XPERIENCE
  // S KILLS
  // C ERTIFICATIONS AND A CHIEVEMENTS

  const collapsed = trimmed.replace(/\s+/g, "");

  return collapsed.replace(/:$/, "");
}

function matchHeader(line) {
  const trimmed = line.trim();

  // Must be short enough to plausibly be a section heading.
  if (trimmed.length > 60) return null;

  const candidates = [
    trimmed,
    normaliseHeader(trimmed),
  ];

  for (const candidate of candidates) {
    for (const { key, re } of HEADER_PATTERNS) {
      if (re.test(candidate)) {
        return key;
      }
    }
  }

  return null;
}

/** Group raw resume text into named sections. */
export function parseResumeSections(fullText) {
  const lines = fullText.split("\n").map((l) => l.trim()).filter(Boolean);
  const sections = {};
  let currentKey = "header";
  sections[currentKey] = [];

  for (const line of lines) {
    const headerKey = matchHeader(line);
    if (headerKey) {
      currentKey = headerKey;
      if (!sections[currentKey]) sections[currentKey] = [];
      continue;
    }
    if (!sections[currentKey]) sections[currentKey] = [];
    sections[currentKey].push(line);
  }

  const result = {};
  for (const key of Object.keys(sections)) {
    result[key] = sections[key].join("\n");
  }
  return result;
}

/**
 * Split a section into discrete project / role entries.
 *
 * Handles two layouts:
 *   A) Bullet style  — a non-bullet line is the title; bullets that follow
 *      belong to it.  This is the "ideal" PDF layout.
 *   B) Plain-prose / pipe-separated style — no bullet characters at all.
 *      We use heuristics to detect title-like lines vs description lines and
 *      group consecutive description lines under the nearest title.
 */
export function splitIntoEntries(blockText) {
  if (!blockText || !blockText.trim()) return [];

  const lines = blockText.split("\n").map((l) => l.trim()).filter(Boolean);
  const hasBullets = lines.some((l) => BULLET_RE.test(l));

  if (hasBullets) {
    return splitBulletStyle(lines);
  } else {
    return splitPlainStyle(lines);
  }
}

function splitBulletStyle(lines) {
  const entries = [];
  let current = null;

  for (const line of lines) {
    if (!BULLET_RE.test(line)) {
      if (current) entries.push(current);
      current = { title: line, bullets: [], _rawLines: [line] };
    } else {
      if (!current) current = { title: "", bullets: [], _rawLines: [] };
      const cleaned = line.replace(BULLET_RE, "").trim();
      current.bullets.push(cleaned);
      current._rawLines.push(line);
    }
  }
  if (current) entries.push(current);

  return entries
    .filter((e) => e._rawLines.length > 0 && (e.title.length > 3 || e.bullets.length > 0))
    .map((e) => {
      const raw = e._rawLines.join("\n");
      return {
        title: e.title || e.bullets[0] || "",
        bullets: e.bullets,
        raw,
        text: [e.title, ...e.bullets].join(" "),
      };
    });
}

function splitPlainStyle(lines) {
  // Group lines: a title-like line starts a new entry; following lines that
  // don't look like titles are treated as its description.
  const entries = [];
  let current = null;

  for (const line of lines) {
    if (isLikelyTitle(line)) {
      if (current) entries.push(current);
      current = { title: line, descLines: [], _rawLines: [line] };
    } else {
      if (!current) {
        // No title seen yet — treat the line as an untitled entry.
        current = { title: line, descLines: [], _rawLines: [line] };
      } else {
        current.descLines.push(line);
        current._rawLines.push(line);
      }
    }
  }
  if (current) entries.push(current);

  return entries
    .filter((e) => e._rawLines.length > 0 && e.title.length > 3)
    .map((e) => {
      const raw = e._rawLines.join("\n");
      return {
        title: e.title,
        bullets: e.descLines,
        raw,
        text: [e.title, ...e.descLines].join(" "),
      };
    });
}

/**
 * Top-level resume parse — returns sections, entries (projects/experience),
 * and the original fullText so downstream code can always fall back to it.
 */
export function parseResume(fullText) {
  const sections = parseResumeSections(fullText);
  const projectSource = sections.projects || sections.experience || "";
  const entries = splitIntoEntries(projectSource);

  return {
    sections,
    entries,
    fullText,
    // Convenience: raw text blocks for the two most important sections
    rawProjectText: projectSource,
    rawExperienceText: sections.experience || "",
  };
}