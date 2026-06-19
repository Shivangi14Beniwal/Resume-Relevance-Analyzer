import { motion } from "framer-motion";
import { Eye, ArrowRight, Info } from "lucide-react";
import GlassCard from "./GlassCard.jsx";

const SECTION_ORDER = ["summary", "skills", "education", "certifications", "achievements"];
const SECTION_LABELS = {
  summary: "Summary",
  skills: "Skills",
  education: "Education",
  certifications: "Certifications",
  achievements: "Achievements",
};

export default function ResumePreview({ reorderedEntries, otherSections, rawProjectText, rawExperienceText, resumeHeader, onApprove }) {
  const hasEntries = reorderedEntries.some((e) => e.raw?.trim());
  const projectFallbackText = rawProjectText?.trim() || rawExperienceText?.trim();
  const hasAnyProjectContent = hasEntries || projectFallbackText;

  return (
    <GlassCard className="p-6">
      <div className="mb-1 flex items-center gap-2">
        <Eye size={15} className="text-ice-400" />
        <h3 className="font-display text-[15px] font-medium text-mist-100">Resume preview</h3>
      </div>
      <p className="mb-5 font-body text-[12.5px] text-mist-400">
        Your existing projects reordered by relevance. Wording is untouched.
      </p>

      <div className="rounded-xl border border-white/[0.06] bg-white/[0.015] p-5 font-mono text-[12.5px] leading-relaxed text-mist-300">

        {/* Header */}
        {resumeHeader?.trim() && (
          <pre className="mb-4 whitespace-pre-wrap border-b border-white/[0.06] pb-4 text-mist-200">
            {resumeHeader.trim()}
          </pre>
        )}

        {/* Projects */}
        <div className="mb-2 font-display text-[13px] font-medium uppercase tracking-wide text-mist-100">
          Projects
        </div>

        {hasEntries ? (
          reorderedEntries.map((entry, i) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className="mb-4 last:mb-0"
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-[10px] text-teal-glow border border-teal-muted/30 rounded-full px-1.5 py-0.5">
                  #{i + 1} · {entry.relevance}% match
                </span>
              </div>
              <pre className="whitespace-pre-wrap border-l-2 border-teal-muted/30 pl-3">
                {entry.raw?.trim()}
              </pre>
            </motion.div>
          ))
        ) : projectFallbackText ? (
          <div>
            <div className="mb-2 flex items-center gap-1.5 font-mono text-[10.5px] text-mist-500">
              <Info size={11} />
              Project entries couldn't be split automatically — showing raw section text
            </div>
            <pre className="whitespace-pre-wrap border-l-2 border-white/10 pl-3">
              {projectFallbackText}
            </pre>
          </div>
        ) : (
          <p className="text-mist-500">
            No project or experience section was detected in your resume PDF.
          </p>
        )}

        {/* Other sections */}
        {SECTION_ORDER.map((key) => {
          const text = otherSections[key]?.trim();
          if (!text) return null;
          return (
            <div key={key} className="mt-5">
              <div className="mb-2 font-display text-[13px] font-medium uppercase tracking-wide text-mist-100">
                {SECTION_LABELS[key]}
              </div>
              <pre className="whitespace-pre-wrap text-mist-400">{text}</pre>
            </div>
          );
        })}
      </div>

      <button
        onClick={onApprove}
        className="group mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-teal-muted to-teal-dim px-5 py-3 font-body text-[13.5px] font-medium text-graphite-950 transition hover:brightness-110"
      >
        Approve &amp; generate optimized resume
        <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
      </button>
    </GlassCard>
  );
}
