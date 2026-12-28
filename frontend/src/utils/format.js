import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
function formatCurrency(amount, symbol = "\u09F3") {
  const num = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return `${symbol}${num.toLocaleString("en-US", {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  })}`;
}
function formatNumber(value) {
  const num = Number.isFinite(Number(value)) ? Number(value) : 0;
  return num.toLocaleString("en-US");
}
function formatDate(dateStr) {
  if (!dateStr) return "\u2014";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "\u2014";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}
function formatDateTime(dateStr) {
  if (!dateStr) return "\u2014";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "\u2014";
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}
function getSafeImageUrl(url) {
  if (!url) return "";
  const trimmed = url.trim();
  if (trimmed.startsWith("/uploads/") || trimmed.startsWith("/src/assets/images/")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    return "";
  }
  return "";
}
function exportReportToPdf(opts) {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text(opts.companyName || "StockMasterBD", 40, 42);
  doc.setFontSize(12);
  doc.setTextColor(15, 118, 110);
  doc.text(opts.title, 40, 62);
  if (opts.subtitle) {
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(opts.subtitle, 40, 78);
  }
  autoTable(doc, {
    startY: 94,
    head: [opts.columns],
    body: opts.rows,
    styles: {
      fontSize: 9,
      cellPadding: 6,
      textColor: [30, 41, 59]
    },
    headStyles: {
      fillColor: [15, 118, 110],
      textColor: [255, 255, 255],
      fontStyle: "bold"
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    margin: { left: 40, right: 40 }
  });
  doc.save(opts.filename);
}
export {
  exportReportToPdf,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatNumber,
  getSafeImageUrl
};
