import { ShieldAlert } from "lucide-react";
import GlassCard from "./GlassCard.jsx";
import ConfidenceBadge from "./ConfidenceBadge.jsx";

export default function MissingSkills({ missingSkills, explanations }) {
  const explanationMap = new Map((explanations || []).map((e) => [e.skill, e]));
  const relevant = missingSkills.filter((m) => m.relevantToJD);
  const other = missingSkills.filter((m) => !m.relevantToJD);

  return (
    <GlassCard className="p-6">
      <h3 className="mb-1 font-display text-[15px] font-medium text-mist-100">Missing relevant skills</h3>
      <p className="mb-5 font-body text-[12.5px] text-mist-400">
        Found in your GitHub work, not mentioned in your resume.
      </p>

      {relevant.length === 0 && other.length === 0 ? (
        <p className="font-body text-[13px] text-mist-400">
          Everything visible in your GitHub projects already appears in your resume.
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          {[...relevant, ...other.slice(0, 8)].map((m) => {
            const explanation = explanationMap.get(m.skill);
            return (
              <div key={m.skill} className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  {m.relevantToJD && <ShieldAlert size={13} className="text-teal-glow" />}
                  <span
                    className={`rounded-full px-3 py-1 font-mono text-[12px] ${
                      m.relevantToJD
                        ? "border border-teal-muted/30 bg-teal-muted/[0.1] text-mist-100"
                        : "border border-white/10 bg-white/[0.03] text-mist-300"
                    }`}
                  >
                    {m.skill}
                  </span>
                </div>
                {explanation && (
                  <>
                    <p className="pl-1 font-body text-[12.5px] leading-relaxed text-mist-300">{explanation.text}</p>
                    <div className="pl-1">
                      <ConfidenceBadge value={explanation.confidence} />
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </GlassCard>
  );
}
