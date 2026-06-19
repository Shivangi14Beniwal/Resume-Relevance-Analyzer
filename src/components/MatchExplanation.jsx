import { MessageSquareText } from "lucide-react";
import GlassCard from "./GlassCard.jsx";
import ConfidenceBadge from "./ConfidenceBadge.jsx";
import ModeBadge from "./ModeBadge.jsx";

export default function MatchExplanation({ explanation, mode, model }) {
  return (
    <GlassCard className="p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquareText size={15} className="text-ice-400" />
          <h3 className="font-display text-[15px] font-medium text-mist-100">Match explanation</h3>
        </div>
        <ModeBadge mode={mode} model={model} />
      </div>
      <p className="mb-3 font-body text-[13.5px] leading-relaxed text-mist-200">{explanation.text}</p>
      <ConfidenceBadge value={explanation.confidence} />
    </GlassCard>
  );
}
