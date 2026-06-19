import { motion } from "framer-motion";
import { ShieldCheck, Download, Printer, RotateCcw, FileText } from "lucide-react";
import GlassCard from "./GlassCard.jsx";

const SECTION_ORDER = ["summary", "skills", "education", "certifications", "achievements"];
const SECTION_LABELS = {
  summary: "SUMMARY",
  skills: "SKILLS",
  education: "EDUCATION",
  certifications: "CERTIFICATIONS",
  achievements: "ACHIEVEMENTS",
};

/**
 * Build the complete plain-text resume.
 *
 * Priority for the Projects section:
 *   1. reorderedEntries — parsed & ranked resume entries (best case)
 *   2. rawProjectText   — raw Projects section text from PDF (good fallback)
 *   3. rawExperienceText — raw Experience section (if projects section absent)
 *   4. fullText         — entire PDF text (last resort, always non-empty)
 *
 * Header (name / contact):
 *   resumeHeader — text before any section heading, usually name + contact
 */
function buildPlainText({ reorderedEntries, otherSections, rawProjectText, rawExperienceText, resumeHeader, fullText }) {
  const parts = [];

  // ── 1. Header (name + contact) ────────────────────────────────────────────
  if (resumeHeader?.trim()) {
    parts.push(resumeHeader.trim());
    parts.push("");
  }

  // ── 2. Projects (reordered by relevance) ─────────────────────────────────
  const entriesText = reorderedEntries
    .map((e) => e.raw?.trim())
    .filter(Boolean)
    .join("\n\n");

  const projectFallback = rawProjectText?.trim() || rawExperienceText?.trim();

  if (entriesText) {
    parts.push("PROJECTS (reordered by relevance to this job)");
    parts.push(entriesText);
  } else if (projectFallback) {
    // Parser couldn't split into discrete entries, but the raw section
    // text is intact — use that verbatim, labelled clearly.
    const sectionLabel = rawProjectText?.trim()
      ? "PROJECTS (original order — no reordering applied)"
      : "EXPERIENCE";
    parts.push(sectionLabel);
    parts.push(projectFallback);
  }
  // (If neither exists, we skip the section — the fullText fallback below
  //  covers it as a last resort.)

  // ── 3. Other named sections (summary, skills, education…) ────────────────
  for (const key of SECTION_ORDER) {
    const text = otherSections[key]?.trim();
    if (text) {
      parts.push("");
      parts.push(SECTION_LABELS[key] || key.toUpperCase());
      parts.push(text);
    }
  }

  const result = parts.join("\n").trim();

  // ── 4. Last resort: if the whole result is still empty, use fullText ──────
  if (!result) {
    return fullText?.trim() || "(Resume content could not be extracted from the PDF.)";
  }

  return result;
}

/** Returns a brief human-readable description of which content path was used. */
function contentSourceLabel(reorderedEntries, rawProjectText) {
  if (reorderedEntries.some((e) => e.raw?.trim())) {
    return `${reorderedEntries.length} project${reorderedEntries.length !== 1 ? "s" : ""} reordered by relevance`;
  }
  if (rawProjectText?.trim()) {
    return "Projects section preserved from PDF (original order)";
  }
  return "Full resume text preserved from PDF";
}

export default function OptimizedResume({ reorderedEntries, otherSections, rawProjectText, rawExperienceText, resumeHeader, fullText, onRestart }) {
  const plainText = buildPlainText({ reorderedEntries, otherSections, rawProjectText, rawExperienceText, resumeHeader, fullText });
  const sourceLabel = contentSourceLabel(reorderedEntries, rawProjectText);
  const lineCount = plainText.split("\n").filter(Boolean).length;

  function handleDownload() {
    const blob = new Blob([plainText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "optimized-resume.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-5">
      {/* Integrity disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-teal-muted/25 bg-teal-muted/[0.07] px-5 py-4">
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-teal-glow" />
        <div>
          <p className="font-body text-[13.5px] leading-relaxed text-mist-100">
            Only existing information has been reorganized. No new experiences or skills have been created.
          </p>
          <p className="mt-1 font-mono text-[11px] text-mist-400">{sourceLabel} · {lineCount} lines</p>
        </div>
      </div>

      {/* Resume content */}
      <GlassCard className="p-6 print:border-0 print:bg-white print:shadow-none">
        {plainText ? (
          <pre className="whitespace-pre-wrap font-mono text-[12.5px] leading-relaxed text-mist-200 print:text-black">
            {plainText}
          </pre>
        ) : (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <FileText size={32} className="text-mist-500" />
            <p className="font-body text-[13.5px] text-mist-400">
              Resume content could not be extracted from the PDF. Try a text-based PDF (not a scanned image).
            </p>
          </div>
        )}
      </GlassCard>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 print:hidden">
        <button
          onClick={handleDownload}
          disabled={!plainText}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-teal-muted to-teal-dim px-5 py-3 font-body text-[13.5px] font-medium text-graphite-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download size={15} /> Download .txt
        </button>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 font-body text-[13.5px] font-medium text-mist-100 transition hover:bg-white/[0.07]"
        >
          <Printer size={15} /> Print / save as PDF
        </button>
        <button
          onClick={onRestart}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 font-body text-[13.5px] font-medium text-mist-300 transition hover:bg-white/[0.07]"
        >
          <RotateCcw size={15} /> Analyze another role
        </button>
      </div>
    </motion.div>
  );
}
