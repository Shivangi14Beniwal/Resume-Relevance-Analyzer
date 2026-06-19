import { Lightbulb } from "lucide-react";
import GlassCard from "./GlassCard.jsx";
import ConfidenceBadge from "./ConfidenceBadge.jsx";

export default function Suggestions({ recommendations }) {
  return (
    <GlassCard className="p-6">
      <h3 className="mb-1 font-display text-[15px] font-medium text-mist-100">Resume reordering recommendations</h3>
      <p className="mb-5 font-body text-[12.5px] text-mist-400">Reordering and emphasis only — nothing new added.</p>

      <ul className="flex flex-col gap-4">
        {recommendations.map((r, i) => (
          <li key={i} className="flex flex-col gap-2">
            <div className="flex items-start gap-2.5 font-body text-[13.5px] leading-relaxed text-mist-200">
              <Lightbulb size={14} className="mt-0.5 shrink-0 text-ice-400" />
              <span>{r.text}</span>
            </div>
            <ConfidenceBadge value={r.confidence} />
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}
