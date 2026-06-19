export default function FogBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-graphite-950">
      {/* base gradient: deep slate to graphite black */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 50% -10%, #161a1d 0%, #0b0e10 55%, #07090a 100%)",
        }}
      />

      {/* drifting fog masses */}
      <div
        className="absolute -left-1/4 top-[-10%] h-[70vh] w-[70vw] rounded-full opacity-[0.16] blur-3xl animate-drift1"
        style={{ background: "radial-gradient(circle, #c7cdd2, transparent 70%)" }}
      />
      <div
        className="absolute right-[-15%] top-[20%] h-[55vh] w-[55vw] rounded-full opacity-[0.10] blur-3xl animate-drift2"
        style={{ background: "radial-gradient(circle, #5fa8a0, transparent 70%)" }}
      />
      <div
        className="absolute left-[10%] bottom-[-15%] h-[50vh] w-[50vw] rounded-full opacity-[0.08] blur-3xl animate-drift1"
        style={{ background: "radial-gradient(circle, #8fb6c9, transparent 70%)" }}
      />

      {/* fine grain overlay for a metallic, non-flat surface */}
      <div
        className="absolute inset-0 opacity-[0.03] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
