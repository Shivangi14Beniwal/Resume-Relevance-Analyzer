import { ListChecks } from "lucide-react";
import GlassCard from "./GlassCard.jsx";
import ConfidenceBadge from "./ConfidenceBadge.jsx";

export default function ATSOptimization({ notes }) {
  return (
    <GlassCard className="p-6">
      <div className="mb-1 flex items-center gap-2">
        <ListChecks size={15} className="text-ice-400" />
        <h3 className="font-display text-[15px] font-medium text-mist-100">ATS optimization notes</h3>
      </div>
      <p className="mb-5 font-body text-[12.5px] text-mist-400">
        Phrasing and keyword-match notes based only on terms already in your resume and this job description.
      </p>

      <ul className="flex flex-col gap-4">
        {notes.map((note, i) => (
          <li key={i} className="flex flex-col gap-2">
            <p className="font-body text-[13.5px] leading-relaxed text-mist-200">{note.text}</p>
            <ConfidenceBadge value={note.confidence} />
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}
