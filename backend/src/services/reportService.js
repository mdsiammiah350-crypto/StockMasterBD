import { dbService } from "./dbService.js";
function monthKey(dateStr) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "Unknown";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
function monthLabel(key) {
  const [y, m] = key.split("-").map(Number);
  if (!y || !m) return key;
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit"
  });
}
function inDateRange(dateStr, startDate, endDate) {
  const t = new Date(dateStr).getTime();
  if (Number.isNaN(t)) return false;
  if (startDate) {
    const start = (/* @__PURE__ */ new Date(`${startDate}T00:00:00`)).getTime();
    if (!Number.isNaN(start) && t < start) return false;
  }
  if (endDate) {
    const end = (/* @__PURE__ */ new Date(`${endDate}T23:59:59.999`)).getTime();
    if (!Number.isNaN(end) && t > end) return false;
  }
  return true;
}
async function buildDashboardSummary() {
  const [products, categories, suppliers, purchases, sales, movements] = await Promise.all([
    dbService.listProductsPopulated(),
    dbService.listCategories(),
    dbService.listSuppliers(),
    dbService.listPurchasesPopulated(),
    dbService.listSalesPopulated(),
    dbService.listStockMovementsPopulated()
  ]);
  const totalStockQuantity = products.reduce((sum, p) => sum + Number(p.currentStock || 0), 0);
  const totalSalesAmount = sales.reduce((sum, s) => sum + Number(s.totalAmount || 0), 0);
  const totalSalesCost = sales.reduce((sum, s) => sum + Number(s.totalCost || 0), 0);
  const totalPurchaseAmount = purchases.reduce((sum, p) => sum + Number(p.totalAmount || 0), 0);
  const inventoryValue = products.reduce(
    (sum, p) => sum + Number(p.currentStock || 0) * Number(p.purchasePrice || 0),
    0
  );
  const lowStockProducts = products.filter(
    (p) => p.currentStock > 0 && p.currentStock <= p.minStockLevel
  );
  const outOfStockProducts = products.filter((p) => p.currentStock === 0);
  const months = [];
  const now = /* @__PURE__ */ new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  const salesByMonth = /* @__PURE__ */ new Map();
  const profitByMonth = /* @__PURE__ */ new Map();
  const purchasesByMonth = /* @__PURE__ */ new Map();
  for (const s of sales) {
    const k = monthKey(s.saleDate);
    salesByMonth.set(k, (salesByMonth.get(k) || 0) + s.totalAmount);
    profitByMonth.set(k, (profitByMonth.get(k) || 0) + (s.totalAmount - s.totalCost));
  }
  for (const p of purchases) {
    const k = monthKey(p.purchaseDate);
    purchasesByMonth.set(k, (purchasesByMonth.get(k) || 0) + p.totalAmount);
  }
  const monthlySeries = months.map((k) => ({
    month: monthLabel(k),
    sales: salesByMonth.get(k) || 0,
    purchases: purchasesByMonth.get(k) || 0,
    profit: profitByMonth.get(k) || 0
  }));
  const topMap = /* @__PURE__ */ new Map();
  for (const s of sales) {
    for (const item of s.items) {
      const existing = topMap.get(item.product) || {
        productId: item.product,
        name: item.productName,
        sku: item.sku,
        unitsSold: 0,
        revenue: 0
      };
      existing.unitsSold += item.quantity;
      existing.revenue += item.subtotal;
      topMap.set(item.product, existing);
    }
  }
  const topSellingProducts = Array.from(topMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  const recentTransactions = [
    ...sales.slice(0, 5).map((s) => ({
      id: s._id,
      type: "SALE",
      reference: s.invoiceNumber,
      party: s.customerName,
      amount: s.totalAmount,
      date: s.saleDate,
      itemsCount: s.items.reduce((acc, i) => acc + i.quantity, 0)
    })),
    ...purchases.slice(0, 5).map((p) => ({
      id: p._id,
      type: "PURCHASE",
      reference: p.invoiceNumber,
      party: p.supplier?.companyName || "Supplier",
      amount: p.totalAmount,
      date: p.purchaseDate,
      itemsCount: p.items.reduce((acc, i) => acc + i.quantity, 0)
    }))
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  return {
    stats: {
      totalProducts: products.length,
      totalCategories: categories.length,
      totalSuppliers: suppliers.length,
      totalStockQuantity,
      totalSalesAmount,
      totalSalesCount: sales.length,
      totalPurchaseAmount,
      totalPurchaseCount: purchases.length,
      estimatedProfit: totalSalesAmount - totalSalesCost,
      inventoryValue,
      lowStockCount: lowStockProducts.length,
      outOfStockCount: outOfStockProducts.length
    },
    monthlySeries,
    topSellingProducts,
    recentTransactions,
    lowStockAlerts: [...outOfStockProducts, ...lowStockProducts].slice(0, 8),
    recentMovementsCount: movements.length
  };
}
async function generateReport(type, startDate, endDate, search) {
  const query = (search || "").trim().toLowerCase();
  if (type === "daily-sales" || type === "weekly-sales" || type === "monthly-sales") {
    const allSales2 = await dbService.listSalesPopulated();
    const filtered = allSales2.filter((s) => {
      if (!inDateRange(s.saleDate, startDate, endDate)) return false;
      if (query) {
        return s.invoiceNumber.toLowerCase().includes(query) || s.customerName.toLowerCase().includes(query) || s.items.some((i) => i.productName.toLowerCase().includes(query));
      }
      return true;
    });
    const grouped = /* @__PURE__ */ new Map();
    for (const s of filtered) {
      const d = new Date(s.saleDate);
      let key = s.saleDate.slice(0, 10);
      if (type === "weekly-sales") {
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        const start = new Date(d.setDate(diff));
        key = `Week of ${start.toISOString().slice(0, 10)}`;
      } else if (type === "monthly-sales") {
        key = monthLabel(monthKey(s.saleDate));
      }
      const g = grouped.get(key) || { period: key, invoices: 0, units: 0, revenue: 0, cost: 0, profit: 0 };
      g.invoices += 1;
      g.units += s.items.reduce((acc, i) => acc + i.quantity, 0);
      g.revenue += s.totalAmount;
      g.cost += s.totalCost;
      g.profit += s.totalAmount - s.totalCost;
      grouped.set(key, g);
    }
    const rows2 = Array.from(grouped.values()).sort((a, b) => a.period.localeCompare(b.period));
    const totals = {
      invoices: filtered.length,
      units: rows2.reduce((s, r) => s + r.units, 0),
      revenue: rows2.reduce((s, r) => s + r.revenue, 0),
      profit: rows2.reduce((s, r) => s + r.profit, 0)
    };
    return { type, rows: rows2, totals, chart: rows2 };
  }
  if (type === "purchases") {
    const allPurchases = await dbService.listPurchasesPopulated();
    const rows2 = allPurchases.filter((p) => {
      if (!inDateRange(p.purchaseDate, startDate, endDate)) return false;
      if (query) {
        return p.invoiceNumber.toLowerCase().includes(query) || (p.supplier?.companyName || "").toLowerCase().includes(query);
      }
      return true;
    }).map((p) => ({
      invoiceNumber: p.invoiceNumber,
      date: p.purchaseDate.slice(0, 10),
      supplier: p.supplier?.companyName || "Unknown",
      items: p.items.reduce((acc, i) => acc + i.quantity, 0),
      totalAmount: p.totalAmount
    }));
    return {
      type,
      rows: rows2,
      totals: {
        invoices: rows2.length,
        items: rows2.reduce((s, r) => s + r.items, 0),
        totalAmount: rows2.reduce((s, r) => s + r.totalAmount, 0)
      },
      chart: rows2.slice(0, 12).map((r) => ({ period: r.invoiceNumber, amount: r.totalAmount }))
    };
  }
  if (type === "stock" || type === "low-stock") {
    const products = await dbService.listProductsPopulated();
    const filtered = products.filter((p) => {
      if (type === "low-stock" && p.currentStock > p.minStockLevel) return false;
      if (query) {
        return p.name.toLowerCase().includes(query) || p.sku.toLowerCase().includes(query) || (p.category?.name || "").toLowerCase().includes(query);
      }
      return true;
    });
    const rows2 = filtered.map((p) => ({
      name: p.name,
      sku: p.sku,
      category: p.category?.name || "Uncategorized",
      supplier: p.supplier?.companyName || "Unknown",
      currentStock: p.currentStock,
      minStockLevel: p.minStockLevel,
      stockValue: p.currentStock * p.purchasePrice,
      status: p.currentStock === 0 ? "Out of Stock" : p.currentStock <= p.minStockLevel ? "Low Stock" : "In Stock"
    }));
    return {
      type,
      rows: rows2,
      totals: {
        products: rows2.length,
        units: rows2.reduce((s, r) => s + r.currentStock, 0),
        stockValue: rows2.reduce((s, r) => s + r.stockValue, 0)
      },
      chart: rows2.slice(0, 10).map((r) => ({ period: r.sku, stock: r.currentStock }))
    };
  }
  const allSales = await dbService.listSalesPopulated();
  const rows = allSales.filter((s) => {
    if (!inDateRange(s.saleDate, startDate, endDate)) return false;
    if (query) {
      return s.invoiceNumber.toLowerCase().includes(query) || s.customerName.toLowerCase().includes(query);
    }
    return true;
  }).map((s) => {
    const profit = s.totalAmount - s.totalCost;
    const margin = s.totalAmount > 0 ? Math.round(profit / s.totalAmount * 1e3) / 10 : 0;
    return {
      invoiceNumber: s.invoiceNumber,
      date: s.saleDate.slice(0, 10),
      customer: s.customerName,
      revenue: s.totalAmount,
      cost: s.totalCost,
      profit,
      marginPercent: margin
    };
  });
  const totalRevenue = rows.reduce((s, r) => s + r.revenue, 0);
  const totalCost = rows.reduce((s, r) => s + r.cost, 0);
  const totalProfit = totalRevenue - totalCost;
  return {
    type,
    rows,
    totals: {
      revenue: totalRevenue,
      cost: totalCost,
      profit: totalProfit,
      avgMargin: totalRevenue > 0 ? Math.round(totalProfit / totalRevenue * 1e3) / 10 : 0
    },
    chart: rows.slice().reverse().map((r) => ({ period: r.date, revenue: r.revenue, profit: r.profit }))
  };
}
export {
  buildDashboardSummary,
  generateReport
};
