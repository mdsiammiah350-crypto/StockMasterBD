import { createContext, useCallback, useContext, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
const ToastContext = createContext(void 0);
let nextId = 1;
function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);
  const showToast = useCallback(
    (message, variant = "success") => {
      const id = nextId++;
      setToasts((prev) => [...prev, { id, message, variant }]);
      window.setTimeout(() => remove(id), 4e3);
    },
    [remove]
  );
  return <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
    aria-live="polite"
    className="fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2 pointer-events-none"
  >
        {toasts.map((t) => {
    const Icon = t.variant === "success" ? CheckCircle2 : t.variant === "error" ? AlertCircle : Info;
    const colors = t.variant === "success" ? "border-emerald-200 bg-white text-slate-900" : t.variant === "error" ? "border-red-200 bg-white text-slate-900" : "border-slate-200 bg-white text-slate-900";
    const iconColor = t.variant === "success" ? "text-emerald-600" : t.variant === "error" ? "text-red-600" : "text-teal-700";
    return <div
      key={t.id}
      className={`pointer-events-auto flex items-start gap-3 rounded-lg border px-4 py-3 shadow-sm ${colors}`}
    >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
              <p className="flex-1 text-sm leading-snug">{t.message}</p>
              <button
      type="button"
      onClick={() => remove(t.id)}
      className="text-slate-400 hover:text-slate-700"
      aria-label="Dismiss notification"
    >
                <X className="h-4 w-4" />
              </button>
            </div>;
  })}
      </div>
    </ToastContext.Provider>;
}
function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
export {
  ToastProvider,
  useToast
};
