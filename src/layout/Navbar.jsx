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
  const markAll = () =>
    setNotifs((ns) => ns.map((n) => ({ ...n, read: true })));
  const handleLogout = () => {
    onLogout();
    setProfileOpen(false);
    navigate("/login", { replace: true });
  };

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-10 flex h-16 items-center justify-between border-b border-slate-100 bg-white/95 pr-6 backdrop-blur-md transition-all duration-300 ${isSidebarOpen ? "pl-64" : "pl-10"}`}
    >
      <div className="ml-4 flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-400 transition-all hover:bg-[#00b4d8]/10 hover:text-[#00b4d8]"
        >
          <Menu size={20} />
        </button>
        <h2 className="text-[17px] font-semibold text-slate-800 pr-5">
          Welcome back,{" "}
          <span className="bg-gradient-to-r from-[#00b4d8] to-[#0077b6] bg-clip-text text-transparent">
            {user?.name?.split(" ")[0] || "Moxa"}
          </span>
        </h2>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Date */}
        <div className="hidden flex-col items-end mr-2 sm:flex">
          <p className="text-[11px] font-bold text-slate-400">Today</p>
          <p className="text-[13px] font-semibold text-slate-700">
            {formattedDate}
          </p>
        </div>

        {/* Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              setProfileOpen(false);
            }}
            className="relative rounded-full p-2.5 text-slate-500 transition-all hover:bg-[#00b4d8]/10 hover:text-[#00b4d8]"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#00b4d8]" />
            )}
          </button>

          {notifOpen && (
            <div className="animate-slide-up absolute right-0 z-50 mt-2 w-72 rounded-2xl border border-slate-100 bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-slate-800">
                    Notifications
                  </h4>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-cyan-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {unreadCount}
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

              <div className="max-h-64 overflow-y-auto">
                {notifs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-slate-400">
                    <Bell size={22} className="mb-2 opacity-30" />
                    <p className="text-xs">No notifications</p>
                  </div>
                ) : (
                  notifs.map((n) => (
                    <div
                      key={n.id}
                      className={`flex items-start gap-3 border-b border-slate-50 px-4 py-2.5 transition-colors ${n.read ? "opacity-50" : "hover:bg-slate-50"}`}
                    >
                      <div
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${
                          n.type === "birthday"
                            ? "bg-pink-50 text-pink-500"
                            : "bg-blue-50 text-blue-500"
                        }`}
                      >
                        {n.type === "birthday" ? (
                          <Cake size={13} />
                        ) : (
                          <Info size={13} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold text-slate-800 leading-tight">
                          {n.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                          {n.msg}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-400">
                          {n.time}
                        </p>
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
                      {n.read && (
                        <span className="mt-1 shrink-0 rounded-full p-1 text-green-400">
                          <Check size={12} />
                        </span>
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
            <div className="animate-slide-up absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-slate-100 bg-white/80 shadow-2xl backdrop-blur-md">
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-bold text-slate-900">
                  {user?.name || "Moxa Shah"}
                </p>
                <p className="text-[11px] text-slate-400">
                  {user?.email || "moxa123@gmail.com"}
                </p>
              </div>
              <div className="p-1.5">
                <button
                  onClick={() => {
                    navigate("/profile");
                    setProfileOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-[#00b4d8]/10 hover:text-[#00b4d8]"
                >
                  <User size={14} /> Profile
                </button>
                <button
                  onClick={() => {
                    navigate("/settings");
                    setProfileOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-[#00b4d8]/10 hover:text-[#00b4d8]"
                >
                  <Settings size={14} /> Settings
                </button>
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
