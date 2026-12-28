import { useEffect, useState } from "react";
import { Eye, Loader2, Plus, Trash2 } from "lucide-react";
import { EmptyState } from "../components/EmptyState";
import { TableSkeleton } from "../components/LoadingSkeleton";
import { Modal } from "../components/Modal";
import { useSettings } from "../context/SettingsContext";
import { useToast } from "../context/ToastContext";
import { useAsyncData } from "../hooks/useAsyncData";
import { api, extractErrorMessage } from "../services/api";
import { formatCurrency, formatDate } from "../utils/format";
function PurchasesPage() {
  const { settings } = useSettings();
  const { showToast } = useToast();
  const symbol = settings.currencySymbol;
  const { data: purchases, loading, reload } = useAsyncData(async () => {
    const res = await api.get("/purchases");
    return res.data.data;
  }, []);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [supplierId, setSupplierId] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState([
    { product: "", quantity: "1", purchasePrice: "0" }
  ]);
  const loadRefs = async () => {
    try {
      const [supRes, prodRes] = await Promise.all([
        api.get("/suppliers"),
        api.get("/products", { params: { limit: 100 } })
      ]);
      setSuppliers(supRes.data.data);
      setProducts(prodRes.data.data);
      if (supRes.data.data[0] && !supplierId) setSupplierId(supRes.data.data[0]._id);
    } catch {
    }
  };
  useEffect(() => {
    void loadRefs();
  }, []);
  const openCreate = () => {
    void loadRefs();
    setPurchaseDate((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
    setInvoiceNumber("");
    setNotes("");
    const firstProd = products[0];
    setItems([
      {
        product: firstProd?._id || "",
        quantity: "1",
        purchasePrice: firstProd ? String(firstProd.purchasePrice) : "0"
      }
    ]);
    setCreateOpen(true);
  };
  const updateItem = (idx, patch) => {
    setItems(
      (prev) => prev.map((row, i) => {
        if (i !== idx) return row;
        const next = { ...row, ...patch };
        if (patch.product) {
          const found = products.find((p) => p._id === patch.product);
          if (found) next.purchasePrice = String(found.purchasePrice);
        }
        return next;
      })
    );
  };
  const totalAmount = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.purchasePrice) || 0),
    0
  );
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/purchases", {
        supplier: supplierId,
        purchaseDate,
        invoiceNumber,
        notes,
        items: items.map((i) => ({
          product: i.product,
          quantity: Number(i.quantity),
          purchasePrice: Number(i.purchasePrice)
        }))
      });
      showToast("Purchase recorded and product stock increased.", "success");
      setCreateOpen(false);
      void reload();
      void loadRefs();
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };
  return <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Purchases</h1>
          <p className="mt-1 text-sm text-slate-500">
            Record supplier purchase orders. Completing a purchase automatically increases stock quantities.
          </p>
        </div>
        <button
    type="button"
    onClick={openCreate}
    className="inline-flex items-center justify-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 whitespace-nowrap"
  >
          <Plus className="h-4 w-4" />
          New Purchase
        </button>
      </div>

      {loading ? <TableSkeleton rows={5} cols={6} /> : !purchases || purchases.length === 0 ? <EmptyState
    title="No purchases recorded"
    description="Create a purchase order to restock products from your suppliers."
    action={<button
      type="button"
      onClick={openCreate}
      className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
    >
              <Plus className="h-4 w-4" />
              New Purchase
            </button>}
  /> : <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-3">Invoice</th>
                  <th className="px-4 py-3">Supplier</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Units</th>
                  <th className="px-4 py-3 text-right">Total Amount</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {purchases.map((p) => {
    const totalUnits = p.items.reduce((s, i) => s + i.quantity, 0);
    return <tr key={p._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                        {p.invoiceNumber}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">
                          {p.supplier?.companyName || "Supplier"}
                        </p>
                        <p className="text-xs text-slate-500">{p.supplier?.name || "\u2014"}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap tabular-nums">
                        {formatDate(p.purchaseDate)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm text-slate-700 tabular-nums">
                        {totalUnits}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                        {formatCurrency(p.totalAmount, symbol)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
      type="button"
      onClick={() => setViewing(p)}
      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50"
    >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                      </td>
                    </tr>;
  })}
              </tbody>
            </table>
          </div>
        </div>}

      <Modal
    open={createOpen}
    onClose={() => setCreateOpen(false)}
    title="Create New Purchase"
    subtitle="Select supplier and products to restock inventory."
    maxWidth="max-w-3xl"
  >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">Supplier</label>
              <select
    required
    value={supplierId}
    onChange={(e) => setSupplierId(e.target.value)}
    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  >
                <option value="">Select supplier</option>
                {suppliers.map((s) => <option key={s._id} value={s._id}>
                    {s.companyName}
                  </option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Purchase Date</label>
              <input
    type="date"
    required
    value={purchaseDate}
    onChange={(e) => setPurchaseDate(e.target.value)}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Invoice # (optional)</label>
              <input
    type="text"
    value={invoiceNumber}
    onChange={(e) => setInvoiceNumber(e.target.value)}
    placeholder="Auto-generated"
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm focus:border-teal-600 focus:outline-none"
  />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-slate-700">Purchase Items</label>
              <button
    type="button"
    onClick={() => setItems((prev) => [
      ...prev,
      {
        product: products[0]?._id || "",
        quantity: "1",
        purchasePrice: products[0] ? String(products[0].purchasePrice) : "0"
      }
    ])}
    className="text-xs font-medium text-teal-700 hover:underline"
  >
                + Add another product
              </button>
            </div>
            <div className="space-y-2">
              {items.map((row, idx) => <div
    key={idx}
    className="grid grid-cols-1 gap-2 rounded-md border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12 sm:items-end"
  >
                  <div className="sm:col-span-6">
                    <label className="block text-xs text-slate-500">Product</label>
                    <select
    required
    value={row.product}
    onChange={(e) => updateItem(idx, { product: e.target.value })}
    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
  >
                      <option value="">Select product</option>
                      {products.map((p) => <option key={p._id} value={p._id}>
                          {p.name} ({p.sku})
                        </option>)}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-slate-500">Qty</label>
                    <input
    type="number"
    required
    min="1"
    step="1"
    value={row.quantity}
    onChange={(e) => updateItem(idx, { quantity: e.target.value })}
    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none"
  />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs text-slate-500">Unit Cost ({symbol})</label>
                    <input
    type="number"
    required
    min="0"
    step="0.01"
    value={row.purchasePrice}
    onChange={(e) => updateItem(idx, { purchasePrice: e.target.value })}
    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none"
  />
                  </div>
                  <div className="flex justify-end sm:col-span-1">
                    <button
    type="button"
    disabled={items.length === 1}
    onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
    aria-label="Remove item"
  >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>)}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Notes (optional)</label>
            <textarea
    rows={2}
    value={notes}
    onChange={(e) => setNotes(e.target.value)}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
          </div>

          <div className="flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs text-slate-500">Purchase Total</p>
              <p className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                {formatCurrency(totalAmount, symbol)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
    type="button"
    onClick={() => setCreateOpen(false)}
    className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
  >
                Cancel
              </button>
              <button
    type="submit"
    disabled={saving}
    className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-5 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
  >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Complete Purchase
              </button>
            </div>
          </div>
        </form>
      </Modal>

      <Modal
    open={Boolean(viewing)}
    onClose={() => setViewing(null)}
    title={viewing ? `Purchase ${viewing.invoiceNumber}` : "Purchase Invoice"}
    subtitle={viewing ? `${viewing.supplier?.companyName || "Supplier"} \xB7 ${formatDate(viewing.purchaseDate)}` : ""}
    maxWidth="max-w-2xl"
  >
        {viewing && <div className="space-y-4">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <tr>
                  <th className="py-2">Product</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Unit Cost</th>
                  <th className="py-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {viewing.items.map((item, i) => <tr key={i}>
                    <td className="py-2.5">
                      <p className="font-medium text-slate-900">{item.productName}</p>
                      <p className="font-mono text-xs text-slate-500">{item.sku}</p>
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums">{item.quantity}</td>
                    <td className="py-2.5 text-right font-mono tabular-nums">
                      {formatCurrency(item.purchasePrice, symbol)}
                    </td>
                    <td className="py-2.5 text-right font-mono font-medium tabular-nums">
                      {formatCurrency(item.subtotal, symbol)}
                    </td>
                  </tr>)}
              </tbody>
            </table>
            <div className="flex items-center justify-between border-t border-slate-200 pt-3">
              <span className="text-sm text-slate-500">
                Recorded by {viewing.createdBy?.name || "System"}
              </span>
              <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                Total: {formatCurrency(viewing.totalAmount, symbol)}
              </span>
            </div>
            {viewing.notes && <p className="rounded-md bg-slate-50 p-3 text-xs text-slate-600">{viewing.notes}</p>}
          </div>}
      </Modal>
    </div>;
}
export {
  PurchasesPage
};
