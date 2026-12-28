import { useState } from "react";
import { FolderOpen, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { ConfirmModal } from "../components/ConfirmModal";
import { EmptyState } from "../components/EmptyState";
import { ImageUploader } from "../components/ImageUploader";
import { Modal } from "../components/Modal";
import { ProductImage } from "../components/ProductImage";
import { StockStatusText } from "../components/StockStatusText";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../context/SettingsContext";
import { useToast } from "../context/ToastContext";
import { useAsyncData } from "../hooks/useAsyncData";
import { api, extractErrorMessage } from "../services/api";
import { formatCurrency } from "../utils/format";
function CategoriesPage() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();
  const isAdmin = user?.role === "admin";
  const { data: categories, loading, reload } = useAsyncData(async () => {
    const res = await api.get("/categories");
    return res.data.data;
  }, []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", image: "" });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [viewingCat, setViewingCat] = useState(null);
  const [catProducts, setCatProducts] = useState([]);
  const [loadingCatProducts, setLoadingCatProducts] = useState(false);
  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", description: "", image: "" });
    setModalOpen(true);
  };
  const openEdit = (cat) => {
    setEditing(cat);
    setForm({ name: cat.name, description: cat.description || "", image: cat.image || "" });
    setModalOpen(true);
  };
  const openProducts = async (cat) => {
    setViewingCat(cat);
    setLoadingCatProducts(true);
    try {
      const res = await api.get(
        `/categories/${cat._id}/products`
      );
      setCatProducts(res.data.data.products);
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
    } finally {
      setLoadingCatProducts(false);
    }
  };
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/categories/${editing._id}`, form);
        showToast("Category updated.", "success");
      } else {
        await api.post("/categories", form);
        showToast("Category created.", "success");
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
      await api.delete(`/categories/${deleteTarget._id}`);
      showToast("Category deleted.", "success");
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
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Categories</h1>
          <p className="mt-1 text-sm text-slate-500">
            Organize products into groups and inspect items assigned to each category.
          </p>
        </div>
        {isAdmin && <button
    type="button"
    onClick={openCreate}
    className="inline-flex items-center justify-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 whitespace-nowrap"
  >
            <Plus className="h-4 w-4" />
            Add Category
          </button>}
      </div>

      {loading ? <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-56 animate-pulse rounded-lg border border-slate-200 bg-white" />)}
        </div> : !categories || categories.length === 0 ? <EmptyState
    title="No categories yet"
    description="Create your first product category to organize inventory."
    action={isAdmin ? <button
      type="button"
      onClick={openCreate}
      className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
    >
                <Plus className="h-4 w-4" />
                Add Category
              </button> : void 0}
  /> : <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => <div
    key={cat._id}
    className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white"
  >
              <ProductImage
    src={cat.image}
    alt={cat.name}
    className="aspect-[4/2] w-full rounded-none border-0 border-b border-slate-200"
    iconSize="h-8 w-8"
  />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold text-slate-900">{cat.name}</h2>
                    <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                      {cat.productCount || 0} product{cat.productCount === 1 ? "" : "s"}
                    </p>
                  </div>
                  {isAdmin && <div className="flex shrink-0 items-center gap-1">
                      <button
    type="button"
    onClick={() => openEdit(cat)}
    className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-700"
    aria-label={`Edit ${cat.name}`}
  >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
    type="button"
    onClick={() => setDeleteTarget(cat)}
    className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
    aria-label={`Delete ${cat.name}`}
  >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>}
                </div>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                  {cat.description || "No description provided."}
                </p>
                <button
    type="button"
    onClick={() => void openProducts(cat)}
    className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-medium text-teal-700 hover:underline"
  >
                  <FolderOpen className="h-4 w-4" />
                  View products
                </button>
              </div>
            </div>)}
        </div>}

      <Modal
    open={modalOpen}
    onClose={() => setModalOpen(false)}
    title={editing ? "Edit Category" : "Add Category"}
  >
        <form onSubmit={handleSave} className="space-y-4">
          <ImageUploader
    label="Category Image"
    value={form.image}
    onChange={(url) => setForm((f) => ({ ...f, image: url }))}
  />
          <div>
            <label className="block text-sm font-medium text-slate-700">Category Name</label>
            <input
    type="text"
    required
    value={form.name}
    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Description</label>
            <textarea
    rows={3}
    value={form.description}
    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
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
              {editing ? "Save Changes" : "Create Category"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
    open={Boolean(viewingCat)}
    onClose={() => setViewingCat(null)}
    title={viewingCat ? `Products in ${viewingCat.name}` : "Category Products"}
    maxWidth="max-w-2xl"
  >
        {loadingCatProducts ? <div className="flex items-center justify-center py-8 text-slate-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-teal-700" />
            Loading products...
          </div> : catProducts.length === 0 ? <p className="py-8 text-center text-sm text-slate-500">
            No products are assigned to this category yet.
          </p> : <ul className="divide-y divide-slate-100">
            {catProducts.map((p) => <li key={p._id} className="flex items-center justify-between gap-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <ProductImage src={p.image} alt={p.name} className="h-10 w-10 rounded-md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{p.name}</p>
                    <p className="font-mono text-xs text-slate-500">{p.sku}</p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono text-sm font-medium text-slate-900 tabular-nums">
                    {formatCurrency(p.sellingPrice, settings.currencySymbol)} · {p.currentStock} {p.unit}
                  </p>
                  <StockStatusText currentStock={p.currentStock} minStockLevel={p.minStockLevel} />
                </div>
              </li>)}
          </ul>}
      </Modal>

      <ConfirmModal
    open={Boolean(deleteTarget)}
    title="Delete category"
    description={`Delete "${deleteTarget?.name}"? Categories with assigned products cannot be deleted.`}
    confirmLabel="Delete Category"
    destructive
    loading={deleting}
    onConfirm={() => void handleDelete()}
    onCancel={() => setDeleteTarget(null)}
  />
    </div>;
}
export {
  CategoriesPage
};
