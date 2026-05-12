import { useMemo, useState } from "react";
import { ArrowDownUp } from "lucide-react";
import SearchInput from "./SearchInput";
import Select from "./Select";

function DefaultSort({ col, activeCol, label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#00b4d8] transition-colors"
    >
      {label}
      <ArrowDownUp
        size={12}
        className={
          activeCol === col
            ? "text-[#00b4d8]"
            : "text-slate-400"
        }
      />
    </button>
  );
}

export default function PaginatedTable({
  columns = [],
  data = [],
  searchPlaceholder = "Search...",
  initialSortCol = null,
  initialSortDir = "asc",
  initialPage = 1,
  initialRowsPerPage = 10,
  rowsPerPageOptions = [5, 10, 15, 20],
  onSortChange = null,
  onFilterChange = null,
  className = "",
  searchClassName = "",
  tableClassName = "",
  searchWidth = "max-w-xs",
  headerClassName = "",
  rowClassName = "",
  cellClassName = "",
  emptyMessage = "No data found",
  customActions = null,
}) {
  const [page, setPage] = useState(initialPage);
  const [rowsPerPage, setRowsPerPage] = useState(initialRowsPerPage);
  const [sortCol, setSortCol] = useState(initialSortCol);
  const [sortDir, setSortDir] = useState(initialSortDir);
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = useMemo(() => {
    let items = [...data];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      items = items.filter((row) =>
        columns.some((col) => {
          const val = col.field ? row[col.field] : null;
          return val != null && String(val).toLowerCase().includes(q);
        })
      );
    }
    if (onFilterChange) {
      items = onFilterChange(items);
    }
    if (sortCol) {
      items.sort((a, b) => {
        let va = sortCol.sortBy ? sortCol.sortBy(a) : (a[sortCol.field] ?? "");
        let vb = sortCol.sortBy ? sortCol.sortBy(b) : (b[sortCol.field] ?? "");
        if (va == null) va = "";
        if (vb == null) vb = "";
        if (typeof va === "number" && typeof vb === "number") {
          return sortDir === "asc" ? va - vb : vb - va;
        }
        const result = String(va).localeCompare(String(vb));
        return sortDir === "asc" ? result : -result;
      });
    }
    return items;
  }, [data, searchQuery, sortCol, sortDir, onFilterChange, columns]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const safePage = Math.min(page, totalPages);
  const sliced = filtered.slice((safePage - 1) * rowsPerPage, safePage * rowsPerPage);

  const handleSort = (col) => {
    const newDir =
      sortCol?.field === col.field && sortDir === "asc" ? "desc" : "asc";
    const newSort = { field: col.field, dir: newDir, sortBy: col.sortBy };
    setSortCol(newSort);
    setSortDir(newDir);
    if (onSortChange) onSortChange(newSort);
  };

  const handlePage = (p) => {
    setPage(Math.max(1, Math.min(p, totalPages)));
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Search + Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className={`flex flex-1 items-center gap-2 ${searchWidth} ${searchClassName}`}>
          <SearchInput
            value={searchQuery}
            onChange={(v) => {
              setSearchQuery(v);
              setPage(1);
              if (onFilterChange) onFilterChange(filtered.filter(() => false));
            }}
            placeholder={searchPlaceholder}
            size="sm"
          />
          {customActions}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <table className={`w-full text-left text-xs ${tableClassName}`}>
          <thead className={`bg-slate-50 ${headerClassName}`}>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.field}
                  className={`px-4 py-3 font-semibold text-slate-600 whitespace-nowrap ${col.className || ""}`}
                  style={{ width: col.width, minWidth: col.minWidth, textAlign: col.align || "left" }}
                >
                  {col.sortable ? (
                    <DefaultSort
                      col={col.field}
                      activeCol={sortCol?.field}
                      label={col.label}
                      onClick={() => handleSort(col)}
                    />
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sliced.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-8 text-center text-sm text-slate-400"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              sliced.map((row, idx) => (
                <tr
                  key={typeof row.id !== "undefined" ? row.id : idx}
                  className={`border-t border-slate-100 hover:bg-slate-50/50 transition-colors ${rowClassName}`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.field}
                      className={`px-4 py-2.5 text-slate-700 ${cellClassName || ""} ${col.className || ""}`}
                      style={{ textAlign: col.align || "left" }}
                    >
                      <div className="min-w-0">
                        {col.render
                          ? col.render(row[col.field], row)
                          : String(row[col.field] ?? "-")}
                      </div>
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
        <span>
          Showing <span className="font-semibold text-slate-700">{filtered.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1}</span>–
          <span className="font-semibold text-slate-700">{Math.min(safePage * rowsPerPage, filtered.length)}</span> of{" "}
          <span className="font-semibold text-slate-700">{filtered.length}</span>
        </span>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-400">Rows</span>
          <Select
            value={rowsPerPage}
            onChange={(v) => {
              setRowsPerPage(Number(v));
              setPage(1);
            }}
            options={rowsPerPageOptions.map((n) => ({
              value: n,
              label: String(n),
            }))}
            size="md"
          />
        </div>
        {totalPages > 1 && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => handlePage(1)}
              disabled={safePage === 1}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-[#00b4d8]/30 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] disabled:opacity-30 disabled:pointer-events-none transition-colors"
              aria-label="First page"
            >
              «
            </button>
            <button
              onClick={() => handlePage(safePage - 1)}
              disabled={safePage === 1}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-[#00b4d8]/30 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] disabled:opacity-30 disabled:pointer-events-none transition-colors"
              aria-label="Previous page"
            >
              ‹
            </button>

            {/* Smart page window */}
            {totalPages <= 7 ? (
              Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => handlePage(p)}
                  className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
                    p === safePage
                      ? "border-[#00b4d8] bg-[#00b4d8] text-white"
                      : "border-slate-200 text-slate-600 hover:border-[#00b4d8]/30 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8]"
                  }`}
                >
                  {p}
                </button>
              ))
            ) : (
              <>
                <button
                  onClick={() => handlePage(1)}
                  className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
                    safePage === 1
                      ? "border-[#00b4d8] bg-[#00b4d8] text-white"
                      : "border-slate-200 text-slate-600 hover:border-[#00b4d8]/30 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8]"
                  }`}
                >
                  1
                </button>
                {safePage > 3 && <span className="flex h-7 w-5 items-center justify-center text-slate-400">…</span>}
                
                {Array.from({ length: Math.min(3, totalPages - 2) }, (_, i) => {
                  const start = Math.max(2, safePage - 1);
                  return start + i;
                }).map((p) => {
                  if (p >= totalPages) return null;
                  return (
                    <button
                      key={p}
                      onClick={() => handlePage(p)}
                      className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
                        p === safePage
                          ? "border-[#00b4d8] bg-[#00b4d8] text-white"
                          : "border-slate-200 text-slate-600 hover:border-[#00b4d8]/30 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8]"
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
                
                {safePage < totalPages - 2 && (
                  <span className="flex h-7 w-5 items-center justify-center text-slate-400">…</span>
                )}
                <button
                  onClick={() => handlePage(totalPages)}
                  className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
                    safePage === totalPages
                      ? "border-[#00b4d8] bg-[#00b4d8] text-white"
                      : "border-slate-200 text-slate-600 hover:border-[#00b4d8]/30 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8]"
                  }`}
                >
                  {totalPages}
                </button>
              </>
            )}

            <button
              onClick={() => handlePage(safePage + 1)}
              disabled={safePage === totalPages}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-[#00b4d8]/30 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] disabled:opacity-30 disabled:pointer-events-none transition-colors"
              aria-label="Next page"
            >
              ›
            </button>
            <button
              onClick={() => handlePage(totalPages)}
              disabled={safePage === totalPages}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-[#00b4d8]/30 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] disabled:opacity-30 disabled:pointer-events-none transition-colors"
              aria-label="Last page"
            >
              »
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
