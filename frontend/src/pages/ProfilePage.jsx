import { useState } from "react";
import { Loader2 } from "lucide-react";
import { ImageUploader } from "../components/ImageUploader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api, extractErrorMessage } from "../services/api";
function ProfilePage() {
  const { user, updateLocalUser } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put("/auth/profile", {
        name,
        phone,
        avatar
      });
      updateLocalUser(res.data.user);
      showToast("Profile updated.", "success");
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
    } finally {
      setSavingProfile(false);
    }
  };
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast("New passwords do not match.", "error");
      return;
    }
    setSavingPwd(true);
    try {
      await api.put("/auth/change-password", { currentPassword, newPassword });
      showToast("Password updated successfully.", "success");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      showToast(extractErrorMessage(err), "error");
    } finally {
      setSavingPwd(false);
    }
  };
  return <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Profile</h1>
        <p className="mt-1 text-sm text-slate-500">
          Update your personal details and password. Role:{" "}
          <span className="font-medium text-slate-700">
            {user?.role === "admin" ? "Administrator" : "Staff"}
          </span>
        </p>
      </div>

      <form
    onSubmit={handleProfileSubmit}
    className="space-y-5 rounded-lg border border-slate-200 bg-white p-6"
  >
        <h2 className="text-base font-semibold text-slate-900">Personal Details</h2>
        <ImageUploader label="Avatar Photo" value={avatar} onChange={setAvatar} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Full Name</label>
            <input
    type="text"
    required
    value={name}
    onChange={(e) => setName(e.target.value)}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Email (read-only)</label>
            <input
    type="email"
    readOnly
    value={user?.email || ""}
    className="mt-1.5 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
  />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Phone Number</label>
            <input
    type="tel"
    value={phone}
    onChange={(e) => setPhone(e.target.value)}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
          </div>
        </div>
        <div className="flex justify-end">
          <button
    type="submit"
    disabled={savingProfile}
    className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
  >
            {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Profile
          </button>
        </div>
      </form>

      <form
    onSubmit={handlePasswordSubmit}
    className="space-y-4 rounded-lg border border-slate-200 bg-white p-6"
  >
        <h2 className="text-base font-semibold text-slate-900">Change Password</h2>
        <div>
          <label className="block text-sm font-medium text-slate-700">Current Password</label>
          <input
    type="password"
    required
    value={currentPassword}
    onChange={(e) => setCurrentPassword(e.target.value)}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">New Password</label>
            <input
    type="password"
    required
    minLength={6}
    value={newPassword}
    onChange={(e) => setNewPassword(e.target.value)}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Confirm New Password</label>
            <input
    type="password"
    required
    minLength={6}
    value={confirmPassword}
    onChange={(e) => setConfirmPassword(e.target.value)}
    className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
  />
          </div>
        </div>
        <div className="flex justify-end">
          <button
    type="submit"
    disabled={savingPwd}
    className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
  >
            {savingPwd && <Loader2 className="h-4 w-4 animate-spin" />}
            Update Password
          </button>
        </div>
      </form>
    </div>;
}
export {
  ProfilePage
};
