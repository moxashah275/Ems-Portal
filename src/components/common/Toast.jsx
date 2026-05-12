/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

const ToastContext = createContext(null);

const toneMap = {
  success:
    "border-emerald-200/80 bg-emerald-50/95 text-emerald-900 ring-1 ring-emerald-100",
  info: "border-[#00b4d8]/35 bg-[#e8fbff] text-[#035a73] ring-1 ring-[#00b4d8]/15",
  warning: "border-amber-200/80 bg-amber-50/95 text-amber-900 ring-1 ring-amber-100",
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = ({ message, tone = "info" }) => {
    const id = Date.now();
    setToasts((current) => [...current, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 2600);
  };

  const value = useMemo(() => ({ showToast }), []);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 top-20 z-[120] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2 sm:right-6">
        {toasts.map((toast) => {
          const Icon = toast.tone === "success" ? CheckCircle2 : Info;
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm font-semibold shadow-lg shadow-slate-300/25 animate-toast-slide ${toneMap[toast.tone] || toneMap.info}`}
            >
              {toast.tone === "warning" ? (
                <AlertTriangle size={18} className="mt-0.5 shrink-0" />
              ) : (
                <Icon size={18} className="mt-0.5 shrink-0" />
              )}
              <p className="min-w-0 flex-1">{toast.message}</p>
              <button
                onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))}
                className="rounded-lg p-0.5 opacity-60 hover:bg-white/60 hover:opacity-100"
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }
  return context;
}
