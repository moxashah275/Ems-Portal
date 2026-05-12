import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export default function Select({ value, onChange, options, placeholder = "Select", disabled = false, className = "", size = "sm" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const selected = options.find((o) => (o.value ?? o) === value);
  const label = selected ? (selected.label ?? selected) : placeholder;

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const heights = { sm: "h-7 px-2 text-xs", md: "h-10 px-3 text-sm" };
  const itemSize = { sm: "px-2 py-1 text-xs", md: "px-3 py-2 text-sm" };

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center justify-between rounded-xl border transition-all bg-white whitespace-nowrap ${heights[size]}
          ${open ? "border-[#00b4d8] ring-2 ring-[#00b4d8]/18" : "border-slate-200/80"}
          ${disabled ? "cursor-not-allowed bg-slate-50 text-slate-400" : "cursor-pointer text-slate-700"}
        `}
      >
        <span className={!selected ? "text-slate-400" : ""}>{label}</span>
        <ChevronDown size={12} className={`shrink-0 ml-1.5 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <ul className="absolute z-50 mt-1 min-w-full overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-lg ring-1 ring-slate-200/40">
          {options.map((opt) => {
            const val = opt.value ?? opt;
            const lbl = opt.label ?? opt;
            const isSelected = val === value;
            return (
              <li
                key={val}
                onClick={() => { onChange(val); setOpen(false); }}
                className={`cursor-pointer whitespace-nowrap transition-colors ${itemSize[size]}
                  ${isSelected ? "bg-[#00b4d8]/10 font-semibold text-[#00b4d8]" : "text-slate-700 hover:bg-[#00b4d8]/5 hover:text-[#00b4d8]"}
                `}
              >
                {lbl}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
