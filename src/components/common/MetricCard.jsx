const LEFT = {
  cyan: "border-l-4 border-l-cyan-500",
  green: "border-l-4 border-l-emerald-500",
  amber: "border-l-4 border-l-amber-500",
  rose: "border-l-4 border-l-rose-500",
  violet: "border-l-4 border-l-violet-500",
  slate: "border-l-4 border-l-slate-400",
};

export default function MetricCard({ icon: Icon, label, value, detail, tone = "cyan", className = "" }) {
  const tones = {
    cyan: "bg-cyan-50 text-cyan-700 ring-cyan-100",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
    rose: "bg-rose-50 text-rose-700 ring-rose-100",
    violet: "bg-violet-50 text-violet-700 ring-violet-100",
    slate: "bg-slate-100 text-slate-700 ring-slate-200",
  };

  return (
    <div className={`rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm ${LEFT[tone] || LEFT.cyan} ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</p>
          <p className="mt-2 truncate text-2xl font-black text-slate-950">{value}</p>
          {detail && <p className="mt-1 text-xs font-medium text-slate-500">{detail}</p>}
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${tones[tone] || tones.cyan}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}
