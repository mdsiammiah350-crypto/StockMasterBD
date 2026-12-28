import { Loader2 } from "lucide-react";
function Loader({ label = "Loading...", fullHeight = false }) {
  return <div
    className={`flex items-center justify-center gap-2.5 text-sm text-slate-600 ${fullHeight ? "min-h-[60vh]" : "py-10"}`}
  >
      <Loader2 className="h-5 w-5 animate-spin text-teal-700" />
      <span>{label}</span>
    </div>;
}
export {
  Loader
};
