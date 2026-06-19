export default function ConfidenceBadge({ value }) {
  const tone =
    value >= 75
      ? { label: "High confidence", color: "text-teal-glow", border: "border-teal-muted/30", bg: "bg-teal-muted/[0.08]" }
      : value >= 45
      ? { label: "Medium confidence", color: "text-ice-300", border: "border-ice-400/30", bg: "bg-ice-400/[0.08]" }
      : { label: "Low confidence", color: "text-mist-400", border: "border-white/10", bg: "bg-white/[0.03]" };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide ${tone.border} ${tone.bg} ${tone.color}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {tone.label} · {Math.round(value)}%
    </span>
  );
}
