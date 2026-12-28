import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useSettings } from "../context/SettingsContext";
import { useToast } from "../context/ToastContext";
import { api, extractErrorMessage } from "../services/api";
function SettingsPage() {
  const { settings, setSettings } = useSettings();
  const { showToast } = useToast();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    setForm(settings);
  }, [settings]);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put("/settings", form);
      setSettings(res.data.data);
      showToast("Workspace settings saved.", "success");
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };
  return <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure workspace branding, currency, invoice prefixes, and staff registration rules.
        </p>
      </div>

      <form
    onSubmit={handleSubmit}
    className="space-y-6 rounded-lg border border-slate-200 bg-white p-6"
  >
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
            <label className="block text-sm font-medium text-slate-700">Currency</label>
            <select
    value={form.currencyCode}
    onChange={(e) => setForm((f) => ({
      ...f,
      currencyCode: e.target.value === "USD" ? "USD" : "BDT",
      currencySymbol: e.target.value === "USD" ? "$" : "\u09F3"
    }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  >
              <option value="BDT">BDT (৳) — Bangladeshi Taka</option>
              <option value="USD">USD ($) — US Dollar</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Contact Email</label>
            <input
    type="email"
    value={form.companyEmail}
    onChange={(e) => setForm((f) => ({ ...f, companyEmail: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Contact Phone</label>
            <input
    type="tel"
    value={form.companyPhone}
    onChange={(e) => setForm((f) => ({ ...f, companyPhone: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700">Business Address</label>
            <input
    type="text"
    value={form.companyAddress}
    onChange={(e) => setForm((f) => ({ ...f, companyAddress: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Sale Invoice Prefix</label>
            <input
    type="text"
    maxLength={10}
    value={form.invoicePrefixSale}
    onChange={(e) => setForm((f) => ({ ...f, invoicePrefixSale: e.target.value.toUpperCase() }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm uppercase focus:border-teal-600 focus:outline-none"
  />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Purchase Invoice Prefix</label>
            <input
    type="text"
    maxLength={10}
    value={form.invoicePrefixPurchase}
    onChange={(e) => setForm((f) => ({ ...f, invoicePrefixPurchase: e.target.value.toUpperCase() }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm uppercase focus:border-teal-600 focus:outline-none"
  />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Default Low Stock Level</label>
            <input
    type="number"
    min="0"
    step="1"
    value={form.defaultLowStockThreshold}
    onChange={(e) => setForm((f) => ({ ...f, defaultLowStockThreshold: Number(e.target.value) }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none"
  />
          </div>
          <div className="flex items-center pt-6">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
              <input
    type="checkbox"
    checked={form.allowStaffRegistration}
    onChange={(e) => setForm((f) => ({ ...f, allowStaffRegistration: e.target.checked }))}
    className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
  />
              Allow public staff self-registration
            </label>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            Database backend:{" "}
            <span className="font-medium text-slate-700">
              {settings.dbMode === "mongodb" ? "MongoDB (Mongoose)" : "Persistent local store (set MONGODB_URI for Atlas)"}
            </span>
          </p>
          <button
    type="submit"
    disabled={saving}
    className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-5 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
  >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Settings
          </button>
        </div>
      </form>
    </div>;
}
export {
  SettingsPage
};
