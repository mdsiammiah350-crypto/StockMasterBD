function Card({ children, className = "", padding = "p-5" }) {
  return <div className={`rounded-lg border border-slate-200 bg-white ${padding} ${className}`}>
      {children}
    </div>;
}
function CardHeader({ title, subtitle, action }) {
  return <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>;
}
export {
  Card,
  CardHeader
};
