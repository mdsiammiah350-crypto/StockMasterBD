function Input({
  label,
  error,
  hint,
  id,
  className = "",
  ...rest
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : void 0);
  return <div className="w-full">
      {label && <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-slate-700">
          {label}
        </label>}
      <input
    id={inputId}
    className={`w-full rounded-md border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:ring-2 focus:outline-none disabled:bg-slate-50 disabled:text-slate-500 ${error ? "border-red-300 focus:border-red-500 focus:ring-red-500/15" : "border-slate-300 focus:border-teal-600 focus:ring-teal-600/15"} ${className}`}
    {...rest}
  />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {!error && hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>;
}
export {
  Input
};
