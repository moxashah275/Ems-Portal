import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Download,
  Timer,
  UserRound,
  Users,
} from "lucide-react";
import Card from "../components/common/Card";
import SearchInput from "../components/common/SearchInput";
import Select from "../components/common/Select";

const months = [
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

const summaryTones = {
  green: {
    text: "text-emerald-600",
    bg: "bg-emerald-100",
    border: "border-l-emerald-500",
    card: "bg-gradient-to-r from-emerald-100 via-emerald-50 to-white",
  },
  purple: {
    text: "text-purple-600",
    bg: "bg-purple-100",
    border: "border-l-purple-500",
    card: "bg-gradient-to-r from-purple-100 via-purple-50 to-white",
  },
  amber: {
    text: "text-amber-600",
    bg: "bg-amber-100",
    border: "border-l-amber-500",
    card: "bg-gradient-to-r from-amber-100 via-amber-50 to-white",
  },
  blue: {
    text: "text-[#00b4d8]",
    bg: "bg-[#00b4d8]/10",
    border: "border-l-[#00b4d8]",
    card: "bg-gradient-to-r from-[#00b4d8]/10 via-[#00b4d8]/5 to-white",
  },
};

const statusClasses = {
  Active: "bg-blue-600 text-white",
  Present: "bg-green-100 text-green-700",
  "Half Day": "bg-yellow-100 text-yellow-700",
  "Weekly Off": "bg-slate-100 text-slate-600",
  Absent: "bg-rose-100 text-rose-700",
  Upcoming: "bg-slate-50 text-slate-500",
};

const calendarTones = {
  present: "bg-emerald-100 text-emerald-700 border-emerald-200",
  late: "bg-orange-100 text-orange-700 border-orange-200",
  half: "bg-amber-100 text-amber-700 border-amber-200",
  absent: "bg-rose-100 text-rose-700 border-rose-200",
  audit: "bg-violet-100 text-violet-700 border-violet-200",
  holiday: "bg-slate-200 text-slate-600 border-slate-200",
  approved: "bg-cyan-100 text-cyan-700 border-cyan-200",
  pending: "bg-indigo-100 text-indigo-700 border-indigo-200",
  rejected: "bg-pink-100 text-pink-700 border-pink-200",
};

const legendItems = [
  ["Present", calendarTones.present],
  ["Late", calendarTones.late],
  ["Half-day", calendarTones.half],
  ["Absent", calendarTones.absent],
  ["On Audit", calendarTones.audit],
  ["Public Holiday", calendarTones.holiday],
  ["Approved Leave", calendarTones.approved],
  ["Pending Leave", calendarTones.pending],
  ["Rejected Leave", calendarTones.rejected],
];

const formatDuration = (seconds) => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return [hrs, mins, secs]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
};

const formatTime = (date) =>
  date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });

const getCalendarDays = (monthIndex, year) => {
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  return [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
};

const getDayStatus = (day, monthIndex, year, today) => {
  if (!day) return "empty";
  const date = new Date(year, monthIndex, day);
  if (date > today) return "Upcoming";
  if (date.getDay() === 0) return "Weekly Off";
  if (date.getDay() === 6) return "Half Day";
  if (day === 2) return "Half Day";
  return "Present";
};

const dayTone = (day, monthIndex, year, today) => {
  if (!day) return "";
  const status = getDayStatus(day, monthIndex, year, today);
  const isToday =
    day === today.getDate() &&
    monthIndex === today.getMonth() &&
    year === today.getFullYear();
  if (status === "Upcoming")
    return "bg-white text-slate-400 border-transparent";
  if (status === "Weekly Off")
    return isToday
      ? `${calendarTones.holiday} !border-slate-500 !border-2`
      : calendarTones.holiday;
  if (status === "Absent")
    return isToday
      ? `${calendarTones.absent} !border-rose-500 !border-2`
      : calendarTones.absent;
  if (status === "Half Day")
    return isToday
      ? `${calendarTones.half} !border-amber-500 !border-2`
      : calendarTones.half;
  return isToday
    ? `${calendarTones.present} !border-emerald-600 !border-2`
    : calendarTones.present;
};

const formatDate = (day, monthIndex, year) =>
  `${String(day).padStart(2, "0")}/${String(monthIndex + 1).padStart(2, "0")}/${year}`;

const buildAttendanceRows = (monthIndex, year, today) => {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  return Array.from({ length: daysInMonth }, (_, index) => index + 1).map(
    (day) => {
      const status = getDayStatus(day, monthIndex, year, today);
      const dateStr = formatDate(day, monthIndex, year);
      if (status === "Upcoming") return [dateStr, "—", "—", "—", status];
      if (status === "Weekly Off") return [dateStr, "—", "—", "—", status];
      if (status === "Absent")
        return [dateStr, "0 total", "0:00:00", "0:00:00", status];
      if (status === "Half Day")
        return [dateStr, "1 total  1 done", "05:30:00", "0:00:00", status];
      if (status === "Approved Leave")
        return [dateStr, "0 total", "0:00:00", "0:00:00", "Present"];
      if (
        day === today.getDate() &&
        monthIndex === today.getMonth() &&
        year === today.getFullYear()
      ) {
        return [dateStr, "2 total  2 done", "08:00:00", "0:30:00", "Present"];
      }
      // Past present days — fixed 8h work
      const brk = `0:${String(30 + (day % 20)).padStart(2, "0")}:00`;
      return [dateStr, "2 total  2 done", "08:00:00", brk, "Present"];
    },
  );
};

function SummaryCard({ title, value, detail, icon: Icon, tone }) {
  const styles = summaryTones[tone];
  return (
    <Card
      className={`min-h-[100px] border border-slate-200 border-l-4 ${styles.border} ${styles.card}`}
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
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${styles.bg} ${styles.text}`}
        >
          <Icon size={22} />
        </div>
      </div>
    </Card>
  );
}

export default function Attendance() {
  const today = useMemo(() => new Date(), []);
  const [now, setNow] = useState(new Date());
  const [month, setMonth] = useState(today.getMonth());
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const year = today.getFullYear();
  const checkInAt = useMemo(
    () => new Date(year, today.getMonth(), today.getDate(), 14, 57, 46),
    [today, year],
  );
  const breakSeconds = 56 * 60 + 12;
  const workingSeconds = Math.max(
    0,
    Math.floor((now - checkInAt) / 1000) - breakSeconds,
  );
  const calendarDays = useMemo(
    () => getCalendarDays(month, year),
    [month, year],
  );
  const logRows = useMemo(
    () => buildAttendanceRows(month, year, today),
    [month, today, year],
  );
  const filteredRows = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return logRows;
    return logRows.filter((row) =>
      row.join(" ").toLowerCase().includes(search),
    );
  }, [logRows, query]);
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / rowsPerPage));
  const safePage = Math.min(page, totalPages);
  const visibleRows = filteredRows.slice(
    (safePage - 1) * rowsPerPage,
    safePage * rowsPerPage,
  );
  const moveMonth = (direction) => {
    setMonth((current) => (current + direction + 12) % 12);
    setPage(1);
  };
  const showingFrom =
    filteredRows.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1;
  const showingTo = Math.min(safePage * rowsPerPage, filteredRows.length);
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-4 pb-6">
      <h1 className="text-2xl font-bold text-slate-900">My Attendance</h1>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
        <SummaryCard
          title="Today's Hours"
          value={formatDuration(workingSeconds)}
          detail="Live working time"
          icon={Timer}
          tone="green"
        />
        <SummaryCard
          title="Sessions Today"
          value="2"
          detail="1 completed"
          icon={Users}
          tone="purple"
        />
        <SummaryCard
          title="Break Time"
          value={formatDuration(breakSeconds)}
          detail="Today's total break time"
          icon={Coffee}
          tone="amber"
        />
        <SummaryCard
          title="Attendance Status"
          value="Active"
          detail="Currently checked in"
          icon={Clock}
          tone="blue"
        />
      </div>

      <Card className="border border-slate-200 border-l-4 border-l-green-600 bg-gradient-to-r from-green-50/80 via-green-50/30 to-white">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="flex items-center gap-3 text-xl font-semibold text-slate-900">
            <Timer size={22} />
            Quick Actions
          </h2>
          <span className="flex items-center gap-2 whitespace-nowrap text-sm font-semibold text-green-600">
            <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
            Active Session
          </span>
        </div>
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-600">
              <Clock size={22} />
            </div>
            <div>
              <p className="font-semibold text-slate-900">
                {now.toLocaleDateString("en-US", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </p>
              <p className="text-slate-600">{formatTime(now)}</p>
              <p className="text-sm text-slate-500">
                Last check-in: {formatTime(checkInAt)}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button className="flex h-11 items-center gap-3 whitespace-nowrap rounded-lg bg-amber-600 px-6 font-semibold text-white hover:bg-amber-700">
              <Coffee size={17} />
              Start Break
            </button>
            <button className="flex h-11 items-center gap-3 whitespace-nowrap rounded-lg bg-red-600 px-6 font-semibold text-white hover:bg-red-700">
              <UserRound size={17} />
              End of Day
            </button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[440px_minmax(0,1fr)]">
        <Card className="border border-slate-200">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Attendance &</h2>
              <h2 className="text-lg font-bold text-slate-900">
                Holiday Calendar
              </h2>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => moveMonth(-1)}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] hover:border-[#00b4d8]/30 transition-colors"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="w-28 text-center text-sm font-bold text-slate-700">
                {months[month]} {year}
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
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day}>{day}</div>
            ))}
            {calendarDays.map((day, index) => {
              const base = day ? dayTone(day, month, year, today) : "";
              return (
                <div
                  key={`${day}-${index}`}
                  className={`relative flex h-7 items-center justify-center rounded-md border text-xs transition-all cursor-pointer overflow-hidden
                    ${day ? base : "border-transparent"}`}
                >
                  {day && (
                    <span className="absolute inset-0 bg-white opacity-0 hover:opacity-20 transition-opacity" />
                  )}
                  {day}
                </div>
              );
            })}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-x-2 gap-y-1.5 text-xs">
            {legendItems.map(([item, tone]) => (
              <span
                key={item}
                className="flex items-center gap-1.5 whitespace-nowrap"
              >
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded border ${tone}`}
                />
                {item}
              </span>
            ))}
          </div>
        </Card>

        <Card className="border border-slate-200">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 whitespace-nowrap">
              <CalendarDays size={18} />
              Attendance Log
            </h2>
            <div className="flex items-center gap-1">
              <button
                onClick={() => moveMonth(-1)}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] hover:border-[#00b4d8]/30 transition-colors"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="w-28 text-center text-sm font-bold text-slate-700">
                {months[month]} {year}
              </span>
              <button
                onClick={() => moveMonth(1)}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] hover:border-[#00b4d8]/30 transition-colors"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
          <div className="mb-3 flex items-center justify-between gap-4">
            <SearchInput
              value={query}
              onChange={(value) => {
                setQuery(value);
                setPage(1);
              }}
              className="max-w-xs shadow-none"
              inputClassName="text-sm text-slate-700 placeholder:text-slate-500"
            />
            <button className="rounded-lg border border-slate-200 p-3 text-blue-700 hover:bg-blue-100">
              <Download size={18} />
            </button>
          </div>
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50">
                <tr>
                  <th className="w-10 px-4 py-3 font-semibold text-slate-600">
                    Sr
                  </th>
                  <th className="w-28 px-4 py-3 font-semibold text-slate-600">
                    Date
                  </th>
                  <th className="w-36 px-4 py-3 font-semibold text-slate-600">
                    Sessions
                  </th>
                  <th className="w-24 px-4 py-3 font-semibold text-slate-600">
                    Total Hours
                  </th>
                  <th className="w-24 px-4 py-3 font-semibold text-slate-600">
                    Break Time
                  </th>
                  <th className="w-24 px-4 py-3 font-semibold text-slate-600">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row, index) => (
                  <tr
                    key={row[0]}
                    className="border-t border-slate-100 hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-4 py-2.5 text-slate-400">
                      {(safePage - 1) * rowsPerPage + index + 1}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-[#00b4d8]">
                      {row[0]}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">{row[1]}</td>
                    <td className="px-4 py-2.5 font-mono text-slate-700">
                      {row[2]}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-red-500">
                      {row[3]}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusClasses[row[4]]}`}
                      >
                        {row[4]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 text-xs text-slate-500">
            <span>
              Showing {showingFrom}–{showingTo} of {filteredRows.length}
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-400">Pages</span>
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
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] hover:border-[#00b4d8]/30 disabled:opacity-40 transition-colors"
                disabled={safePage === 1}
                onClick={() => setPage((c) => Math.max(1, c - 1))}
              >
                <ChevronLeft size={14} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
                    p === safePage
                      ? "border-[#00b4d8] bg-[#00b4d8] text-white"
                      : "border-slate-200 text-slate-600 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] hover:border-[#00b4d8]/30"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] hover:border-[#00b4d8]/30 disabled:opacity-40 transition-colors"
                disabled={safePage === totalPages}
                onClick={() => setPage((c) => Math.min(totalPages, c + 1))}
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
