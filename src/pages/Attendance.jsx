import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Download,
  LogIn,
  LogOut,
  Timer,
  Users,
} from "lucide-react";
import Card from "../components/common/Card";
import SearchInput from "../components/common/SearchInput";
import Select from "../components/common/Select";
import {
  DASHBOARD_KEY,
  RECORDS_KEY,
  SYNC_EVENT,
  computeLiveDashboardStats,
  loadAttendanceRecords,
  loadDashboardRaw,
  notifyDashboardSync,
  todayKey,
} from "../components/common/ActiveSessionBanner";

const fmt12 = (d) =>
  d.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
const dur = (s) =>
  [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");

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
    gradient: "from-emerald-100 to-white",
  },
  purple: {
    text: "text-purple-600",
    bg: "bg-purple-100",
    border: "border-l-purple-500",
    gradient: "from-purple-100 to-white",
  },
  amber: {
    text: "text-amber-600",
    bg: "bg-amber-100",
    border: "border-l-amber-500",
    gradient: "from-amber-100 to-white",
  },
  blue: {
    text: "text-[#00b4d8]",
    bg: "bg-[#00b4d8]/10",
    border: "border-l-[#00b4d8]",
    gradient: "from-[#00b4d8]/20 to-white",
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

const buildAttendanceRows = (monthIndex, year, today, records) => {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const rows = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, monthIndex, day);
    const dateKey = date.toISOString().slice(0, 10);
    const record = records[dateKey];

    const status = getDayStatus(day, monthIndex, year, today);
    const dateStr = formatDate(day, monthIndex, year);

    let sessions = "0 total";
    let totalHours = "0:00:00";
    let breakTime = "0:00:00";

    if (record) {
      sessions = `${record.completedSessions} total`;
      totalHours = formatDuration(record.workedSeconds);
      breakTime = formatDuration(record.breakSeconds);
    }

    if (status === "Upcoming" || status === "Weekly Off") {
      rows.push([dateStr, "—", "—", "—", status]);
    } else if (status === "Absent") {
      rows.push([dateStr, "0 total", "0:00:00", "0:00:00", status]);
    } else if (status === "Half Day" || status === "Present" || status === "Active") {
      rows.push([dateStr, sessions, totalHours, breakTime, status]);
    } else {
      rows.push([dateStr, "—", "—", "—", "Unknown"]); // Fallback for unhandled statuses
    }
  }
  return rows;
};

function SummaryCard({ title, value, detail, icon: Icon, tone, customTone }) {
  const s = customTone || summaryTones[tone];
  return (
    <div className={`min-h-[7.5rem] rounded-2xl border border-slate-100 border-l-4 ${s.border} bg-gradient-to-r ${s.gradient} p-5`}>
      <div className="flex h-full items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="whitespace-nowrap text-sm font-medium text-slate-600">{title}</p>
          <p className={`mt-2 whitespace-nowrap font-mono text-2xl font-bold ${s.text}`}>{value}</p>
          <p className="mt-1 whitespace-nowrap text-[11px] text-slate-400">{detail}</p>
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${s.bg} ${s.text}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

export default function Attendance() {
  const today = useMemo(() => new Date(), []);
  const [now, setNow] = useState(new Date());
  const [tick, setTick] = useState(0);
  const [month, setMonth] = useState(today.getMonth());
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const year = today.getFullYear();

  const live = useMemo(() => computeLiveDashboardStats(now), [now, tick]);
  const records = useMemo(() => loadAttendanceRecords(), [tick, month]);

  const calendarDays = useMemo(
    () => getCalendarDays(month, year),
    [month, year],
  );
  const logRows = useMemo(
    () => buildAttendanceRows(month, year, today, records),
    [month, today, year, records],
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
    setMonth((current) => (current + direction + 12) % 12); // Keep month within 0-11 range
    setPage(1);
  };
  const showingFrom =
    filteredRows.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1;
  const showingTo = Math.min(safePage * rowsPerPage, filteredRows.length);
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
      setTick((t) => t + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fn = () => setTick((t) => t + 1);
    window.addEventListener(SYNC_EVENT, fn);
    return () => window.removeEventListener(SYNC_EVENT, fn);
  }, []);

  const handleCheckIn = () => {
    const d = new Date();
    const tk = todayKey();
    const prev = loadDashboardRaw() || {};
    if (prev.completedForDate === tk) return;
    const activities = Array.isArray(prev.activities) ? prev.activities : [];
    const act = {
      id: `in-${d.getTime()}`,
      type: "in",
      title: "Checked In",
      detail: fmt12(d),
      date: d.toISOString(),
    };
    localStorage.setItem(
      DASHBOARD_KEY,
      JSON.stringify({
        ...prev,
        status: "checked-in",
        checkInAt: d.toISOString(),
        breakStartedAt: null,
        breakSeconds: 0,
        completedSessions: Number(prev.completedSessions) || 0,
        activities: [act, ...activities],
        stateDate: tk,
        completedForDate: prev.completedForDate ?? null,
      }),
    );
    notifyDashboardSync();
    setTick((t) => t + 1);
  };

  const handleBreak = () => {
    const d = new Date();
    const prev = loadDashboardRaw();
    if (!prev || prev.completedForDate === todayKey()) return;
    let activities = Array.isArray(prev.activities) ? [...prev.activities] : [];
    const statusPrev = prev.status;
    const breakStart = prev.breakStartedAt ? new Date(prev.breakStartedAt) : null;
    let breakSecs = Number(prev.breakSeconds) || 0;

    if (statusPrev === "break") {
      const s = breakStart ? Math.max(0, Math.floor((d - breakStart) / 1000)) : 0;
      breakSecs += s;
      activities = [
        {
          id: `break-end-${d.getTime()}`,
          type: "break-end",
          title: "Break Ended",
          detail: `Duration ${dur(s)}`,
          date: d.toISOString(),
        },
        ...activities,
      ];
      localStorage.setItem(
        DASHBOARD_KEY,
        JSON.stringify({
          ...prev,
          status: "checked-in",
          breakStartedAt: null,
          breakSeconds: breakSecs,
          activities,
          stateDate: todayKey(),
        }),
      );
    } else if (statusPrev === "checked-in") {
      activities = [
        {
          id: `break-${d.getTime()}`,
          type: "break",
          title: "Break Started",
          detail: `at ${fmt12(d)}`,
          date: d.toISOString(),
        },
        ...activities,
      ];
      localStorage.setItem(
        DASHBOARD_KEY,
        JSON.stringify({
          ...prev,
          status: "break",
          breakStartedAt: d.toISOString(),
          activities,
          stateDate: todayKey(),
        }),
      );
    }
    notifyDashboardSync();
    setTick((t) => t + 1);
  };

  const handleEndDay = () => {
    const d = new Date();
    const prev = loadDashboardRaw();
    if (!prev?.checkInAt || prev.completedForDate === todayKey()) return;
    const checkInAt = new Date(prev.checkInAt);
    const statusPrev = prev.status;
    const breakStart = prev.breakStartedAt ? new Date(prev.breakStartedAt) : null;
    let breakSecs = Number(prev.breakSeconds) || 0;
    const fb =
      statusPrev === "break" && breakStart
        ? Math.max(0, Math.floor((d - breakStart) / 1000))
        : 0;
    const worked = Math.max(
      0,
      Math.floor((d - checkInAt) / 1000) - breakSecs - fb,
    );
    const breakTotal = breakSecs + fb;
    let activities = Array.isArray(prev.activities) ? [...prev.activities] : [];
    activities = [
      {
        id: `out-${d.getTime()}`,
        type: "out",
        title: "Checked Out",
        detail: `${fmt12(d)} · ${dur(worked)}`,
        date: d.toISOString(),
      },
      ...activities,
    ];
    const key = todayKey(d);
    try {
      const raw = localStorage.getItem(RECORDS_KEY);
      const records = raw ? JSON.parse(raw) : {};
      records[key] = {
        completedSessions: (Number(prev.completedSessions) || 0) + 1,
        workedSeconds: worked,
        breakSeconds: breakTotal,
      };
      localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
    } catch {
      /* ignore */
    }
    localStorage.setItem(
      DASHBOARD_KEY,
      JSON.stringify({
        ...prev,
        status: "ended",
        checkInAt: null,
        breakStartedAt: null,
        breakSeconds: breakTotal,
        completedSessions: (Number(prev.completedSessions) || 0) + 1,
        activities,
        stateDate: key,
        completedForDate: key,
      }),
    );
    notifyDashboardSync();
    setTick((t) => t + 1);
  };

  const status = live.status;
  const statusLabel =
    live.dayCompleted
      ? "Day complete"
      : status === "checked-in"
        ? "Active"
        : status === "break"
          ? "On Break"
          : "Ready";
  const statusDetail =
    live.dayCompleted
      ? "Attendance locked for today"
      : status === "checked-in"
        ? "Currently checked in"
        : status === "break"
          ? "Currently on break"
          : "Ready to check in";

  const statusCardTone = live.dayCompleted
    ? { text: "text-slate-600", bg: "bg-slate-100", border: "border-l-slate-400", gradient: "from-slate-100 to-white" }
    : status === "checked-in"
      ? { text: "text-emerald-600", bg: "bg-emerald-100", border: "border-l-emerald-500", gradient: "from-emerald-100 to-white" }
      : status === "break"
        ? { text: "text-amber-600", bg: "bg-amber-100", border: "border-l-amber-500", gradient: "from-amber-100 to-white" }
        : { text: "text-[#00b4d8]", bg: "bg-[#00b4d8]/10", border: "border-l-[#00b4d8]", gradient: "from-[#00b4d8]/20 to-white" };
  const checkInAt = live.checkInAt;

  return (
    <div className="animate-fade-in space-y-5 pb-6">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
        My Attendance
      </h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Today's Hours"
          value={formatDuration(live.workingSecondsToday)}
          detail="Total worked time"
          icon={Timer}
          tone="green"
        />
        <SummaryCard
          title="Sessions Today"
          value={String(live.sessionsToday)}
          detail="Sessions for today"
          icon={Users}
          tone="purple"
        />
        <SummaryCard
          title="Break Time"
          value={formatDuration(live.breakSecondsToday)}
          detail="Total break time"
          icon={Coffee}
          tone="amber"
        />
        <SummaryCard
          title="Attendance Status"
          value={statusLabel}
          detail={statusDetail}
          icon={Clock}
          tone="blue"
          customTone={statusCardTone}
        />
      </div>

      <Card
        accent="emerald"
        className="bg-gradient-to-br from-slate-50/95 to-white"
      >
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="flex items-center gap-3 text-lg font-semibold text-slate-900">
            <Timer size={20} className="text-[#00b4d8]" />
            Quick actions
          </h2>
          <span
            className={`flex items-center gap-2 whitespace-nowrap text-sm font-semibold ${live.dayCompleted
              ? "text-slate-500"
              : status === "checked-in"
                ? "text-emerald-600"
                : status === "break"
                  ? "text-amber-600"
                  : "text-slate-500"
              }`}
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${live.dayCompleted
                ? "bg-slate-400"
                : status === "checked-in"
                  ? "bg-emerald-500"
                  : status === "break"
                    ? "bg-amber-500"
                    : "bg-slate-300"
                }`}
            />
            {statusLabel}
          </span>
        </div>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#00b4d8]/10 text-[#00b4d8]">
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
              <p className="font-mono text-sm text-slate-600">{formatTime(now)}</p>
              <p className="text-sm text-slate-500">
                {checkInAt && !live.dayCompleted
                  ? `Checked in at ${formatTime(checkInAt)}`
                  : live.dayCompleted
                    ? "No more actions today"
                    : "Not checked in yet"}
              </p>
            </div>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:min-w-[12rem]">
            {!live.dayCompleted &&
              status !== "checked-in" &&
              status !== "break" && (
                <button
                  type="button"
                  onClick={handleCheckIn}
                  className="flex h-11 items-center justify-center gap-2 rounded-lg bg-green-600 px-3 text-sm font-bold text-white transition-colors hover:bg-green-700"
                >
                  <LogIn size={16} /> Check In
                </button>
              )}
            {!live.dayCompleted &&
              (status === "checked-in" || status === "break") && (
                <>
                  <button
                    type="button"
                    onClick={handleBreak}
                    className="flex h-11 items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 text-sm font-bold text-white transition-colors hover:bg-amber-600"
                  >
                    <Coffee size={16} />
                    {status === "break" ? "End Break" : "Start Break"}
                  </button>
                  <button
                    type="button"
                    onClick={handleEndDay}
                    className="flex h-11 items-center justify-center gap-2 rounded-xl bg-red-500 px-6 text-sm font-bold text-white transition-colors hover:bg-red-600"
                  >
                    <LogOut size={16} /> End of Day
                  </button>
                </>
              )}
            {live.dayCompleted && (
              <p className="rounded-xl bg-slate-100 px-4 py-3 text-center text-xs font-medium text-slate-600">
                Day completed — see you tomorrow.
              </p>
            )}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[440px_minmax(0,1fr)] xl:items-start">
        <Card className="min-h-[300px] pb-3">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Attendance &amp;</h2>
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
          <div className="mb-3 grid grid-cols-7 gap-1.5 text-center text-sm text-slate-600">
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
          <div className="mt-2.5 grid grid-cols-3 gap-x-2 gap-y-1 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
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

        <Card>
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
          <div className="overflow-hidden rounded-xl border border-slate-200/80">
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
                  className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${p === safePage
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
