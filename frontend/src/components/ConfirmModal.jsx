import { Modal } from "./Modal";
function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  destructive = false,
  loading = false,
  onConfirm,
  onCancel
}) {
  return <Modal open={open} onClose={onCancel} title={title} maxWidth="max-w-md">
      <p className="text-sm leading-relaxed text-slate-600">{description}</p>
      <div className="mt-6 flex items-center justify-end gap-3">
        <button
    type="button"
    onClick={onCancel}
    disabled={loading}
    className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
  >
          Cancel
        </button>
        <button
    type="button"
    onClick={onConfirm}
    disabled={loading}
    className={`rounded-md px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-50 ${destructive ? "bg-red-600 hover:bg-red-700" : "bg-teal-700 hover:bg-teal-800"}`}
  >
          {loading ? "Processing..." : confirmLabel}
        </button>
      </div>
    </Modal>;
}
export {
  ConfirmModal
};
