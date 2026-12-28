import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { CardGridSkeleton, TableSkeleton } from "../components/LoadingSkeleton";
import { StockStatusText } from "../components/StockStatusText";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../context/SettingsContext";
import { useAsyncData } from "../hooks/useAsyncData";
import { api } from "../services/api";
import { formatCurrency, formatDate, formatNumber } from "../utils/format";
function DashboardPage() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const symbol = settings.currencySymbol;
  const { data, loading, error, reload } = useAsyncData(async () => {
    const res = await api.get("/dashboard");
    return res.data.data;
  }, []);
  if (loading) {
    return <div className="space-y-6">
        <div className="h-8 w-56 animate-pulse rounded bg-slate-200" />
        <CardGridSkeleton count={8} />
        <TableSkeleton rows={5} cols={4} />
      </div>;
  }
  if (error || !data) {
    return <div className="rounded-lg border border-red-200 bg-white p-6">
        <p className="text-sm font-medium text-red-700">{error || "Unable to load dashboard."}</p>
        <button
      type="button"
      onClick={() => void reload()}
      className="mt-3 rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
    >
          Retry
        </button>
      </div>;
  }
  const { stats, monthlySeries, topSellingProducts, recentTransactions, lowStockAlerts } = data;
  const kpis = [
    {
      label: "Total Products",
      value: formatNumber(stats.totalProducts),
      meta: `${formatNumber(stats.totalCategories)} categories \xB7 ${formatNumber(stats.totalSuppliers)} suppliers`
    },
    {
      label: "Total Categories",
      value: formatNumber(stats.totalCategories),
      meta: "Active catalog groups"
    },
    {
      label: "Total Suppliers",
      value: formatNumber(stats.totalSuppliers),
      meta: "Verified vendors"
    },
    {
      label: "Total Stock Quantity",
      value: formatNumber(stats.totalStockQuantity),
      meta: `Cost value ${formatCurrency(stats.inventoryValue, symbol)}`
    },
    {
      label: "Total Sales",
      value: formatCurrency(stats.totalSalesAmount, symbol),
      meta: `${formatNumber(stats.totalSalesCount)} completed invoices`
    },
    {
      label: "Total Purchase Amount",
      value: formatCurrency(stats.totalPurchaseAmount, symbol),
      meta: `${formatNumber(stats.totalPurchaseCount)} purchase orders`
    },
    {
      label: "Low Stock Products",
      value: formatNumber(stats.lowStockCount),
      meta: "At or below minimum level",
      accent: stats.lowStockCount > 0 ? "text-amber-700" : "text-slate-900"
    },
    {
      label: "Out of Stock Products",
      value: formatNumber(stats.outOfStockCount),
      meta: "Needs immediate restock",
      accent: stats.outOfStockCount > 0 ? "text-red-700" : "text-slate-900"
    }
  ];
  return <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome back, {user?.name}. Live inventory summary across products, purchases, and sales.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
    to="/purchases"
    className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
  >
            Record Purchase
          </Link>
          <Link
    to="/reports"
    className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
  >
            View Reports
          </Link>
        </div>
      </div>

      {
    /* 8 KPI Cards */
  }
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((item) => <div
    key={item.label}
    className="rounded-lg border border-slate-200 bg-white p-5"
  >
            <p className="text-xs font-medium text-slate-500">{item.label}</p>
            <p
    className={`mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums ${item.accent || "text-slate-900"}`}
  >
              {item.value}
            </p>
            <p className="mt-1.5 text-xs text-slate-500 tabular-nums">{item.meta}</p>
          </div>)}
      </section>

      {
    /* Sales Overview & Top Selling Split */
  }
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Monthly Sales & Purchase Report</h2>
              <p className="text-xs text-slate-500">Rolling 6-month revenue, purchases, and profit comparison</p>
            </div>
            <p className="text-xs font-medium text-slate-600 tabular-nums">
              Estimated profit:{" "}
              <span className="font-mono font-semibold text-teal-700">
                {formatCurrency(stats.estimatedProfit, symbol)}
              </span>
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis
    tick={{ fontSize: 11, fill: "#64748b" }}
    axisLine={false}
    tickLine={false}
    tickFormatter={(v) => `${symbol}${Number(v) >= 1e3 ? `${Math.round(Number(v) / 1e3)}k` : v}`}
  />
                <Tooltip
    formatter={(value) => formatCurrency(Number(value), symbol)}
    contentStyle={{
      borderRadius: "8px",
      border: "1px solid #e2e8f0",
      fontSize: "12px"
    }}
  />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="sales" name="Sales" fill="#0f766e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="purchases" name="Purchases" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" name="Profit" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col rounded-lg border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Top Selling Products</h2>
            <Link to="/products" className="text-xs font-medium text-teal-700 hover:underline">
              All items
            </Link>
          </div>
          {topSellingProducts.length === 0 ? <p className="py-10 text-center text-sm text-slate-500">No sales recorded yet.</p> : <ul className="divide-y divide-slate-100">
              {topSellingProducts.map((item) => <li key={item.productId} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{item.name}</p>
                    <p className="font-mono text-xs text-slate-500 tabular-nums">
                      {item.sku} · {item.unitsSold} sold
                    </p>
                  </div>
                  <p className="shrink-0 font-mono text-sm font-medium text-slate-900 tabular-nums">
                    {formatCurrency(item.revenue, symbol)}
                  </p>
                </li>)}
            </ul>}
        </div>
      </section>

      {
    /* Recent Transactions & Low Stock Alerts */
  }
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">Recent Transactions</h2>
            <Link
    to="/sales"
    className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline"
  >
              View sales <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-5 py-3">Invoice</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Customer / Supplier</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentTransactions.length === 0 ? <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                      No transactions yet.
                    </td>
                  </tr> : recentTransactions.map((tx) => <tr key={`${tx.type}-${tx.id}`} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-mono text-xs font-medium text-slate-900 whitespace-nowrap tabular-nums">
                        {tx.reference}
                      </td>
                      <td className="px-5 py-3 text-xs font-medium whitespace-nowrap">
                        <span className={tx.type === "SALE" ? "text-teal-700" : "text-slate-600"}>
                          {tx.type === "SALE" ? "Sale" : "Purchase"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-slate-700">{tx.party}</td>
                      <td className="px-5 py-3 text-xs text-slate-500 whitespace-nowrap tabular-nums">
                        {formatDate(tx.date)}
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-sm font-medium text-slate-900 whitespace-nowrap tabular-nums">
                        {formatCurrency(tx.amount, symbol)}
                      </td>
                    </tr>)}
              </tbody>
            </table>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Low Stock Alerts
            </h2>
            <Link to="/stock" className="text-xs font-medium text-teal-700 hover:underline">
              Restock
            </Link>
          </div>
          {lowStockAlerts.length === 0 ? <p className="px-5 py-10 text-center text-sm text-slate-500">
              All products are above minimum stock levels.
            </p> : <ul className="divide-y divide-slate-100">
              {lowStockAlerts.map((prod) => <li key={prod._id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{prod.name}</p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      <span className="font-mono">{prod.sku}</span> · Min {prod.minStockLevel}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {prod.currentStock} {prod.unit}
                    </p>
                    <StockStatusText
    currentStock={prod.currentStock}
    minStockLevel={prod.minStockLevel}
  />
                  </div>
                </li>)}
            </ul>}
        </div>
      </section>
    </div>;
}
export {
  DashboardPage
};
