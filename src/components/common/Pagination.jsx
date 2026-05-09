import { ChevronLeft, ChevronRight } from "lucide-react";
import Select from "./Select";

export default function Pagination({
  page,
  totalItems,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  rowsPerPageOptions = [10, 15, 20],
  className = "",
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));
  const safePage = Math.min(page, totalPages);
  const from = totalItems === 0 ? 0 : (safePage - 1) * rowsPerPage + 1;
  const to = Math.min(safePage * rowsPerPage, totalItems);

  return (
    <div className={`mt-3 flex items-center justify-between gap-3 text-xs text-slate-500 ${className}`}>
      <span>
        Showing {from}-{to} of {totalItems}
      </span>
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-slate-400">Pages</span>
        <Select
          value={rowsPerPage}
          onChange={(value) => {
            onRowsPerPageChange(Number(value));
            onPageChange(1);
          }}
          options={rowsPerPageOptions.map((n) => ({ value: n, label: String(n) }))}
        />
        <button
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 hover:border-[#00b4d8]/30 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] disabled:opacity-40 transition-colors"
          disabled={safePage === 1}
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
        >
          <ChevronLeft size={14} />
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((item) => (
          <button
            key={item}
            onClick={() => onPageChange(item)}
            className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
              item === safePage
                ? "border-[#00b4d8] bg-[#00b4d8] text-white"
                : "border-slate-200 text-slate-600 hover:border-[#00b4d8]/30 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8]"
            }`}
          >
            {item}
          </button>
        ))}
        <button
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 hover:border-[#00b4d8]/30 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] disabled:opacity-40 transition-colors"
          disabled={safePage === totalPages}
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
