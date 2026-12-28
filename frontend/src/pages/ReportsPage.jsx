import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Download, FileSpreadsheet, Search } from "lucide-react";
import { TableSkeleton } from "../components/LoadingSkeleton";
import { useSettings } from "../context/SettingsContext";
import { useToast } from "../context/ToastContext";
import { useDebounce } from "../hooks/useDebounce";
import { api, extractErrorMessage, getApiToken } from "../services/api";
import { exportReportToPdf, formatCurrency } from "../utils/format";
const TABS = [
  { id: "daily-sales", label: "Daily Sales" },
  { id: "weekly-sales", label: "Weekly Sales" },
  { id: "monthly-sales", label: "Monthly Sales" },
  { id: "purchases", label: "Purchases" },
  { id: "stock", label: "Product Stock" },
  { id: "low-stock", label: "Low Stock" },
  { id: "profit", label: "Profit Estimation" }
];
function ReportsPage() {
  const { settings } = useSettings();
  const { showToast } = useToast();
  const symbol = settings.currencySymbol;
  const [tab, setTab] = useState("monthly-sales");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/reports", {
        params: {
          type: tab,
          startDate: startDate || void 0,
          endDate: endDate || void 0,
          search: debouncedSearch || void 0
        }
      });
      setReport(res.data.data);
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
    } finally {
      setLoading(false);
    }
  }, [tab, startDate, endDate, debouncedSearch, showToast]);
  useEffect(() => {
    void loadReport();
  }, [loadReport]);
  const handleExportCsv = async () => {
    try {
      const params = new URLSearchParams({ type: tab });
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      if (debouncedSearch) params.set("search", debouncedSearch);
      const token = getApiToken();
      const response = await fetch(`/api/reports/export/csv?${params.toString()}`, {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : void 0
      });
      if (!response.ok) throw new Error("CSV export failed.");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `stockmasterbd-${tab}-report.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("CSV report downloaded.", "success");
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
    }
  };
  const handleExportPdf = () => {
    if (!report || report.rows.length === 0) {
      showToast("No rows available to export.", "info");
      return;
    }
    const keys = Object.keys(report.rows[0]);
    const labelMap = {
      period: "Period",
      invoices: "Invoices",
      units: "Units",
      revenue: "Revenue",
      cost: "Cost",
      profit: "Profit",
      invoiceNumber: "Invoice",
      date: "Date",
      supplier: "Supplier",
      items: "Units",
      totalAmount: "Total",
      name: "Product",
      sku: "SKU",
      category: "Category",
      currentStock: "Stock",
      minStockLevel: "Min",
      stockValue: "Value",
      status: "Status",
      customer: "Customer",
      marginPercent: "Margin %"
    };
    const tabTitle = TABS.find((t) => t.id === tab)?.label || "Report";
    exportReportToPdf({
      companyName: settings.companyName,
      title: `${tabTitle} Report`,
      subtitle: startDate || endDate ? `Date range: ${startDate || "Any"} to ${endDate || "Present"}` : `Generated on ${(/* @__PURE__ */ new Date()).toLocaleDateString()}`,
      columns: keys.map((k) => labelMap[k] || k),
      rows: report.rows.map((r) => keys.map((k) => String(r[k] ?? ""))),
      filename: `stockmasterbd-${tab}-report.pdf`
    });
    showToast("PDF report downloaded.", "success");
  };
  const isCurrencyKey = (k) => ["revenue", "cost", "profit", "totalAmount", "stockValue"].includes(k);
  const columns = report && report.rows.length > 0 ? Object.keys(report.rows[0]) : [];
  const columnLabel = (k) => ({
    period: "Period",
    invoices: "Invoices",
    units: "Units",
    revenue: "Revenue",
    cost: "Cost",
    profit: "Profit",
    invoiceNumber: "Invoice",
    date: "Date",
    supplier: "Supplier",
    items: "Units",
    totalAmount: "Total Amount",
    name: "Product",
    sku: "SKU",
    category: "Category",
    currentStock: "Current Stock",
    minStockLevel: "Min Stock",
    stockValue: "Stock Value",
    status: "Status",
    customer: "Customer",
    marginPercent: "Margin %"
  })[k] || k;
  const chartKey = tab === "purchases" ? "amount" : tab === "stock" || tab === "low-stock" ? "stock" : "revenue";
  return <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Reports & Analytics</h1>
          <p className="mt-1 text-sm text-slate-500">
            Filter sales, purchase, inventory valuation, and profit reports with PDF and CSV export.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
    type="button"
    onClick={() => void handleExportCsv()}
    className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
  >
            <FileSpreadsheet className="h-4 w-4" />
            Export CSV
          </button>
          <button
    type="button"
    onClick={handleExportPdf}
    className="inline-flex items-center gap-1.5 rounded-md bg-teal-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-teal-800 whitespace-nowrap"
  >
            <Download className="h-4 w-4" />
            Export PDF
          </button>
        </div>
      </div>

      {
    /* Report Tabs */
  }
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-max items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1">
          {TABS.map((t) => <button
    key={t.id}
    type="button"
    onClick={() => setTab(t.id)}
    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${tab === t.id ? "bg-white text-teal-800 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
  >
              {t.label}
            </button>)}
        </div>
      </div>

      {
    /* Filters */
  }
      <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
    type="search"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder="Search invoice, product, customer, or supplier..."
    className="w-full rounded-md border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-teal-600 focus:outline-none"
  />
        </div>
        <input
    type="date"
    value={startDate}
    onChange={(e) => setStartDate(e.target.value)}
    disabled={tab === "stock" || tab === "low-stock"}
    className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-teal-600 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
    aria-label="Start date"
  />
        <input
    type="date"
    value={endDate}
    onChange={(e) => setEndDate(e.target.value)}
    disabled={tab === "stock" || tab === "low-stock"}
    className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-teal-600 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
    aria-label="End date"
  />
      </div>

      {
    /* Summary Cards */
  }
      {report && <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Object.entries(report.totals).map(([key, val]) => <div key={key} className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500 capitalize">
                {key === "avgMargin" ? "Average Margin" : key.replace(/([A-Z])/g, " $1")}
              </p>
              <p className="mt-1.5 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                {key === "avgMargin" ? `${val}%` : isCurrencyKey(key) ? formatCurrency(val, symbol) : val.toLocaleString()}
              </p>
            </div>)}
        </div>}

      {
    /* Visualization */
  }
      {report && report.chart.length > 0 && <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-sm font-semibold text-slate-900">
            {TABS.find((t) => t.id === tab)?.label} Chart
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.chart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <Tooltip
    formatter={(value) => chartKey === "stock" ? Number(value) : formatCurrency(Number(value), symbol)}
    contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "12px" }}
  />
                <Bar dataKey={chartKey} fill="#0f766e" radius={[4, 4, 0, 0]} />
                {tab === "profit" && <Bar dataKey="profit" fill="#0ea5e9" radius={[4, 4, 0, 0]} />}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>}

      {
    /* Data Table */
  }
      {loading ? <TableSkeleton rows={5} cols={5} /> : !report || report.rows.length === 0 ? <div className="rounded-lg border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
          No records match this report filter.
        </div> : <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  {columns.map((col) => <th
    key={col}
    className={`px-4 py-3 whitespace-nowrap ${isCurrencyKey(col) || ["invoices", "units", "items", "currentStock", "minStockLevel", "marginPercent"].includes(col) ? "text-right" : ""}`}
  >
                      {columnLabel(col)}
                    </th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.rows.map((row, idx) => <tr key={idx} className="hover:bg-slate-50/70">
                    {columns.map((col) => {
    const val = row[col];
    const numeric = isCurrencyKey(col) || ["invoices", "units", "items", "currentStock", "minStockLevel", "marginPercent"].includes(col);
    return <td
      key={col}
      className={`px-4 py-3 whitespace-nowrap ${numeric ? "text-right font-mono tabular-nums text-slate-900" : "text-slate-700"}`}
    >
                          {isCurrencyKey(col) ? formatCurrency(Number(val), symbol) : col === "marginPercent" ? `${val}%` : String(val ?? "\u2014")}
                        </td>;
  })}
                  </tr>)}
              </tbody>
            </table>
          </div>
        </div>}
    </div>;
}
export {
  ReportsPage
};
