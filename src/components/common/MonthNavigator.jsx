import { ChevronLeft, ChevronRight } from "lucide-react";

export default function MonthNavigator({
  label,
  centerLabel,
  onPrevious,
  onNext,
  className = "",
  labelClassName = "w-28",
}) {
  return (
    <div className={`flex min-w-0 items-center gap-1 ${className}`}>
      <button
        type="button"
        onClick={onPrevious}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-[#00b4d8]/30 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8]"
        aria-label="Previous month"
      >
        <ChevronLeft size={14} />
      </button>
      <span
        className={`${labelClassName} truncate text-center text-sm font-bold text-slate-700`}
        title={label}
      >
        {centerLabel ?? label}
      </span>
      <button
        type="button"
        onClick={onNext}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-[#00b4d8]/30 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8]"
        aria-label="Next month"
      >
        <ChevronRight size={14} />
      </button>
    </div>
  );
}
