import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  LogOut,
  Menu,
  X,
  Info,
  Cake,
  User,
  Settings,
  CheckCheck,
  Check,
} from "lucide-react";

const TODAY = new Date();
const todayMD = `${String(TODAY.getMonth() + 1).padStart(2, "0")}-${String(TODAY.getDate()).padStart(2, "0")}`;

const TEAM = [
  { name: "Rahul Mehta", dob: "07-15", role: "Team Lead" },
  { name: "Priya Patel", dob: "07-15", role: "Designer" },
  { name: "Arjun Desai", dob: "08-20", role: "Backend Dev" },
  { name: "Sneha Joshi", dob: "09-05", role: "QA Engineer" },
];

const INIT_NOTIFS = [
  ...TEAM.filter((m) => m.dob === todayMD).map((m) => ({
    id: `bday-${m.name}`,
    type: "birthday",
    title: `🎂 Happy Birthday, ${m.name.split(" ")[0]}!`,
    msg: `${m.name} (${m.role}) is celebrating today!`,
    time: "Today",
    read: false,
  })),
  {
    id: "u1",
    type: "info",
    title: "📢 Company Update",
    msg: "New leave policy effective August 2025.",
    time: "2h ago",
    read: false,
  },
  {
    id: "u2",
    type: "info",
    title: "📢 Company Update",
    msg: "Q3 appraisal cycle starts next week.",
    time: "1d ago",
    read: false,
  },
];

export default function Navbar({ onMenuClick, isSidebarOpen, user, onLogout }) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifs, setNotifs] = useState(INIT_NOTIFS);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();

  const today = new Date();
  const formattedDate = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target))
        setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target))
        setProfileOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const unreadCount = notifs.filter((n) => !n.read).length;
  const markOne = (id) =>
    setNotifs((ns) => ns.map((n) => (n.id === id ? { ...n, read: true } : n)));
  const markAll = () => setNotifs((ns) => ns.map((n) => ({ ...n, read: true })));
  const handleLogout = () => {
    onLogout();
    setProfileOpen(false);
    navigate("/login", { replace: true });
  };

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 pr-3 shadow-sm shadow-slate-200/40 backdrop-blur-md transition-[padding] duration-300 ease-out sm:pr-4 ${
        isSidebarOpen ? "lg:pl-64" : "lg:pl-0"
      }`}
    >
      {/* Left */}
      <div className="flex min-w-0 items-center gap-1 pl-2 sm:gap-1.5 sm:pl-3">
        <button
          type="button"
          aria-expanded={isSidebarOpen}
          aria-label={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          onClick={onMenuClick}
          className="rounded-xl p-2 text-slate-500 transition-colors hover:bg-[#00b4d8]/10 hover:text-[#00b4d8]"
        >
          <Menu size={22} strokeWidth={2.75} />
        </button>
        <h2 className="hidden sm:block text-[17px] font-semibold text-slate-700">
          Welcome back,{" "}
          <span className="bg-gradient-to-r from-[#00b4d8] to-[#0077b6] bg-clip-text text-transparent font-bold">
            {user?.name?.split(" ")[0] || "Moxa"}
          </span>
        </h2>
      </div>

      {/* Right */}
      <div className="flex items-center gap-1.5">
        {/* Date */}
        <div className="hidden md:flex flex-col items-end mr-2">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Today</p>
          <p className="text-[13px] font-semibold text-slate-600">{formattedDate}</p>
        </div>

        {/* Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              setProfileOpen(false);
            }}
            className="relative rounded-full p-2.5 text-slate-500 transition-colors hover:bg-[#00b4d8]/10 hover:text-[#00b4d8]"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#00b4d8] px-1 text-[9px] font-bold text-white shadow-sm ring-2 ring-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="animate-slide-up absolute right-0 z-50 mt-2 w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl border border-slate-200/80 bg-white shadow-xl shadow-slate-300/30">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-slate-800">Notifications</h4>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-[#00b4d8] px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAll}
                      className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#00b4d8] hover:bg-[#00b4d8]/10 transition-colors"
                    >
                      <CheckCheck size={11} /> All read
                    </button>
                  )}
                  <button
                    onClick={() => setNotifOpen(false)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                  >
                    <X size={13} />
                  </button>
                </div>
              </div>

              <div className="max-h-72 overflow-y-auto">
                {notifs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                    <Bell size={22} className="mb-2 opacity-30" />
                    <p className="text-xs">No notifications</p>
                  </div>
                ) : (
                  notifs.map((n) => (
                    <div
                      key={n.id}
                      className={`flex items-start gap-3 border-b border-slate-100/80 px-4 py-3 transition-colors ${
                        n.read
                          ? "opacity-55"
                          : "bg-[#00b4d8]/8 ring-1 ring-inset ring-[#00b4d8]/15"
                      }`}
                    >
                      {!n.read && (
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#00b4d8] shadow-[0_0_0_3px_rgba(0,180,216,0.25)]" />
                      )}
                      {n.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-slate-200" />}
                      <div
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${
                          n.type === "birthday"
                            ? "bg-pink-50 text-pink-500"
                            : "bg-[#00b4d8]/10 text-[#00b4d8]"
                        }`}
                      >
                        {n.type === "birthday" ? <Cake size={13} /> : <Info size={13} />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold text-slate-800 leading-tight">
                          {n.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">{n.msg}</p>
                        <p className="mt-1 text-[10px] text-slate-400">{n.time}</p>
                      </div>
                      {!n.read && (
                        <button
                          onClick={() => markOne(n.id)}
                          className="mt-1 shrink-0 rounded-full p-1 text-slate-300 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] transition-colors"
                          title="Mark as read"
                        >
                          <Check size={12} />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((o) => !o);
              setNotifOpen(false);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#00b4d8] to-[#0077b6] text-sm font-bold text-white shadow-sm transition-all hover:scale-105 hover:shadow-md"
          >
            {user?.name?.charAt(0).toUpperCase() || "M"}
          </button>

          {profileOpen && (
            <div className="animate-slide-up absolute right-0 z-50 mt-2 w-52 rounded-2xl border border-slate-100 bg-white shadow-2xl shadow-slate-200/60">
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-bold text-slate-900">{user?.name || "Moxa Shah"}</p>
                <p className="text-[11px] text-slate-400">{user?.email || "moxa123@gmail.com"}</p>
              </div>
              <div className="p-1.5">
                <button
                  onClick={() => { navigate("/profile"); setProfileOpen(false); }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-[#00b4d8]/10 hover:text-[#00b4d8]"
                >
                  <User size={14} /> Profile
                </button>
                <button
                  onClick={() => { navigate("/settings"); setProfileOpen(false); }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-[#00b4d8]/10 hover:text-[#00b4d8]"
                >
                  <Settings size={14} /> Settings
                </button>
                <div className="my-1 border-t border-slate-100" />
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-50"
                >
                  <LogOut size={14} /> Log out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
