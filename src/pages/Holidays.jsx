import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ArrowDownUp,
  Clock,
  Filter,
  Sun,
} from "lucide-react";
import Card from "../components/common/Card";
import SearchInput from "../components/common/SearchInput";
import Select from "../components/common/Select";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const holidayData = {
  2025: [
    ["14/01/2025", "Makar Sankranti"],
    ["26/01/2025", "Republic Day"],
    ["14/03/2025", "Holi"],
    ["15/08/2025", "Independence Day"],
    ["16/08/2025", "Janmashtami"],
    ["27/08/2025", "Samvatsari/Ganesh Chaturthi"],
    ["02/10/2025", "Gandhi Jayanti/Dussehra"],
    ["21/10/2025", "Diwali"],
    ["22/10/2025", "New Year"],
    ["25/12/2025", "Christmas"],
  ],
  2026: [
    ["14/01/2026", "Makar Sankranti"],
    ["15/01/2026", "Makar Sankranti", "Second Day"],
    ["26/01/2026", "Republic Day"],
    ["04/03/2026", "Holi"],
    ["16/07/2026", "Jagannath Rath Yatra"],
    ["15/08/2026", "Independence Day"],
    ["28/08/2026", "Raksha Bandhan"],
    ["04/09/2026", "Janmashtami"],
    [
      "12/09/2026",
      "Mahaveer Janamvanchan",
      "Swipe with other religion holiday",
    ],
    ["15/09/2026", "Samvatsari/Ganesh Chaturthi"],
    ["02/10/2026", "Gandhi Jayanti"],
    ["20/10/2026", "Dussehra"],
    ["08/11/2026", "Diwali"],
    ["09/11/2026", "New Year"],
    ["25/12/2026", "Christmas"],
  ],
  2027: [
    ["14/01/2027", "Makar Sankranti"],
    ["26/01/2027", "Republic Day"],
    ["22/03/2027", "Holi"],
    ["15/08/2027", "Independence Day"],
    ["26/08/2027", "Raksha Bandhan"],
    ["30/08/2027", "Janmashtami"],
    ["04/09/2027", "Samvatsari"],
    ["02/10/2027", "Gandhi Jayanti"],
    ["11/10/2027", "Dussehra"],
    ["29/10/2027", "Diwali"],
    ["30/10/2027", "New Year"],
    ["25/12/2027", "Christmas"],
  ],
};

const toDate = (s) => {
  const [d, m, y] = s.split("/").map(Number);
  return new Date(y, m - 1, d);
};
const fmtDate = (d) =>
  `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
const getCalDays = (m, y) => {
  const first = new Date(y, m, 1).getDay();
  const dim = new Date(y, m + 1, 0).getDate();
  return [
    ...Array(first).fill(null),
    ...Array.from({ length: dim }, (_, i) => i + 1),
  ];
};

const statCardTones = {
  blue: {
    text: "text-[#00b4d8]",
    iconBg: "bg-[#00b4d8]/10",
    border: "border-l-[#00b4d8]",
    cardBg: "bg-gradient-to-r from-[#00b4d8]/10 via-[#00b4d8]/5 to-white",
  },
  amber: {
    text: "text-amber-600",
    iconBg: "bg-amber-100",
    border: "border-l-amber-500",
    cardBg: "bg-gradient-to-r from-amber-100 via-amber-50 to-white",
  },
  emerald: {
    text: "text-emerald-600",
    iconBg: "bg-emerald-100",
    border: "border-l-emerald-500",
    cardBg: "bg-gradient-to-r from-emerald-100 via-emerald-50 to-white",
  },
  cyan: {
    text: "text-cyan-600",
    iconBg: "bg-cyan-100",
    border: "border-l-cyan-500",
    cardBg: "bg-gradient-to-r from-cyan-100 via-cyan-50 to-white",
  },
};

function StatCard({ title, value, detail, icon: Icon, tone }) {
  const styles = statCardTones[tone];
  return (
    <Card
      className={`min-h-[100px] border border-slate-200 border-l-4 ${styles.border} ${styles.cardBg}`}
    >
      <div className="flex h-full items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="whitespace-nowrap text-sm font-medium text-slate-600">
            {title}
          </p>
          <p
            className={`mt-2 whitespace-nowrap font-mono text-2xl font-bold ${styles.text}`}
          >
            {value}
          </p>
          <p className="mt-1 whitespace-nowrap text-[11px] text-slate-400">
            {detail}
          </p>
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${styles.iconBg} ${styles.text}`}
        >
          <Icon size={22} />
        </div>
      </div>
    </Card>
  );
}

export default function Holidays() {
  const current = new Date();
  const [year, setYear] = useState(
    current.getFullYear() < 2025 || current.getFullYear() > 2027
      ? 2026
      : current.getFullYear(),
  );
  const [month, setMonth] = useState(current.getMonth());
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filterActive, setFilterActive] = useState(false);
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState("asc");

  const holidays = useMemo(() => holidayData[year] ?? [], [year]);
  const monthDays = useMemo(() => getCalDays(month, year), [month, year]);
  const holidaySet = useMemo(
    () => new Set(holidays.map(([d]) => d)),
    [holidays],
  );

  const rows = useMemo(() => {
    let list = holidays
      .map(([date, name, note]) => ({
        date,
        name,
        note,
        day: toDate(date).toLocaleDateString("en-US", { weekday: "long" }),
      }))
      .filter((item) =>
        `${item.date} ${item.day} ${item.name} ${item.note ?? ""}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      );

    if (sortCol) {
      list.sort((a, b) => {
        let av = a[sortCol] ?? "";
        let bv = b[sortCol] ?? "";

        if (sortCol === "date") {
          av = toDate(av);
          bv = toDate(bv);
        } else {
          av = String(av).toLowerCase();
          bv = String(bv).toLowerCase();
        }

        if (av < bv) return sortDir === "asc" ? -1 : 1;
        if (av > bv) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
    }
    return list;
  }, [holidays, query, sortCol, sortDir]);

  const totalPages = Math.max(1, Math.ceil(rows.length / rowsPerPage));
  const safePage = Math.min(page, totalPages);
  const visible = rows.slice(
    (safePage - 1) * rowsPerPage,
    safePage * rowsPerPage,
  );

  const totalMonthDays = new Date(year, month + 1, 0).getDate();
  const sundays = monthDays.filter(
    (d) => d && new Date(year, month, d).getDay() === 0,
  ).length;
  const publicInMonth = holidays.filter(
    ([d]) => toDate(d).getMonth() === month,
  ).length;

  const moveMonth = (dir) => {
    const next = new Date(year, month + dir, 1);
    const ny = Math.min(2027, Math.max(2025, next.getFullYear()));
    setYear(ny);
    setMonth(ny === next.getFullYear() ? next.getMonth() : month);
    setPage(1);
  };

  const handleSort = (col) => {
    if (sortCol === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortCol(col);
      setSortDir("asc");
    }
    setPage(1);
  };

  const renderThBtn = (col, label) => (
    <button
      onClick={() => handleSort(col)}
      className="flex w-full items-center justify-center gap-1 font-semibold text-slate-600 focus:outline-none"
    >
      {label}
      <ArrowDownUp
        size={13}
        className={sortCol === col ? "text-[#00b4d8]" : "text-slate-400"}
      />
    </button>
  );

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Public Holidays
        </h1>
        <p className="text-xs text-slate-400">
          View holidays and working day info for planning
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          title="Total Month Days"
          value={totalMonthDays}
          detail={`${MONTHS[month]} ${year}`}
          icon={CalendarDays}
          tone="blue"
        />
        <StatCard
          title="Total Holidays"
          value={sundays + publicInMonth}
          detail={`${publicInMonth} public + ${sundays} Sundays`}
          icon={CalendarDays}
          tone="amber"
        />
        <StatCard
          title="Working Days"
          value={totalMonthDays - sundays - publicInMonth}
          detail="Available for work"
          icon={Clock}
          tone="emerald"
        />
        <StatCard
          title="Public Holidays"
          value={publicInMonth}
          detail="Official holidays"
          icon={Sun}
          tone="cyan"
        />
      </div>

      {/* Calendar + Table */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[440px_minmax(0,1fr)]">
        {/* Calendar */}
        <Card className="min-h-[480px] border border-slate-200">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              {MONTHS[month]} {year}
            </h2>
            <div className="flex items-center gap-1">
              <button
                onClick={() => moveMonth(-1)}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] hover:border-[#00b4d8]/30 transition-colors"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="w-16 text-center text-sm font-bold text-slate-700">
                Today
              </span>
              <button
                onClick={() => moveMonth(1)}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] hover:border-[#00b4d8]/30 transition-colors"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-sm text-slate-600">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d}>{d}</div>
            ))}
            {monthDays.map((day, i) => {
              const dateText = day ? fmtDate(new Date(year, month, day)) : "";
              const isSun = day && new Date(year, month, day).getDay() === 0;
              const isPub = holidaySet.has(dateText);
              const isToday =
                day &&
                current.getDate() === day &&
                current.getMonth() === month &&
                current.getFullYear() === year;
              return (
                <div
                  key={i}
                  className={`flex h-7 items-center justify-center rounded-md border text-xs transition-all ${
                    !day
                      ? "border-transparent"
                      : isPub
                        ? "border-green-200 bg-green-100 text-green-800 font-bold"
                        : isSun
                          ? "border-rose-200 bg-rose-100 text-rose-600"
                          : isToday
                            ? "border-[#00b4d8]/50 bg-[#00b4d8]/20 text-[#00b4d8] font-bold"
                            : "border-slate-100 bg-white text-slate-600"
                  }`}
                >
                  {day}
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex gap-4 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-2.5 rounded border border-green-300 bg-green-100" />
              Holiday
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded border border-rose-300 bg-rose-100" />
              Sunday
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded border border-[#00b4d8]/50 bg-[#00b4d8]/20" />
              Today
            </span>
          </div>
        </Card>

        {/* Table */}
        <Card className="border border-slate-200">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 whitespace-nowrap">
              <CalendarDays size={18} className="text-slate-900" />
              <span>Public Holidays</span>
              <span className="text-slate-900">—</span>
              <span className="font-bold text-slate-900">{year}</span>
            </h2>
            <div className="w-24">
              <Select
                value={year}
                onChange={(v) => {
                  setYear(Number(v));
                  setPage(1);
                }}
                size="md"
                className="h-10 border-slate-200 rounded-lg"
                options={[2025, 2026, 2027].map((y) => ({
                  value: y,
                  label: String(y),
                }))}
              />
            </div>
          </div>

          <div className="mb-3 flex items-center justify-between">
            <SearchInput
              value={query}
              onChange={(value) => {
                setQuery(value);
                setPage(1);
              }}
              placeholder="Search holidays..."
              className="max-w-xs border-slate-150 bg-slate-50 shadow-none"
              inputClassName="text-xs text-slate-700 placeholder:text-gray-600"
            />
            <button
              onClick={() => setFilterActive(!filterActive)}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-all ${
                filterActive
                  ? "border-[#00b4d8] bg-[#00b4d8]/10 text-[#00b4d8] ring-2 ring-[#00b4d8]/20"
                  : "border-slate-200 text-slate-500 hover:border-[#00b4d8] hover:bg-[#00b4d8]/5 hover:text-[#00b4d8] hover:ring-2 hover:ring-[#00b4d8]/20"
              }`}
            >
              <Filter size={15} />
            </button>
          </div>

          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-center text-xs">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-2 font-semibold text-slate-600">
                    {renderThBtn("date", "Date")}
                  </th>
                  <th className="px-4 py-2 font-semibold text-slate-600">
                    {renderThBtn("day", "Day")}
                  </th>
                  <th className="px-4 py-2 font-semibold text-slate-600">
                    {renderThBtn("name", "Holiday")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((h) => (
                  <tr
                    key={`${h.date}-${h.name}`}
                    className="border-t border-slate-100 transition-colors"
                  >
                    <td className="px-4 py-2 font-semibold text-[#00b4d8]">
                      {h.date}
                    </td>
                    <td className="px-4 py-2 text-slate-600">{h.day}</td>
                    <td className="px-4 py-2">
                      <p className="font-semibold text-slate-800">{h.name}</p>
                      {h.note && (
                        <p className="text-[11px] text-slate-400">{h.note}</p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing {rows.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1}
              –{Math.min(safePage * rowsPerPage, rows.length)} of {rows.length}
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Pages</span>
              <Select
                value={rowsPerPage}
                onChange={(v) => {
                  setRowsPerPage(Number(v));
                  setPage(1);
                }}
                options={[10, 15, 20].map((n) => ({
                  value: n,
                  label: String(n),
                }))}
              />
              <button
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] disabled:opacity-40 transition-colors"
                disabled={safePage === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={13} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
                    p === safePage
                      ? "border-[#00b4d8] bg-[#00b4d8] text-white"
                      : "border-slate-200 text-slate-600 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8]"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] disabled:opacity-40 transition-colors"
                disabled={safePage === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
