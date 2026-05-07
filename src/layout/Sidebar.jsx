import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Clock, FileText, Calendar,
  BookOpen, User, Settings as SettingsIcon,
} from "lucide-react";
import dwLogo from "../assets/dw.png";

const sections = [
  {
    label: "Dashboard",
    items: [
      { label: "Overview", path: "/", icon: LayoutDashboard },
    ],
  },
  {
    label: "My Work",
    items: [
      { label: "Attendance",      path: "/attendance", icon: Clock },
      { label: "Leave Requests",  path: "/leave",      icon: FileText },
      { label: "Public Holidays", path: "/holidays",   icon: Calendar },
      { label: "Notes",           path: "/notes",      icon: BookOpen },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "My Profile", path: "/profile",  icon: User },
      { label: "Settings",   path: "/settings", icon: SettingsIcon },
    ],
  },
];

export default function Sidebar({ isOpen }) {
  const location = useLocation();

  return (
    <aside
      className={`fixed left-0 top-0 z-20 flex h-screen w-56 flex-col border-r border-slate-100 bg-white transition-transform duration-300 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Logo */}
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-100 px-5">
        <img src={dwLogo} alt="DIGIWAVE" className="h-8 w-auto" />
        <div className="flex flex-col">
          <span className="text-[13px] font-extrabold leading-none tracking-tight text-slate-900">
            DIGIWAVE
          </span>
          <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#00b4d8]">
            Technology
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {sections.map((section) => (
          <div key={section.label} className="mb-4">
            <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              {section.label}
            </p>
            {section.items.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`group mb-0.5 flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-[#00b4d8]/10 text-[#00b4d8]"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                  }`}
                >
                  <item.icon
                    size={16}
                    className={`shrink-0 transition-colors ${
                      isActive ? "text-[#00b4d8]" : "text-slate-400 group-hover:text-slate-600"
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
