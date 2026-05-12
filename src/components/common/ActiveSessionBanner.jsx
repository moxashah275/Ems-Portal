import { AlertTriangle } from "lucide-react";

export const DASHBOARD_KEY = "dashboardAttendance";
export const RECORDS_KEY = "ems_attendance_records";

export const SYNC_EVENT = "ems-dashboard-sync";

export function todayKey(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

export function loadDashboardRaw() {
  try {
    const raw = localStorage.getItem(DASHBOARD_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function loadAttendanceRecords() {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    const records = raw ? JSON.parse(raw) : {};
    for (const dateKey in records) {
      const record = records[dateKey];
      if (record.checkInAt) record.checkInAt = new Date(record.checkInAt);
      if (record.breakStartedAt) record.breakStartedAt = new Date(record.breakStartedAt);
      if (record.activities) {
        record.activities = record.activities.map((act) => ({
          ...act,
          date: act.date ? new Date(act.date) : new Date(),
        }));
      }
    }
    return records;
  } catch {
    return {};
  }
}

function parseIso(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function computeLiveDashboardStats(now = new Date()) {
  const data = loadDashboardRaw();
  const tKey = todayKey(now);
  if (!data) {
    return {
      status: "idle",
      dayCompleted: false,
      checkInAt: null,
      breakStart: null,
      breakSecs: 0,
      sessions: 0,
      activeSecs: 0,
      curBreakSecs: 0,
      workingSecondsToday: 0,
      breakSecondsToday: 0,
      sessionsToday: 0,
    };
  }

  const dayCompleted = data.completedForDate === tKey;

  let status = data.status || "idle";
  let checkInAt = parseIso(data.checkInAt);
  let breakStart = parseIso(data.breakStartedAt);
  let breakSecs = Number(data.breakSeconds) || 0;
  let sessions = Number(data.completedSessions) || 0;

  if (dayCompleted) {
    status = "ended";
    checkInAt = null;
    breakStart = null;
  }

  const record = loadAttendanceRecords()[tKey];
  let workingSecondsToday = 0;
  let breakSecondsToday = 0;
  let sessionsToday = 0;

  let activeSecs = 0;
  let curBreakSecs = 0;

  if (!dayCompleted && checkInAt && (status === "checked-in" || status === "break")) {
    const total = Math.max(0, Math.floor((now - checkInAt) / 1000));
    curBreakSecs =
      status === "break" && breakStart
        ? Math.max(0, Math.floor((now - breakStart) / 1000))
        : 0;
    activeSecs = Math.max(0, total - breakSecs - curBreakSecs);
    workingSecondsToday = activeSecs;
    breakSecondsToday = breakSecs + curBreakSecs;
    sessionsToday = 1;
  } else if (record) {
    workingSecondsToday = record.workedSeconds ?? 0;
    breakSecondsToday = record.breakSeconds ?? 0;
    sessionsToday = record.completedSessions ?? 0;
  }

  return {
    status,
    dayCompleted,
    checkInAt,
    breakStart,
    breakSecs,
    sessions,
    activeSecs,
    curBreakSecs,
    workingSecondsToday,
    breakSecondsToday,
    sessionsToday,
  };
}

export function isActiveSessionForBanner(now = new Date()) {
  const s = computeLiveDashboardStats(now);
  return !s.dayCompleted && (s.status === "checked-in" || s.status === "break");
}

export function notifyDashboardSync() {
  window.dispatchEvent(new CustomEvent(SYNC_EVENT));
}

export default function ActiveSessionBanner({ className = "" }) {
  return (
    <div
      className={`flex items-center gap-3 border-b border-red-200 bg-gradient-to-r from-red-50 via-red-50/90 to-amber-50/40 px-4 py-2.5 text-red-900 shadow-sm sm:px-6 ${className}`}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600 shadow-sm ring-1 ring-red-200/80">
        <AlertTriangle size={16} className="shrink-0" />
      </div>
      <p className="text-sm leading-snug">
        <span className="font-semibold text-red-800">Active session</span>
        <span className="text-red-700/90">
          {" "}
          — You are currently checked in. Please end your day before closing the browser.
        </span>
      </p>
    </div>
  );
}
