import { useEffect } from "react";
import { X } from "lucide-react";
function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = "max-w-lg"
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
    onMouseDown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}
  >
      <div
    role="dialog"
    aria-modal="true"
    aria-label={title}
    className={`flex max-h-[90vh] w-full ${maxWidth} flex-col rounded-xl border border-slate-200 bg-white shadow-lg`}
  >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
          </div>
          <button
    type="button"
    onClick={onClose}
    className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
    aria-label="Close modal"
  >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>;
}
export {
  Modal
};
