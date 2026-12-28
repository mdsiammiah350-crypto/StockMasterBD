import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { ConfirmModal } from "../components/ConfirmModal";
import { EmptyState } from "../components/EmptyState";
import { TableSkeleton } from "../components/LoadingSkeleton";
import { Pagination } from "../components/Pagination";
import { ProductImage } from "../components/ProductImage";
import { StockStatusText } from "../components/StockStatusText";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../context/SettingsContext";
import { useToast } from "../context/ToastContext";
import { useDebounce } from "../hooks/useDebounce";
import { api, extractErrorMessage } from "../services/api";
import { formatCurrency, formatNumber } from "../utils/format";
function ProductsPage() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();
  const isAdmin = user?.role === "admin";
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1
  });
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/products", {
        params: {
          search: debouncedSearch,
          category: categoryFilter,
          stockStatus: stockFilter,
          page,
          limit: 8
        }
      });
      setProducts(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      showToast(extractErrorMessage(err, "Failed to load products."), "error");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, categoryFilter, stockFilter, page, showToast]);
  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);
  useEffect(() => {
    api.get("/categories").then((res) => setCategories(res.data.data)).catch(() => {
    });
  }, []);
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget._id}`);
      showToast(`Deleted "${deleteTarget.name}".`, "success");
      setDeleteTarget(null);
      void loadProducts();
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
    } finally {
      setDeleting(false);
    }
  };
  const getCategoryName = (cat) => cat && typeof cat === "object" ? cat.name : "Uncategorized";
  const getSupplierName = (sup) => sup && typeof sup === "object" ? sup.companyName : "\u2014";
  return <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Products</h1>
          <p className="mt-1 text-sm text-slate-500">
            Browse, search, and manage SKUs, pricing, and minimum stock thresholds.
          </p>
        </div>
        {isAdmin && <Link
    to="/products/new"
    className="inline-flex items-center justify-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
  >
            <Plus className="h-4 w-4" />
            Add Product
          </Link>}
      </div>

      {
    /* Filters Toolbar */
  }
      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
    type="search"
    value={search}
    onChange={(e) => {
      setSearch(e.target.value);
      setPage(1);
    }}
    placeholder="Search by product name, SKU, or barcode..."
    className="w-full rounded-md border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 focus:outline-none"
  />
        </div>
        <select
    value={categoryFilter}
    onChange={(e) => {
      setCategoryFilter(e.target.value);
      setPage(1);
    }}
    className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-teal-600 focus:outline-none"
    aria-label="Filter by category"
  >
          <option value="all">All Categories</option>
          {categories.map((cat) => <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>)}
        </select>
        <select
    value={stockFilter}
    onChange={(e) => {
      setStockFilter(e.target.value);
      setPage(1);
    }}
    className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-teal-600 focus:outline-none"
    aria-label="Filter by stock status"
  >
          <option value="all">All Stock Statuses</option>
          <option value="in-stock">In Stock</option>
          <option value="low-stock">Low Stock</option>
          <option value="out-of-stock">Out of Stock</option>
        </select>
      </div>

      {
    /* Product Table */
  }
      {loading ? <TableSkeleton rows={6} cols={7} /> : products.length === 0 ? <EmptyState
    title="No products found"
    description={search || categoryFilter !== "all" || stockFilter !== "all" ? "Try adjusting your search or filter criteria." : "Add your first product to begin tracking inventory."}
    action={isAdmin ? <Link
      to="/products/new"
      className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
    >
                <Plus className="h-4 w-4" />
                Add Product
              </Link> : void 0}
  /> : <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category / Supplier</th>
                  <th className="px-4 py-3 text-right">Purchase</th>
                  <th className="px-4 py-3 text-right">Selling</th>
                  <th className="px-4 py-3 text-right">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  {isAdmin && <th className="px-4 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => <tr key={p._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <ProductImage src={p.image} alt={p.name} className="h-11 w-11 rounded-md" />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900">{p.name}</p>
                          <p className="font-mono text-xs text-slate-500 tabular-nums">
                            {p.sku}
                            {p.barcode ? ` \xB7 ${p.barcode}` : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-slate-800">{getCategoryName(p.category)}</p>
                      <p className="text-xs text-slate-500">{getSupplierName(p.supplier)}</p>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm text-slate-600 whitespace-nowrap tabular-nums">
                      {formatCurrency(p.purchasePrice, settings.currencySymbol)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm font-medium text-slate-900 whitespace-nowrap tabular-nums">
                      {formatCurrency(p.sellingPrice, settings.currencySymbol)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                        {formatNumber(p.currentStock)}{" "}
                        <span className="font-sans text-xs font-normal text-slate-500">{p.unit}</span>
                      </p>
                      <p className="text-xs text-slate-400 tabular-nums">Min {p.minStockLevel}</p>
                    </td>
                    <td className="px-4 py-3">
                      <StockStatusText
    currentStock={p.currentStock}
    minStockLevel={p.minStockLevel}
  />
                    </td>
                    {isAdmin && <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Link
    to={`/products/edit/${p._id}`}
    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-teal-700"
    title="Edit product"
    aria-label={`Edit ${p.name}`}
  >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
    type="button"
    onClick={() => setDeleteTarget(p)}
    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600"
    title="Delete product"
    aria-label={`Delete ${p.name}`}
  >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>}
                  </tr>)}
              </tbody>
            </table>
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>}

      <ConfirmModal
    open={Boolean(deleteTarget)}
    title="Delete product"
    description={`Are you sure you want to delete "${deleteTarget?.name}" (${deleteTarget?.sku})? This action cannot be undone.`}
    confirmLabel="Delete Product"
    destructive
    loading={deleting}
    onConfirm={() => void handleDelete()}
    onCancel={() => setDeleteTarget(null)}
  />
    </div>;
}
export {
  ProductsPage
};
