import { ChevronLeft, ChevronRight } from "lucide-react";
function Pagination({ pagination, onPageChange }) {
  if (pagination.total === 0) return null;
  const start = (pagination.page - 1) * pagination.limit + 1;
  const end = Math.min(pagination.total, pagination.page * pagination.limit);
  return <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 sm:flex-row">
      <p className="tabular-nums">
        Showing <span className="font-medium text-slate-900">{start}</span> to{" "}
        <span className="font-medium text-slate-900">{end}</span> of{" "}
        <span className="font-medium text-slate-900">{pagination.total}</span> items
      </p>
      <div className="flex items-center gap-2">
        <button
    type="button"
    onClick={() => onPageChange(pagination.page - 1)}
    disabled={pagination.page <= 1}
    className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
  >
          <ChevronLeft className="h-4 w-4" />
          Prev
        </button>
        <span className="px-2 text-xs font-medium text-slate-500 tabular-nums">
          Page {pagination.page} of {pagination.totalPages}
        </span>
        <button
    type="button"
    onClick={() => onPageChange(pagination.page + 1)}
    disabled={pagination.page >= pagination.totalPages}
    className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
  >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>;
}
export {
  Pagination
};
