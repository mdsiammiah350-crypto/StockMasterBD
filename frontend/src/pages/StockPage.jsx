import { useCallback, useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Loader2, Search, SlidersHorizontal } from "lucide-react";
import { TableSkeleton } from "../components/LoadingSkeleton";
import { StockStatusText } from "../components/StockStatusText";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useDebounce } from "../hooks/useDebounce";
import { api, extractErrorMessage } from "../services/api";
import { formatDateTime } from "../utils/format";
function StockPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === "admin";
  const [products, setProducts] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [outOfStock, setOutOfStock] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("all");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [productId, setProductId] = useState("");
  const [actionType, setActionType] = useState("STOCK_IN");
  const [quantity, setQuantity] = useState("1");
  const [reason, setReason] = useState("");
  const [reference, setReference] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, alertRes, movRes] = await Promise.all([
        api.get("/products", { params: { limit: 100 } }),
        api.get(
          "/stock/alerts"
        ),
        api.get("/stock/movements", {
          params: { type: typeFilter, search: debouncedSearch }
        })
      ]);
      setProducts(prodRes.data.data);
      setLowStock(alertRes.data.data.lowStock);
      setOutOfStock(alertRes.data.data.outOfStock);
      setMovements(movRes.data.data);
      if (prodRes.data.data[0] && !productId) {
        setProductId(prodRes.data.data[0]._id);
      }
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
    } finally {
      setLoading(false);
    }
  }, [typeFilter, debouncedSearch, productId, showToast]);
  useEffect(() => {
    void loadAll();
  }, [loadAll]);
  const handleAdjust = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/stock/adjust", {
        product: productId,
        type: actionType,
        quantity: Number(quantity),
        reason,
        reference
      });
      showToast("Stock movement recorded.", "success");
      setQuantity("1");
      setReason("");
      setReference("");
      void loadAll();
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
    } finally {
      setSubmitting(false);
    }
  };
  const selectedProduct = products.find((p) => p._id === productId);
  const typeLabel = (t) => {
    switch (t) {
      case "STOCK_IN":
        return { text: "Stock In", cls: "text-emerald-700" };
      case "PURCHASE":
        return { text: "Purchase In", cls: "text-teal-700" };
      case "STOCK_OUT":
        return { text: "Stock Out", cls: "text-amber-700" };
      case "SALE":
        return { text: "Sale Out", cls: "text-slate-700" };
      default:
        return { text: "Adjustment", cls: "text-sky-700" };
    }
  };
  return <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Stock Tracking</h1>
        <p className="mt-1 text-sm text-slate-500">
          Record incoming stock, outgoing stock, and audited adjustments. Every change is logged with user and timestamp.
        </p>
      </div>

      {
    /* Form & Alert Split */
  }
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
    onSubmit={handleAdjust}
    className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 lg:col-span-2"
  >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">Record Stock Movement</h2>
            {selectedProduct && <p className="font-mono text-xs text-slate-500 tabular-nums">
                Current: {selectedProduct.currentStock} {selectedProduct.unit}
              </p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Product</label>
              <select
    required
    value={productId}
    onChange={(e) => setProductId(e.target.value)}
    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  >
                {products.map((p) => <option key={p._id} value={p._id}>
                    {p.name} ({p.sku} · {p.currentStock} {p.unit})
                  </option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Action Type</label>
              <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-md border border-slate-200 bg-slate-100 p-1">
                <button
    type="button"
    onClick={() => setActionType("STOCK_IN")}
    className={`inline-flex items-center justify-center gap-1 rounded px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${actionType === "STOCK_IN" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
  >
                  <ArrowDownLeft className="h-3.5 w-3.5" />
                  In
                </button>
                <button
    type="button"
    onClick={() => setActionType("STOCK_OUT")}
    className={`inline-flex items-center justify-center gap-1 rounded px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${actionType === "STOCK_OUT" ? "bg-white text-amber-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
  >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  Out
                </button>
                <button
    type="button"
    disabled={!isAdmin}
    onClick={() => setActionType("ADJUSTMENT")}
    className={`inline-flex items-center justify-center gap-1 rounded px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap disabled:opacity-40 ${actionType === "ADJUSTMENT" ? "bg-white text-teal-800 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
    title={!isAdmin ? "Admin only" : "Signed adjustment (+/-)"}
  >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Adjust
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                {actionType === "ADJUSTMENT" ? "Delta Quantity (+/-)" : "Quantity"}
              </label>
              <input
    type="number"
    required
    step="1"
    min={actionType === "ADJUSTMENT" ? void 0 : "1"}
    value={quantity}
    onChange={(e) => setQuantity(e.target.value)}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none"
  />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Reference # (optional)</label>
              <input
    type="text"
    value={reference}
    onChange={(e) => setReference(e.target.value)}
    placeholder="e.g., GRN-104"
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm focus:border-teal-600 focus:outline-none"
  />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700">Reason</label>
              <input
    type="text"
    required
    value={reason}
    onChange={(e) => setReason(e.target.value)}
    placeholder="e.g., Supplier delivery received, damaged unit write-off, cycle count correction"
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
            </div>
          </div>

          <div className="flex justify-end">
            <button
    type="submit"
    disabled={submitting || !productId}
    className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
  >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Apply Stock Update
            </button>
          </div>
        </form>

        {
    /* Alerts Panel */
  }
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold text-slate-900">Alerts</h2>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {outOfStock.length} out of stock · {lowStock.length} low stock
          </p>
          <ul className="mt-4 max-h-72 divide-y divide-slate-100 overflow-y-auto">
            {[...outOfStock, ...lowStock].length === 0 ? <li className="py-6 text-center text-sm text-slate-500">All items are well stocked.</li> : [...outOfStock, ...lowStock].map((p) => <li key={p._id} className="flex items-center justify-between gap-2 py-2.5">
                  <button
    type="button"
    onClick={() => {
      setProductId(p._id);
      setActionType("STOCK_IN");
    }}
    className="min-w-0 flex-1 text-left hover:opacity-80"
  >
                    <p className="truncate text-sm font-medium text-slate-900">{p.name}</p>
                    <p className="font-mono text-xs text-slate-500 tabular-nums">
                      {p.sku} · Min {p.minStockLevel}
                    </p>
                  </button>
                  <div className="shrink-0 text-right">
                    <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {p.currentStock} {p.unit}
                    </p>
                    <StockStatusText currentStock={p.currentStock} minStockLevel={p.minStockLevel} />
                  </div>
                </li>)}
          </ul>
        </div>
      </div>

      {
    /* Movement History */
  }
      <div className="space-y-3">
        <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
    type="search"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder="Search movement by product, SKU, reference, or reason..."
    className="w-full rounded-md border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-teal-600 focus:outline-none"
  />
          </div>
          <select
    value={typeFilter}
    onChange={(e) => setTypeFilter(e.target.value)}
    className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-teal-600 focus:outline-none"
    aria-label="Filter movement type"
  >
            <option value="all">All Types</option>
            <option value="PURCHASE">Purchase In</option>
            <option value="SALE">Sale Out</option>
            <option value="STOCK_IN">Stock In</option>
            <option value="STOCK_OUT">Stock Out</option>
            <option value="ADJUSTMENT">Adjustment</option>
          </select>
        </div>

        {loading ? <TableSkeleton rows={6} cols={6} /> : <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3 text-right">Change</th>
                    <th className="px-4 py-3 text-right">Stock (Prev → New)</th>
                    <th className="px-4 py-3">Reason / User</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {movements.length === 0 ? <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                        No stock movements match your filter.
                      </td>
                    </tr> : movements.map((m) => {
    const info = typeLabel(m.type);
    return <tr key={m._id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap tabular-nums">
                            {formatDateTime(m.date)}
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-medium text-slate-900">
                              {m.product?.name || "Deleted product"}
                            </p>
                            <p className="font-mono text-xs text-slate-500">
                              {m.product?.sku || "\u2014"} · {m.reference}
                            </p>
                          </td>
                          <td className={`px-4 py-3 text-xs font-medium whitespace-nowrap ${info.cls}`}>
                            {info.text}
                          </td>
                          <td
      className={`px-4 py-3 text-right font-mono text-sm font-semibold whitespace-nowrap tabular-nums ${m.quantity > 0 ? "text-emerald-700" : "text-red-700"}`}
    >
                            {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                            {m.previousStock} → <span className="font-semibold text-slate-900">{m.newStock}</span>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600">
                            <p>{m.reason}</p>
                            <p className="mt-0.5 text-slate-400">
                              {m.createdBy?.name || "System"}
                            </p>
                          </td>
                        </tr>;
  })}
                </tbody>
              </table>
            </div>
          </div>}
      </div>
    </div>;
}
export {
  StockPage
};
