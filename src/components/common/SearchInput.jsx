import { Search } from "lucide-react";

export default function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  className = "",
  inputClassName = "",
  size = "sm",
}) {
  const sizes = {
    sm: "h-9 text-xs",
    md: "h-11 text-sm",
  };

  return (
    <div
      className={`flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-slate-500 shadow-sm search-box ${sizes[size]} ${className}`}
    >
      <Search size={size === "md" ? 18 : 15} className="shrink-0 text-slate-400" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`w-full bg-transparent outline-none placeholder:text-slate-400 ${inputClassName}`}
      />
    </div>
  );
}
