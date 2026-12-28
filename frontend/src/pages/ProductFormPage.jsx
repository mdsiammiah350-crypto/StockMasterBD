import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { ImageUploader } from "../components/ImageUploader";
import { useToast } from "../context/ToastContext";
import { api, extractErrorMessage } from "../services/api";
function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    sku: "",
    barcode: "",
    category: "",
    supplier: "",
    image: "",
    purchasePrice: "",
    sellingPrice: "",
    currentStock: "0",
    minStockLevel: "5",
    unit: "pcs",
    description: ""
  });
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [catRes, supRes] = await Promise.all([
          api.get("/categories"),
          api.get("/suppliers")
        ]);
        if (!active) return;
        setCategories(catRes.data.data);
        setSuppliers(supRes.data.data);
        if (isEdit && id) {
          const prodRes = await api.get(`/products/${id}`);
          const p = prodRes.data.data;
          setForm({
            name: p.name,
            sku: p.sku,
            barcode: p.barcode || "",
            category: typeof p.category === "object" && p.category ? p.category._id : String(p.category || ""),
            supplier: typeof p.supplier === "object" && p.supplier ? p.supplier._id : String(p.supplier || ""),
            image: p.image || "",
            purchasePrice: String(p.purchasePrice),
            sellingPrice: String(p.sellingPrice),
            currentStock: String(p.currentStock),
            minStockLevel: String(p.minStockLevel),
            unit: p.unit || "pcs",
            description: p.description || ""
          });
        } else {
          setForm((prev) => ({
            ...prev,
            category: catRes.data.data[0]?._id || "",
            supplier: supRes.data.data[0]?._id || ""
          }));
        }
      } catch (err) {
        showToast(extractErrorMessage(err, "Failed to load form data."), "error");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, isEdit, showToast]);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        purchasePrice: Number(form.purchasePrice),
        sellingPrice: Number(form.sellingPrice),
        currentStock: Number(form.currentStock),
        minStockLevel: Number(form.minStockLevel)
      };
      if (isEdit && id) {
        await api.put(`/products/${id}`, payload);
        showToast("Product updated successfully.", "success");
      } else {
        await api.post("/products", payload);
        showToast("Product added successfully.", "success");
      }
      navigate("/products");
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };
  if (loading) {
    return <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-teal-700" />
        Loading product form...
      </div>;
  }
  return <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
    to="/products"
    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
  >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          {isEdit ? "Edit Product" : "Add New Product"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Enter SKU, category, supplier, pricing, and stock thresholds.
        </p>
      </div>

      <form
    onSubmit={handleSubmit}
    className="space-y-6 rounded-lg border border-slate-200 bg-white p-6"
  >
        <ImageUploader
    label="Product Image"
    value={form.image}
    onChange={(url) => setForm((f) => ({ ...f, image: url }))}
  />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700">Product Name</label>
            <input
    type="text"
    required
    value={form.name}
    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
    placeholder="e.g., AeroBook Pro 14 Laptop"
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 focus:outline-none"
  />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">SKU / Product Code</label>
            <input
    type="text"
    required
    value={form.sku}
    onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value.toUpperCase() }))}
    placeholder="SM-LAP-101"
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm uppercase focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 focus:outline-none"
  />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Barcode</label>
            <input
    type="text"
    value={form.barcode}
    onChange={(e) => setForm((f) => ({ ...f, barcode: e.target.value }))}
    placeholder="8941100101014"
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 focus:outline-none"
  />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Category</label>
            <select
    required
    value={form.category}
    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  >
              <option value="">Select category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>
                  {c.name}
                </option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Supplier</label>
            <select
    required
    value={form.supplier}
    onChange={(e) => setForm((f) => ({ ...f, supplier: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  >
              <option value="">Select supplier</option>
              {suppliers.map((s) => <option key={s._id} value={s._id}>
                  {s.companyName}
                </option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Purchase Price</label>
            <input
    type="number"
    required
    min="0"
    step="0.01"
    value={form.purchasePrice}
    onChange={(e) => setForm((f) => ({ ...f, purchasePrice: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none"
  />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Selling Price</label>
            <input
    type="number"
    required
    min="0"
    step="0.01"
    value={form.sellingPrice}
    onChange={(e) => setForm((f) => ({ ...f, sellingPrice: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none"
  />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Current Stock</label>
            <input
    type="number"
    required
    min="0"
    step="1"
    value={form.currentStock}
    onChange={(e) => setForm((f) => ({ ...f, currentStock: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none"
  />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">Min Stock Level</label>
              <input
    type="number"
    required
    min="0"
    step="1"
    value={form.minStockLevel}
    onChange={(e) => setForm((f) => ({ ...f, minStockLevel: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none"
  />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Unit</label>
              <input
    type="text"
    value={form.unit}
    onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
    placeholder="pcs"
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700">Description</label>
            <textarea
    rows={3}
    value={form.description}
    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
    placeholder="Optional specifications, warranty info, or handling notes..."
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 focus:outline-none"
  />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-5">
          <Link
    to="/products"
    className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
  >
            Cancel
          </Link>
          <button
    type="submit"
    disabled={saving}
    className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-5 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
  >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEdit ? "Save Changes" : "Create Product"}
          </button>
        </div>
      </form>
    </div>;
}
export {
  ProductFormPage
};
