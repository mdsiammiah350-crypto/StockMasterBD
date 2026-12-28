import { useEffect, useState } from "react";
import { Download, Eye, Loader2, Plus, Trash2 } from "lucide-react";
import { EmptyState } from "../components/EmptyState";
import { TableSkeleton } from "../components/LoadingSkeleton";
import { Modal } from "../components/Modal";
import { useSettings } from "../context/SettingsContext";
import { useToast } from "../context/ToastContext";
import { useAsyncData } from "../hooks/useAsyncData";
import { api, extractErrorMessage } from "../services/api";
import { exportReportToPdf, formatCurrency, formatDate } from "../utils/format";
function SalesPage() {
  const { settings } = useSettings();
  const { showToast } = useToast();
  const symbol = settings.currencySymbol;
  const { data: sales, loading, reload } = useAsyncData(async () => {
    const res = await api.get("/sales");
    return res.data.data;
  }, []);
  const [products, setProducts] = useState([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [saleDate, setSaleDate] = useState(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState([
    { product: "", quantity: "1", sellingPrice: "0" }
  ]);
  const loadProducts = async () => {
    try {
      const res = await api.get("/products", {
        params: { limit: 100 }
      });
      setProducts(res.data.data);
    } catch {
    }
  };
  useEffect(() => {
    void loadProducts();
  }, []);
  const openCreate = () => {
    void loadProducts();
    const inStock = products.find((p) => p.currentStock > 0) || products[0];
    setCustomerName("");
    setCustomerPhone("");
    setSaleDate((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
    setInvoiceNumber("");
    setNotes("");
    setItems([
      {
        product: inStock?._id || "",
        quantity: "1",
        sellingPrice: inStock ? String(inStock.sellingPrice) : "0"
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
          if (found) next.sellingPrice = String(found.sellingPrice);
        }
        return next;
      })
    );
  };
  const totalAmount = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.sellingPrice) || 0),
    0
  );
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/sales", {
        customerName,
        customerPhone,
        saleDate,
        invoiceNumber,
        notes,
        items: items.map((i) => ({
          product: i.product,
          quantity: Number(i.quantity),
          sellingPrice: Number(i.sellingPrice)
        }))
      });
      showToast("Sale completed and stock decreased.", "success");
      setCreateOpen(false);
      void reload();
      void loadProducts();
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };
  const downloadInvoice = (sale) => {
    exportReportToPdf({
      companyName: settings.companyName,
      title: `Sales Invoice ${sale.invoiceNumber}`,
      subtitle: `Customer: ${sale.customerName}${sale.customerPhone ? ` \xB7 ${sale.customerPhone}` : ""} \xB7 Date: ${formatDate(sale.saleDate)}`,
      columns: ["Product", "SKU", "Qty", "Unit Price", "Subtotal"],
      rows: sale.items.map((item) => [
        item.productName,
        item.sku,
        item.quantity,
        formatCurrency(item.sellingPrice, settings.currencyCode === "USD" ? "$" : "BDT "),
        formatCurrency(item.subtotal, settings.currencyCode === "USD" ? "$" : "BDT ")
      ]),
      filename: `${sale.invoiceNumber}.pdf`
    });
  };
  return <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Sales</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create customer sales invoices with real-time stock checks and automatic inventory deduction.
          </p>
        </div>
        <button
    type="button"
    onClick={openCreate}
    className="inline-flex items-center justify-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 whitespace-nowrap"
  >
          <Plus className="h-4 w-4" />
          New Sale
        </button>
      </div>

      {loading ? <TableSkeleton rows={5} cols={6} /> : !sales || sales.length === 0 ? <EmptyState
    title="No sales recorded"
    description="Create your first customer sale invoice to start tracking revenue."
    action={<button
      type="button"
      onClick={openCreate}
      className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
    >
              <Plus className="h-4 w-4" />
              New Sale
            </button>}
  /> : <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-3">Invoice</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Units</th>
                  <th className="px-4 py-3 text-right">Total Amount</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sales.map((s) => {
    const units = s.items.reduce((sum, i) => sum + i.quantity, 0);
    return <tr key={s._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                        {s.invoiceNumber}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{s.customerName}</p>
                        <p className="font-mono text-xs text-slate-500">{s.customerPhone || "\u2014"}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap tabular-nums">
                        {formatDate(s.saleDate)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm text-slate-700 tabular-nums">
                        {units}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                        {formatCurrency(s.totalAmount, symbol)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
      type="button"
      onClick={() => setViewing(s)}
      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50"
    >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                          <button
      type="button"
      onClick={() => downloadInvoice(s)}
      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
      title="Download invoice PDF"
      aria-label={`Download PDF for ${s.invoiceNumber}`}
    >
                            <Download className="h-4 w-4" />
                          </button>
                        </div>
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
    title="Create New Sale"
    subtitle="Sales are validated against current stock so negative inventory is prevented."
    maxWidth="max-w-3xl"
  >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Customer Name</label>
              <input
    type="text"
    required
    value={customerName}
    onChange={(e) => setCustomerName(e.target.value)}
    placeholder="Customer or company name"
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Customer Phone</label>
              <input
    type="tel"
    value={customerPhone}
    onChange={(e) => setCustomerPhone(e.target.value)}
    placeholder="+880 1700-000000"
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Sale Date</label>
              <input
    type="date"
    required
    value={saleDate}
    onChange={(e) => setSaleDate(e.target.value)}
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
              <label className="text-sm font-medium text-slate-700">Sale Items</label>
              <button
    type="button"
    onClick={() => setItems((prev) => [
      ...prev,
      { product: "", quantity: "1", sellingPrice: "0" }
    ])}
    className="text-xs font-medium text-teal-700 hover:underline"
  >
                + Add another product
              </button>
            </div>
            <div className="space-y-2">
              {items.map((row, idx) => {
    const selectedProd = products.find((p) => p._id === row.product);
    const overStock = selectedProd && Number(row.quantity) > selectedProd.currentStock;
    return <div
      key={idx}
      className={`grid grid-cols-1 gap-2 rounded-md border p-3 sm:grid-cols-12 sm:items-end ${overStock ? "border-red-300 bg-red-50/40" : "border-slate-200 bg-slate-50"}`}
    >
                    <div className="sm:col-span-6">
                      <label className="block text-xs text-slate-500">
                        Product {selectedProd ? `(${selectedProd.currentStock} available)` : ""}
                      </label>
                      <select
      required
      value={row.product}
      onChange={(e) => updateItem(idx, { product: e.target.value })}
      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
    >
                        <option value="">Select product</option>
                        {products.map((p) => <option key={p._id} value={p._id} disabled={p.currentStock === 0}>
                            {p.name} ({p.currentStock} in stock)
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
                      <label className="block text-xs text-slate-500">Unit Price ({symbol})</label>
                      <input
      type="number"
      required
      min="0"
      step="0.01"
      value={row.sellingPrice}
      onChange={(e) => updateItem(idx, { sellingPrice: e.target.value })}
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
                    {overStock && <p className="text-xs font-medium text-red-700 sm:col-span-12">
                        Insufficient stock: only {selectedProd.currentStock} unit(s) available.
                      </p>}
                  </div>;
  })}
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
              <p className="text-xs text-slate-500">Invoice Total</p>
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
                Complete Sale
              </button>
            </div>
          </div>
        </form>
      </Modal>

      <Modal
    open={Boolean(viewing)}
    onClose={() => setViewing(null)}
    title={viewing ? `Invoice ${viewing.invoiceNumber}` : "Sale Invoice"}
    subtitle={viewing ? `${viewing.customerName}${viewing.customerPhone ? ` \xB7 ${viewing.customerPhone}` : ""} \xB7 ${formatDate(viewing.saleDate)}` : ""}
    maxWidth="max-w-2xl"
  >
        {viewing && <div className="space-y-4">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <tr>
                  <th className="py-2">Product</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Unit Price</th>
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
                      {formatCurrency(item.sellingPrice, symbol)}
                    </td>
                    <td className="py-2.5 text-right font-mono font-medium tabular-nums">
                      {formatCurrency(item.subtotal, symbol)}
                    </td>
                  </tr>)}
              </tbody>
            </table>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3">
              <button
    type="button"
    onClick={() => downloadInvoice(viewing)}
    className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
  >
                <Download className="h-3.5 w-3.5" />
                Export PDF
              </button>
              <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                Total: {formatCurrency(viewing.totalAmount, symbol)}
              </span>
            </div>
          </div>}
      </Modal>
    </div>;
}
export {
  SalesPage
};
