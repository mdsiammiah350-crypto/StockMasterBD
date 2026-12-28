function TableSkeleton({ rows = 6, cols = 6 }) {
  return <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
        <div className="h-4 w-48 animate-pulse rounded bg-slate-200" />
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, r) => <div key={r} className="grid gap-4 px-4 py-3.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {Array.from({ length: cols }).map((__, c) => <div
    key={c}
    className="h-4 animate-pulse rounded bg-slate-100"
    style={{ width: c === 0 ? "85%" : "65%" }}
  />)}
          </div>)}
      </div>
    </div>;
}
function CardGridSkeleton({ count = 4 }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => <div key={i} className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="h-3.5 w-24 animate-pulse rounded bg-slate-200" />
          <div className="mt-3 h-7 w-32 animate-pulse rounded bg-slate-100" />
          <div className="mt-2 h-3 w-20 animate-pulse rounded bg-slate-100" />
        </div>)}
    </div>;
}
export {
  CardGridSkeleton,
  TableSkeleton
};
