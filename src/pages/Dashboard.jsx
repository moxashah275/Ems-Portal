import { memo, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Clock,
  Coffee,
  LogIn,
  LogOut,
  Megaphone,
  Plus,
  Timer,
  X,
} from "lucide-react";
import Card from "../components/common/Card";
import Select from "../components/common/Select";

const BASE_TOTAL_MINUTES = 0;
const PRESENT_DAYS = 0;
const HALF_DAYS = 0;
const ABSENT_DAYS = 0;
const WEEKLY = [
  { day: "Mon", h: 8.5 },
  { day: "Tue", h: 7.2 },
  { day: "Wed", h: 9.0 },
  { day: "Thu", h: 6.8 },
  { day: "Fri", h: 8.1 },
  { day: "Sat", h: 4.0 },
];

const INIT_ANNOUNCEMENTS = [];

const fmt = (d) =>
  d.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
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
const fmtH = (m) => `${Math.floor(m / 60)}h ${m % 60}m`;
const ago = (d, now) => {
  const s = Math.max(0, Math.floor((now - d) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

//Top Stat Card //

function TopCard({ icon: Icon, label, value, sub, color, bg }) {
  return (
    <div
      className={`flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md`}
    >
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${bg}`}
      >
        <Icon size={20} className={color} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-400">{label}</p>
        <p className="text-xl font-extrabold text-slate-800 leading-tight">
          {value}
        </p>
        {sub && <p className="text-[11px] text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

const AnimatedDonut = memo(function AnimatedDonut({
  present,
  half,
  absent,
  total,
}) {
  const [on, setOn] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setOn(true);
      },
      { threshold: 0.2 },
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const SIZE = 128,
    R = 46,
    C = 2 * Math.PI * R,
    cx = SIZE / 2,
    cy = SIZE / 2;
  const upcoming = Math.max(0, total - present - half - absent);
  const segs = [
    { v: present, c: "#22c55e", l: "Present" },
    { v: half, c: "#f59e0b", l: "Half Day" },
    { v: absent, c: "#ef4444", l: "Absent" },
    { v: upcoming, c: "#e2e8f0", l: "Upcoming" },
  ];
  let cum = 0;
  const arcs = segs.map((s) => {
    const dash = total > 0 ? (s.v / total) * C : 0;
    const a = { ...s, dash, off: cum };
    cum += dash;
    return a;
  });
  const pct = total > 0 ? Math.round((present / total) * 100) : 0;

  return (
    <div ref={ref} className="flex items-center gap-5">
      <div className="relative shrink-0">
        <svg width={SIZE} height={SIZE} style={{ transform: "rotate(-90deg)" }}>
          <circle
            cx={cx}
            cy={cy}
            r={R}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth={15}
          />
          {arcs.map((a, i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={R}
              fill="none"
              stroke={a.c}
              strokeWidth={15}
              strokeLinecap="butt"
              strokeDasharray={`${on ? a.dash : 0} ${C}`}
              strokeDashoffset={-a.off}
              style={{
                transition: on
                  ? `stroke-dasharray 0.9s ${i * 0.12}s cubic-bezier(0.4,0,0.2,1)`
                  : "none",
              }}
            />
          ))}
          <circle cx={cx} cy={cy} r={R - 8} fill="white" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-extrabold text-slate-800">{pct}%</span>
          <span className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
            Present
          </span>
        </div>
      </div>
      <div className="flex-1 space-y-2">
        {segs.map((s) => (
          <div key={s.l} className="flex items-center gap-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ background: s.c }}
            />
            <span className="flex-1 text-xs text-slate-500">{s.l}</span>
            <span className="text-xs font-bold text-slate-700">{s.v}</span>
            <div className="w-12 h-1 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: on && total > 0 ? `${(s.v / total) * 100}%` : "0%",
                  background: s.c,
                  transitionDelay: "0.3s",
                }}
              />
            </div>
          </div>
        ))}
        <div className="flex justify-between border-t border-slate-100 pt-1.5 text-[11px]">
          <span className="text-slate-400">Working Days</span>
          <span className="font-bold text-slate-600">{total}</span>
        </div>
      </div>
    </div>
  );
});

//  Bar Chart //
const BarChart = memo(function BarChart({ data }) {
  const [on, setOn] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setOn(true);
      },
      { threshold: 0.2 },
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  const max = Math.max(...data.map((d) => d.h));
  return (
    <div ref={ref} className="flex items-end gap-2 h-28 w-full pt-2">
      {data.map((d, i) => {
        const pct = (d.h / max) * 100;
        return (
          <div key={d.day} className="flex flex-1 flex-col items-center gap-1">
            <span className="text-[10px] font-semibold text-slate-400">
              {d.h}h
            </span>
            <div
              className="relative w-full overflow-hidden rounded-t-lg bg-[#00b4d8]/10"
              style={{ height: "72px" }}
            >
              <div
                className="absolute bottom-0 w-full rounded-t-lg bg-gradient-to-t from-[#0077b6] to-[#00b4d8]"
                style={{
                  height: on ? `${pct}%` : "0%",
                  transition: on
                    ? `height 0.7s ${i * 0.08}s cubic-bezier(0.4,0,0.2,1)`
                    : "none",
                }}
              />
            </div>
            <span className="text-[10px] font-medium text-slate-400">
              {d.day}
            </span>
          </div>
        );
      })}
    </div>
  );
});

// Stat Tile //
const tones = {
  green: {
    bg: "bg-green-50",
    text: "text-green-600",
    bar: "#22c55e",
    ring: "ring-green-200",
  },
  amber: {
    bg: "bg-amber-50",
    text: "text-amber-600",
    bar: "#f59e0b",
    ring: "ring-amber-200",
  },
  red: {
    bg: "bg-red-50",
    text: "text-red-600",
    bar: "#ef4444",
    ring: "ring-red-200",
  },
  blue: {
    bg: "bg-blue-50",
    text: "text-blue-600",
    bar: "#3b82f6",
    ring: "ring-blue-200",
  },
  orange: {
    bg: "bg-orange-50",
    text: "text-orange-600",
    bar: "#f97316",
    ring: "ring-orange-200",
  },
  purple: {
    bg: "bg-purple-50",
    text: "text-purple-600",
    bar: "#a855f7",
    ring: "ring-purple-200",
  },
};

const StatTile = ({ icon: Icon, label, value, tone, pct = 0 }) => {
  const t = tones[tone];
  return (
    <div className={`${t.bg} ${t.text} flex flex-col gap-1.5 rounded-xl p-3`}>
      <div className="flex items-center gap-2">
        <div
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/80 ring-1 ${t.ring}`}
        >
          <Icon size={13} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-[10px] font-medium text-slate-500">
            {label}
          </p>
          <p className="text-sm font-bold leading-tight">{value}</p>
        </div>
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-white/60">
        <div
          className="h-full rounded-full"
          style={{ width: `${pct}%`, background: t.bar }}
        />
      </div>
    </div>
  );
};

// Dashboard //
export default function Dashboard() {
  const [now, setNow] = useState(new Date());

  const [status, setStatus] = useState("idle");
  const [checkInAt, setCheckInAt] = useState(null);
  const [breakStart, setBreakStart] = useState(null);
  const [breakSecs, setBreakSecs] = useState(0);
  const [sessions, setSessions] = useState(0);
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    localStorage.setItem(
      "dashboardAttendance",
      JSON.stringify({
        status,
        checkInAt: checkInAt?.toISOString() || null,
        breakStartedAt: breakStart?.toISOString() || null,
        breakSeconds: breakSecs,
        completedSessions: sessions,
        activities,
      }),
    );
  }, [activities, status, breakSecs, breakStart, checkInAt, sessions]);

  const activeSecs = useMemo(() => {
    if (!checkInAt || status === "ended") return 0;
    const total = Math.max(0, Math.floor((now - checkInAt) / 1000));
    const rb =
      status === "break" && breakStart
        ? Math.max(0, Math.floor((now - breakStart) / 1000))
        : 0;
    return Math.max(0, total - breakSecs - rb);
  }, [status, breakSecs, breakStart, checkInAt, now]);

  const curBreakSecs =
    status === "break" && breakStart
      ? Math.max(0, Math.floor((now - breakStart) / 1000))
      : 0;
  const totalMinutes = BASE_TOTAL_MINUTES + Math.floor(activeSecs / 60);
  const isActive = status === "checked-in" || status === "break";

  const today = useMemo(() => new Date(), []);
  const totalWorkingDays = useMemo(() => {
    const dim = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      0,
    ).getDate();
    let c = 0;
    for (let d = 1; d <= dim; d++) {
      if (new Date(today.getFullYear(), today.getMonth(), d).getDay() % 6 !== 0)
        c++;
    }
    return c;
  }, [today]);

  const theme = {
    idle: {
      card: "border-l-4 border-l-[#00b4d8]",
      box: "bg-[#00b4d8]/10 text-[#00b4d8]",
      time: "text-slate-500",
      dot: "bg-[#00b4d8]",
      txt: "text-[#00b4d8]",
    },
    "checked-in": {
      card: "border-l-4 border-l-green-500 bg-gradient-to-r from-green-50/40 to-white",
      box: "bg-green-100 text-green-600",
      time: "text-green-600",
      dot: "bg-green-500",
      txt: "text-green-600",
    },
    break: {
      card: "border-l-4 border-l-amber-500 bg-gradient-to-r from-amber-50/40 to-white",
      box: "bg-amber-100 text-amber-600",
      time: "text-amber-600",
      dot: "bg-amber-500",
      txt: "text-amber-600",
    },
    ended: {
      card: "border-l-4 border-l-[#00b4d8]",
      box: "bg-[#00b4d8]/10 text-[#00b4d8]",
      time: "text-slate-500",
      dot: "bg-[#00b4d8]",
      txt: "text-[#00b4d8]",
    },
  }[status];

  const addAct = (type, title, detail, date = new Date()) =>
    setActivities((c) => [
      { id: `${type}-${date.getTime()}`, type, title, detail, date },
      ...c,
    ]);

  const handleCheckIn = () => {
    const d = new Date();
    setStatus("checked-in");
    setCheckInAt(d);
    setBreakStart(null);
    setBreakSecs(0);
    addAct("in", "Checked In", fmt12(d), d);
  };
  const handleBreak = () => {
    const d = new Date();
    if (status === "break") {
      const s = breakStart
        ? Math.max(0, Math.floor((d - breakStart) / 1000))
        : 0;
      setBreakSecs((c) => c + s);
      setBreakStart(null);
      setStatus("checked-in");
      addAct("break-end", "Break Ended", `Duration ${dur(s)}`, d);
    } else {
      setStatus("break");
      setBreakStart(d);
      addAct("break", "Break Started", `at ${fmt12(d)}`, d);
    }
  };
  const handleEndDay = () => {
    const d = new Date();
    const fb =
      status === "break" && breakStart
        ? Math.max(0, Math.floor((d - breakStart) / 1000))
        : 0;
    const worked = Math.max(
      0,
      Math.floor((d - checkInAt) / 1000) - breakSecs - fb,
    );
    setSessions((c) => c + 1);
    setStatus("ended");
    setCheckInAt(null);
    setBreakStart(null);
    setBreakSecs((c) => c + fb);
    addAct("out", "Checked Out", `${fmt12(d)} · ${dur(worked)}`, d);
  };

  const [announcements, setAnnouncements] = useState(INIT_ANNOUNCEMENTS);
  const [annModal, setAnnModal] = useState(false);
  const [annForm, setAnnForm] = useState({ title: "", msg: "", type: "info" });

  const addAnnouncement = () => {
    if (!annForm.title.trim() || !annForm.msg.trim()) return;
    setAnnouncements((c) => [
      { id: Date.now(), ...annForm, time: "just now" },
      ...c,
    ]);
    setAnnForm({ title: "", msg: "", type: "info" });
    setAnnModal(false);
  };

  useEffect(() => {
    if (annModal) document.body.classList.add("modal-open");
    else document.body.classList.remove("modal-open");
    return () => document.body.classList.remove("modal-open");
  }, [annModal]);

  const actStyle = {
    in: { icon: LogIn, cls: "bg-green-100 text-green-600" },
    out: { icon: LogOut, cls: "bg-red-100 text-red-500" },
    break: { icon: Coffee, cls: "bg-amber-100 text-amber-600" },
    "break-end": { icon: Coffee, cls: "bg-blue-100 text-blue-600" },
  };

  return (
    <div className="animate-fade-in space-y-5 py-2 pb-6">
      {/* Attendance + Announcements */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card className={`${theme.card} shadow-lg shadow-cyan-950/5`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Timer size={15} className={theme.txt} />
              <h3 className="text-sm font-bold text-slate-800">
                Quick Attendance
              </h3>
            </div>
            {isActive && (
              <span
                className={`flex items-center gap-1.5 text-[11px] font-bold ${theme.txt}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full animate-pulse-dot ${theme.dot}`}
                />
                {status === "break" ? "On Break" : "Active"}
              </span>
            )}
          </div>

          <div className="mt-4 flex items-center gap-3">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl ${theme.box}`}
            >
              <Timer size={24} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] text-slate-400">Today's Working Time</p>
              <p
                className={`font-mono text-2xl font-medium tracking-tight leading-none ${theme.time}`}
              >
                {dur(activeSecs)}
              </p>
              {isActive && (
                <p className="mt-0.5 text-[10px] text-slate-400">
                  {status === "break"
                    ? `Break: ${dur(curBreakSecs)}`
                    : "Live tracking"}
                </p>
              )}
            </div>
            <div className="flex shrink-0 flex-col gap-1.5">
              {!isActive ? (
                <button
                  onClick={handleCheckIn}
                  className="flex items-center gap-2 rounded-lg bg-green-600 px-8 py-3 text-sm font-bold text-white hover:bg-green-700 transition-colors"
                >
                  <LogIn size={15} /> Check In
                </button>
              ) : (
                <>
                  <button
                    onClick={handleBreak}
                    className="flex items-center gap-2 rounded-lg bg-amber-500 px-7 py-3 text-sm font-bold text-white hover:bg-amber-600 transition-colors"
                  >
                    <Coffee size={14} />
                    {status === "break" ? "End Break" : "Start Break"}
                  </button>
                  <button
                    onClick={handleEndDay}
                    className="flex items-center gap-2 rounded-lg bg-red-500 px-7 py-3 text-sm font-bold text-white hover:bg-red-600 transition-colors"
                  >
                    <LogOut size={14} /> End Day
                  </button>
                </>
              )}
            </div>
          </div>

          {checkInAt && isActive && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px]">
              <LogIn size={11} className="text-slate-400" />
              <span className="text-slate-500">Checked in at</span>
              <span className="font-bold text-slate-700">
                {fmt12(checkInAt)}
              </span>
              <span className="ml-auto text-slate-400">
                {ago(checkInAt, now)}
              </span>
            </div>
          )}

          <div className="mt-3 flex items-center justify-between pt-2.5 text-[11px] text-slate-500">
            <span className="flex items-center gap-1 font-mono font-semibold text-slate-600">
              <Clock size={11} />
              {fmt(now)}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold text-slate-500">
                Session{" "}
                <b className="text-slate-700">
                  {isActive ? sessions + 1 : sessions}
                </b>
              </span>
              <span className="text-slate-300">·</span>
              <span className="text-[11px] font-semibold text-slate-500">
                Completed <b className="text-slate-700">{sessions}</b>
              </span>
            </div>
          </div>
        </Card>

        <Card className="border-l-4 border-l-[#00b4d8] shadow-lg shadow-cyan-950/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Megaphone size={15} className="text-[#00b4d8]" />
              <h3 className="text-sm font-bold text-slate-800">
                Announcements
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#00b4d8]/10 px-2 py-0.5 text-[10px] font-bold text-[#00b4d8]">
                {announcements.length}
              </span>
              <button
                onClick={() => setAnnModal(true)}
                className="flex items-center gap-1 rounded-lg bg-[#00b4d8]/10 px-2 py-1 text-[11px] font-bold text-[#00b4d8] hover:bg-[#00b4d8]/20 transition-colors"
              >
                <Plus size={12} /> Add
              </button>
            </div>
          </div>
          <div className="mt-3">
            {announcements.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50 py-8 text-center">
                <Megaphone size={24} className="mb-2 text-slate-300" />
                <p className="text-xs text-slate-400">No announcements yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {announcements.map((a) => (
                  <div
                    key={a.id}
                    className="flex gap-3 rounded-xl bg-slate-50 px-3 py-2.5 hover:bg-slate-100 transition-colors"
                  >
                    <div
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${a.type === "urgent" ? "bg-red-50 text-red-500" : "bg-[#00b4d8]/10 text-[#00b4d8]"}`}
                    >
                      <Megaphone size={13} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold text-slate-800">
                          {a.title}
                        </p>
                        {a.type === "urgent" && (
                          <span className="rounded-full bg-red-50 px-1.5 py-0.5 text-[9px] font-bold text-red-500">
                            Urgent
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {a.msg}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-400">
                        {a.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      {annModal &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-[99] bg-black/30"
              onClick={() => setAnnModal(false)}
            />
            <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 pointer-events-none">
              <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl pointer-events-auto">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <h3 className="text-sm font-bold text-slate-800">
                    Add Announcement
                  </h3>
                  <button
                    onClick={() => setAnnModal(false)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="space-y-3 px-5 py-4">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Title
                    </label>
                    <input
                      value={annForm.title}
                      onChange={(e) =>
                        setAnnForm((p) => ({ ...p, title: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20"
                      placeholder="Announcement title"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Message
                    </label>
                    <textarea
                      value={annForm.msg}
                      onChange={(e) =>
                        setAnnForm((p) => ({ ...p, msg: e.target.value }))
                      }
                      rows={3}
                      className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20"
                      placeholder="Write your announcement..."
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Type
                    </label>
                    <Select
                      value={annForm.type}
                      onChange={(v) => setAnnForm((p) => ({ ...p, type: v }))}
                      size="md"
                      options={[
                        { value: "info", label: "Info" },
                        { value: "urgent", label: "Urgent" },
                      ]}
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
                  <button
                    onClick={() => setAnnModal(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={addAnnouncement}
                    className="rounded-xl bg-[#00b4d8] px-4 py-2 text-sm font-bold text-white hover:bg-[#0077b6] transition-colors"
                  >
                    Post
                  </button>
                </div>
              </div>
            </div>
          </>,
          document.getElementById("modal-root"),
        )}

      {/* Row 3 — Donut + Bar Chart */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card className="border-l-4 border-l-emerald-500 shadow-lg shadow-cyan-950/5">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} className="text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-800">
              Attendance —{" "}
              {today.toLocaleString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </h3>
          </div>
          <div className="mt-4">
            <AnimatedDonut
              present={PRESENT_DAYS}
              half={HALF_DAYS}
              absent={ABSENT_DAYS}
              total={totalWorkingDays}
            />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
            <StatTile
              icon={CheckCircle2}
              label="Present"
              value={PRESENT_DAYS}
              tone="green"
              pct={Math.round((PRESENT_DAYS / totalWorkingDays) * 100)}
            />
            <StatTile
              icon={Clock}
              label="Half Days"
              value={HALF_DAYS}
              tone="amber"
              pct={Math.round((HALF_DAYS / totalWorkingDays) * 100)}
            />
            <StatTile
              icon={CircleAlert}
              label="Absent"
              value={ABSENT_DAYS}
              tone="red"
              pct={Math.round((ABSENT_DAYS / totalWorkingDays) * 100)}
            />
            <StatTile
              icon={Timer}
              label="Total Hours"
              value={fmtH(totalMinutes)}
              tone="blue"
              pct={72}
            />
          </div>
        </Card>

        <Card className="border-l-4 border-l-violet-500 shadow-lg shadow-cyan-950/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarDays size={15} className="text-violet-500" />
              <h3 className="text-sm font-bold text-slate-800">
                This Week's Hours
              </h3>
            </div>
            <span className="text-[11px] font-semibold text-slate-400">
              {WEEKLY.reduce((s, d) => s + d.h, 0).toFixed(1)}h total
            </span>
          </div>
          <BarChart data={WEEKLY} />
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
            <StatTile
              icon={CircleAlert}
              label="Pending"
              value="0"
              tone="orange"
              pct={0}
            />
            <StatTile
              icon={CheckCircle2}
              label="Approved"
              value="0"
              tone="green"
              pct={0}
            />
            <StatTile
              icon={CalendarDays}
              label="Taken"
              value="0"
              tone="blue"
              pct={0}
            />
            <StatTile
              icon={ArrowUpRight}
              label="Remaining"
              value="30"
              tone="purple"
              pct={100}
            />
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="border-l-4 border-l-sky-400 shadow-lg shadow-cyan-950/5">
        <div className="flex items-center gap-2">
          <Clock size={15} className="text-sky-500" />
          <h3 className="text-sm font-bold text-slate-800">Recent Activity</h3>
        </div>
        <div className="mt-3 space-y-1.5">
          {activities.length === 0 ? (
            <div className="flex items-center justify-center rounded-xl bg-slate-50 py-6 text-xs text-slate-400">
              No activity yet — check in to get started
            </div>
          ) : (
            activities.slice(0, 5).map((a) => {
              const s = actStyle[a.type];
              const Icon = s.icon;
              return (
                <div
                  key={a.id}
                  className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5 transition-colors hover:bg-slate-100"
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${s.cls}`}
                  >
                    <Icon size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-800">
                      {a.title}
                    </p>
                    <p className="text-[11px] text-slate-500">{a.detail}</p>
                  </div>
                  <span className="whitespace-nowrap text-[11px] text-slate-400">
                    {ago(a.date, now)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </Card>
    </div>
  );
}
