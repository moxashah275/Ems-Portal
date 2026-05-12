import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import ActiveSessionBanner, {
  isActiveSessionForBanner,
} from "../components/common/ActiveSessionBanner";

const BANNER_ROUTES = ["/", "/attendance", "/notes", "/holidays"];

export default function Layout({ user, onLogout }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [bannerOn, setBannerOn] = useState(false);
  const location = useLocation();

  const showBannerSlot = BANNER_ROUTES.includes(location.pathname);
  const bannerVisible = showBannerSlot && bannerOn;

  useEffect(() => {
    const t = setInterval(() => setBannerOn(isActiveSessionForBanner()), 1000);
    setBannerOn(isActiveSessionForBanner());
    return () => clearInterval(t);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-[#eef8fb] to-slate-100">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-20 bg-slate-950/25 backdrop-blur-[2px] lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div
        className={`min-h-screen transition-[padding] duration-300 ease-out ${
          isSidebarOpen ? "lg:pl-64" : "lg:pl-0"
        }`}
      >
        <Navbar
          onMenuClick={() => setIsSidebarOpen((v) => !v)}
          isSidebarOpen={isSidebarOpen}
          user={user}
          onLogout={onLogout}
        />

        {bannerVisible && (
          <div
            className={`fixed top-16 right-0 z-[9] transition-[left] duration-300 ease-out ${
              isSidebarOpen ? "lg:left-64" : "lg:left-0"
            } left-0`}
          >
            <ActiveSessionBanner className="w-full rounded-none border-x-0 border-t-0 shadow-none" />
          </div>
        )}

        <main
          className={`min-h-screen px-4 pb-12 sm:px-6 lg:px-8 ${
            bannerVisible ? "pt-[7.25rem]" : "pt-[4.5rem]"
          }`}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
