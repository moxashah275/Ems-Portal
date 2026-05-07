import { AlertCircle } from "lucide-react";

export default function ActiveSessionBanner({ className = "" }) {
  return (
    <div className={`flex items-center gap-2.5 border-b border-red-100 bg-red-50 px-6 py-3 text-red-600 ${className}`}>
      <AlertCircle size={15} className="shrink-0" />
      <p className="text-sm font-normal">
        <span className="font-semibold">Active Session</span> — Please end your day before closing the browser.
      </p>
    </div>
  );
}
