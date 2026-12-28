import { useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { ConfirmModal } from "../components/ConfirmModal";
import { TableSkeleton } from "../components/LoadingSkeleton";
import { Modal } from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useAsyncData } from "../hooks/useAsyncData";
import { api, extractErrorMessage } from "../services/api";
import { formatDate } from "../utils/format";
function UsersPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const { data: users, loading, reload } = useAsyncData(async () => {
    const res = await api.get("/users");
    return res.data.data;
  }, []);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "staff"
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/users", form);
      showToast("User account created.", "success");
      setCreateOpen(false);
      setForm({ name: "", email: "", phone: "", password: "", role: "staff" });
      void reload();
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };
  const toggleRole = async (u) => {
    const targetId = u._id || u.id;
    try {
      await api.put(`/users/${targetId}`, { role: u.role === "admin" ? "staff" : "admin" });
      showToast("User role updated.", "success");
      void reload();
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
    }
  };
  const toggleActive = async (u) => {
    const targetId = u._id || u.id;
    try {
      await api.patch(`/users/${targetId}/status`, { isActive: !u.isActive });
      showToast(u.isActive ? "User deactivated." : "User activated.", "success");
      void reload();
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
    }
  };
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/users/${deleteTarget._id || deleteTarget.id}`);
      showToast("User deleted.", "success");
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
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">User Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage administrator and staff accounts, access roles, and account status.
          </p>
        </div>
        <button
    type="button"
    onClick={() => setCreateOpen(true)}
    className="inline-flex items-center justify-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 whitespace-nowrap"
  >
          <Plus className="h-4 w-4" />
          Add User
        </button>
      </div>

      {loading ? <TableSkeleton rows={4} cols={5} /> : <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(users || []).map((u) => {
    const uid = u._id || u.id;
    const isSelf = uid === currentUser?.id;
    return <tr key={uid} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">
                          {u.name} {isSelf && <span className="text-xs text-slate-400">(You)</span>}
                        </p>
                        <p className="text-xs text-slate-500">
                          {u.email}
                          {u.phone ? ` \xB7 ${u.phone}` : ""}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium">
                        <span className={u.role === "admin" ? "text-teal-800" : "text-slate-600"}>
                          {u.role === "admin" ? "Administrator" : "Staff"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium">
                        <span className={u.isActive ? "text-emerald-700" : "text-red-700"}>
                          {u.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 tabular-nums">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
      type="button"
      disabled={isSelf}
      onClick={() => void toggleRole(u)}
      className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-40"
    >
                            Make {u.role === "admin" ? "Staff" : "Admin"}
                          </button>
                          <button
      type="button"
      disabled={isSelf}
      onClick={() => void toggleActive(u)}
      className="rounded-md px-2.5 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50 disabled:opacity-40"
    >
                            {u.isActive ? "Deactivate" : "Activate"}
                          </button>
                          <button
      type="button"
      disabled={isSelf}
      onClick={() => setDeleteTarget(u)}
      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
      aria-label={`Delete ${u.name}`}
    >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>;
  })}
              </tbody>
            </table>
          </div>
        </div>}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create User Account">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Full Name</label>
            <input
    type="text"
    required
    value={form.name}
    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Email</label>
            <input
    type="email"
    required
    value={form.email}
    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Phone</label>
              <input
    type="tel"
    value={form.phone}
    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Role</label>
              <select
    value={form.role}
    onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  >
                <option value="staff">Staff</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Temporary Password</label>
            <input
    type="password"
    required
    minLength={6}
    value={form.password}
    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
    placeholder="Minimum 6 characters"
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
          </div>
          <div className="flex justify-end gap-3 pt-2">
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
    className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
  >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Account
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
    open={Boolean(deleteTarget)}
    title="Delete user"
    description={`Are you sure you want to remove "${deleteTarget?.name}" (${deleteTarget?.email})?`}
    confirmLabel="Delete User"
    destructive
    loading={deleting}
    onConfirm={() => void handleDelete()}
    onCancel={() => setDeleteTarget(null)}
  />
    </div>;
}
export {
  UsersPage
};
