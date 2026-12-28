import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
function StockStatusText({ currentStock, minStockLevel }) {
  if (currentStock <= 0) {
    return <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
        <XCircle className="h-3.5 w-3.5 shrink-0" />
        Out of stock
      </span>;
  }
  if (currentStock <= minStockLevel) {
    return <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        Low stock
      </span>;
  }
  return <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
      In stock
    </span>;
}
export {
  StockStatusText
};
