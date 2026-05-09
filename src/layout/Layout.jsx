import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import ActiveSessionBanner from "../components/common/ActiveSessionBanner";

export default function Layout({ user, onLogout }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const location = useLocation();

  const hideBannerRoutes = ["/profile", "/settings", "/notes"];
  const shouldShowBanner = !hideBannerRoutes.includes(location.pathname);

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-20 bg-slate-950/30 backdrop-blur-sm lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div
        className={`min-h-screen transition-all duration-300 ${isSidebarOpen ? "lg:pl-64" : "pl-0"}`}
      >
        <Navbar
          onMenuClick={() => setIsSidebarOpen((value) => !value)}
          isSidebarOpen={isSidebarOpen}
          user={user}
          onLogout={onLogout}
        />
        <main className="min-h-screen px-4 pb-8 pt-20 sm:px-6 lg:px-8">
          {/* આ ગ્લોબલ બેનર છે જે દરેક પેજ પર એક જ વાર દેખાશે */}
          {shouldShowBanner && (
            <ActiveSessionBanner className="mx-[-1rem] sm:mx-[-1.5rem] lg:mx-[-2rem] mt-[-1.25rem] mb-6 py-4" />
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
