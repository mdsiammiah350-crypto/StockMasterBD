import { useState } from "react";
import { Loader2, Mail, MapPin, Package, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import { ConfirmModal } from "../components/ConfirmModal";
import { EmptyState } from "../components/EmptyState";
import { ImageUploader } from "../components/ImageUploader";
import { Modal } from "../components/Modal";
import { ProductImage } from "../components/ProductImage";
import { TableSkeleton } from "../components/LoadingSkeleton";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../context/SettingsContext";
import { useToast } from "../context/ToastContext";
import { useAsyncData } from "../hooks/useAsyncData";
import { api, extractErrorMessage } from "../services/api";
import { formatCurrency } from "../utils/format";
function SuppliersPage() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();
  const isAdmin = user?.role === "admin";
  const { data: suppliers, loading, reload } = useAsyncData(async () => {
    const res = await api.get("/suppliers");
    return res.data.data;
  }, []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: "",
    companyName: "",
    phone: "",
    email: "",
    address: "",
    image: ""
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [detailSupplier, setDetailSupplier] = useState(null);
  const [supplierProducts, setSupplierProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", companyName: "", phone: "", email: "", address: "", image: "" });
    setModalOpen(true);
  };
  const openEdit = (sup) => {
    setEditing(sup);
    setForm({
      name: sup.name,
      companyName: sup.companyName,
      phone: sup.phone,
      email: sup.email || "",
      address: sup.address || "",
      image: sup.image || ""
    });
    setModalOpen(true);
  };
  const openDetails = async (sup) => {
    setDetailSupplier(sup);
    setLoadingProducts(true);
    try {
      const res = await api.get(`/suppliers/${sup._id}/products`);
      setSupplierProducts(res.data.data.products);
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
    } finally {
      setLoadingProducts(false);
    }
  };
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/suppliers/${editing._id}`, form);
        showToast("Supplier updated.", "success");
      } else {
        await api.post("/suppliers", form);
        showToast("Supplier added.", "success");
      }
      setModalOpen(false);
      void reload();
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/suppliers/${deleteTarget._id}`);
      showToast("Supplier deleted.", "success");
      setDeleteTarget(null);
      void reload();
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
    } finally {
      setDeleting(false);
    }
  };
  return <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Suppliers</h1>
          <p className="mt-1 text-sm text-slate-500">
            Maintain vendor contacts and review products supplied by each partner.
          </p>
        </div>
        {isAdmin && <button
    type="button"
    onClick={openCreate}
    className="inline-flex items-center justify-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 whitespace-nowrap"
  >
            <Plus className="h-4 w-4" />
            Add Supplier
          </button>}
      </div>

      {loading ? <TableSkeleton rows={5} cols={5} /> : !suppliers || suppliers.length === 0 ? <EmptyState
    title="No suppliers registered"
    description="Add suppliers before recording purchase orders."
    action={isAdmin ? <button
      type="button"
      onClick={openCreate}
      className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
    >
                <Plus className="h-4 w-4" />
                Add Supplier
              </button> : void 0}
  /> : <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-3">Company / Contact</th>
                  <th className="px-4 py-3">Phone & Email</th>
                  <th className="px-4 py-3">Address</th>
                  <th className="px-4 py-3 text-right">Products</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {suppliers.map((s) => <tr key={s._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <button
    type="button"
    onClick={() => void openDetails(s)}
    className="flex items-center gap-3 text-left hover:opacity-80"
  >
                        <ProductImage src={s.image} alt={s.companyName} className="h-10 w-10 rounded-md" />
                        <div>
                          <p className="font-medium text-slate-900">{s.companyName}</p>
                          <p className="text-xs text-slate-500">{s.name}</p>
                        </div>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p className="font-mono tabular-nums">{s.phone}</p>
                      <p className="mt-0.5 text-slate-500">{s.email || "\u2014"}</p>
                    </td>
                    <td className="px-4 py-3 max-w-xs truncate text-xs text-slate-600">
                      {s.address || "\u2014"}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm text-slate-900 tabular-nums">
                      {s.productCount || 0}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
    type="button"
    onClick={() => void openDetails(s)}
    className="rounded-md px-2.5 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50"
  >
                          Details
                        </button>
                        {isAdmin && <>
                            <button
    type="button"
    onClick={() => openEdit(s)}
    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-teal-700"
    aria-label={`Edit ${s.companyName}`}
  >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
    type="button"
    onClick={() => setDeleteTarget(s)}
    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600"
    aria-label={`Delete ${s.companyName}`}
  >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>}
                      </div>
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </div>}

      <Modal
    open={modalOpen}
    onClose={() => setModalOpen(false)}
    title={editing ? "Edit Supplier" : "Add Supplier"}
  >
        <form onSubmit={handleSave} className="space-y-4">
          <ImageUploader
    label="Supplier Logo / Photo"
    value={form.image}
    onChange={(url) => setForm((f) => ({ ...f, image: url }))}
  />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Company Name</label>
              <input
    type="text"
    required
    value={form.companyName}
    onChange={(e) => setForm((f) => ({ ...f, companyName: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Contact Person</label>
              <input
    type="text"
    required
    value={form.name}
    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Phone Number</label>
              <input
    type="tel"
    required
    value={form.phone}
    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Email</label>
              <input
    type="email"
    value={form.email}
    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700">Address</label>
              <textarea
    rows={2}
    value={form.address}
    onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
    type="button"
    onClick={() => setModalOpen(false)}
    className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
  >
              Cancel
            </button>
            <button
    type="submit"
    disabled={saving}
    className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
  >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editing ? "Save Changes" : "Add Supplier"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
    open={Boolean(detailSupplier)}
    onClose={() => setDetailSupplier(null)}
    title={detailSupplier?.companyName || "Supplier Details"}
    subtitle={detailSupplier?.name}
    maxWidth="max-w-2xl"
  >
        {detailSupplier && <div className="space-y-5">
            <div className="grid grid-cols-1 gap-3 border-b border-slate-200 pb-4 text-sm text-slate-600 sm:grid-cols-2">
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-slate-400" />
                <span className="font-mono">{detailSupplier.phone}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-slate-400" />
                <span>{detailSupplier.email || "\u2014"}</span>
              </p>
              <p className="flex items-start gap-2 sm:col-span-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <span>{detailSupplier.address || "\u2014"}</span>
              </p>
            </div>

            <div>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Package className="h-4 w-4 text-teal-700" />
                Products Supplied
              </h3>
              {loadingProducts ? <p className="py-4 text-sm text-slate-500">Loading products...</p> : supplierProducts.length === 0 ? <p className="py-4 text-sm text-slate-500">No products linked to this supplier.</p> : <ul className="divide-y divide-slate-100">
                  {supplierProducts.map((p) => <li key={p._id} className="flex items-center justify-between gap-3 py-2.5">
                      <div>
                        <p className="text-sm font-medium text-slate-900">{p.name}</p>
                        <p className="font-mono text-xs text-slate-500">{p.sku}</p>
                      </div>
                      <p className="font-mono text-sm text-slate-700 tabular-nums">
                        Cost {formatCurrency(p.purchasePrice, settings.currencySymbol)} · {p.currentStock} {p.unit}
                      </p>
                    </li>)}
                </ul>}
            </div>
          </div>}
      </Modal>

      <ConfirmModal
    open={Boolean(deleteTarget)}
    title="Delete supplier"
    description={`Delete "${deleteTarget?.companyName}"? Suppliers with linked products cannot be deleted.`}
    confirmLabel="Delete Supplier"
    destructive
    loading={deleting}
    onConfirm={() => void handleDelete()}
    onCancel={() => setDeleteTarget(null)}
  />
    </div>;
}
export {
  SuppliersPage
};
