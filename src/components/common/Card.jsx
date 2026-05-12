/** Preset left accent stripe (matches EMS reference cards). */
const ACCENT_LEFT = {
  brand: "border-l-4 border-l-[#00b4d8]",
  emerald: "border-l-4 border-l-emerald-500",
  teal: "border-l-4 border-l-teal-500",
  cyan: "border-l-4 border-l-cyan-500",
  sky: "border-l-4 border-l-sky-500",
  violet: "border-l-4 border-l-violet-500",
  amber: "border-l-4 border-l-amber-500",
  rose: "border-l-4 border-l-rose-500",
  slate: "border-l-4 border-l-slate-400",
};

export default function Card({
  children,
  className = "",
  accent,
  accentClass = "",
}) {
  const stripe =
    accentClass ||
    (accent && ACCENT_LEFT[accent] ? ACCENT_LEFT[accent] : "");

  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm ${stripe} ${className}`}
    >
      {children}
    </div>
  );
}
