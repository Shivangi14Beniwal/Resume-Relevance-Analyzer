import { motion } from "framer-motion";
import { FolderGit2, FileText } from "lucide-react";
import GlassCard from "./GlassCard.jsx";
import ConfidenceBadge from "./ConfidenceBadge.jsx";

export default function ProjectRanking({ projects, explanations }) {
  const explanationMap = new Map((explanations || []).map((e) => [e.id, e]));

  return (
    <GlassCard className="p-6">
      <h3 className="mb-1 font-display text-[15px] font-medium text-mist-100">Recommended project ranking</h3>
      <p className="mb-5 font-body text-[12.5px] text-mist-400">
        Ranked by overlap between each project's real content and this job description.
      </p>

      <div className="flex flex-col gap-3">
        {projects.slice(0, 6).map((p, i) => {
          const explanation = explanationMap.get(p.id);
          return (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06, duration: 0.4 }}
              className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <span className="font-mono text-[11px] text-mist-500">#{i + 1}</span>
                  {p.source === "github" ? (
                    <FolderGit2 size={14} className="shrink-0 text-ice-400" />
                  ) : (
                    <FileText size={14} className="shrink-0 text-teal-glow" />
                  )}
                  {p.url ? (
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="truncate font-body text-[13.5px] font-medium text-mist-100 hover:text-ice-300"
                    >
                      {p.title}
                    </a>
                  ) : (
                    <span className="truncate font-body text-[13.5px] font-medium text-mist-100">{p.title}</span>
                  )}
                </div>
                <span className="shrink-0 font-mono text-[12px] text-mist-300">{p.relevance}%</span>
              </div>

              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.05]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${p.relevance}%` }}
                  transition={{ delay: i * 0.06 + 0.1, duration: 0.7, ease: "easeOut" }}
                  className="h-full rounded-full bg-gradient-to-r from-teal-dim to-teal-glow"
                />
              </div>

              {p.matched?.size > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {Array.from(p.matched).slice(0, 5).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-teal-muted/25 bg-teal-muted/[0.08] px-2 py-0.5 font-mono text-[10.5px] text-teal-glow"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}

              {explanation && (
                <div className="mt-3 border-t border-white/[0.06] pt-3">
                  <p className="font-body text-[12.5px] leading-relaxed text-mist-300">{explanation.text}</p>
                  <div className="mt-2">
                    <ConfidenceBadge value={explanation.confidence} />
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </GlassCard>
  );
}
