import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Clock,
  FileText,
  Calendar,
  BookOpen,
  User,
  Settings as SettingsIcon,
} from "lucide-react";
import dwLogo from "../assets/dw.png";

const sections = [
  {
    label: "Dashboard",
    items: [{ label: "Overview", path: "/", icon: LayoutDashboard }],
  },
  {
    label: "My Work",
    items: [
      { label: "Attendance", path: "/attendance", icon: Clock },
      { label: "Leave Requests", path: "/leave", icon: FileText },
      { label: "Public Holidays", path: "/holidays", icon: Calendar },
      { label: "Notes", path: "/notes", icon: BookOpen },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "My Profile", path: "/profile", icon: User },
      { label: "Settings", path: "/settings", icon: SettingsIcon },
    ],
  },
];

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();

  return (
    <aside
      className={`fixed left-0 top-0 z-30 flex h-screen w-64 flex-col border-r border-slate-200/70 bg-white shadow-xl shadow-slate-200/50 transition-transform duration-300 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-100 px-5">
        <img
          src={dwLogo}
          alt="DIGIWAVE"
          className="h-8 w-auto object-contain"
        />
        <div className="h-6 w-px bg-slate-200" />
        <div className="flex flex-col">
          <span className="text-[13px] font-extrabold leading-none tracking-tight text-slate-950">
            DIGIWAVE
          </span>
          <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.18em] text-cyan-600">
            EMS Portal
          </span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5">
        {sections.map((section) => (
          <div key={section.label} className="mb-5">
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              {section.label}
            </p>
            {section.items.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  // onClick={onClose} // Removed this to prevent sidebar from closing on link click
                  className={`group mb-0.5 flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-cyan-50 text-cyan-700"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                  }`}
                >
                  <item.icon
                    size={16}
                    className={`shrink-0 transition-colors ${
                      isActive
                        ? "text-cyan-700"
                        : "text-slate-400 group-hover:text-slate-600"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
}
