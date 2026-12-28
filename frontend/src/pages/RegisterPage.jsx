import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { PublicLayout } from "../layouts/PublicLayout";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { extractErrorMessage } from "../services/api";
const SHOWCASE_IMAGE = "/src/assets/images/hero_inventory_hub_1798450173434.jpg";
function RegisterPage() {
  const { user, loading, status, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  if (loading) {
    return <PublicLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-teal-700" />
        </div>
      </PublicLayout>;
  }
  if (user) return <Navigate to="/dashboard" replace />;
  if (status?.needsAdminSetup) return <Navigate to="/login" replace />;
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      await register({ name, email, password, phone });
      showToast("Staff account created successfully.", "success");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };
  return <PublicLayout>
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:items-stretch lg:px-8 lg:py-16">
        <div className="flex flex-col justify-center rounded-xl border border-slate-200 bg-white p-8 sm:p-10">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Sign up for a staff account
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            New self-registered accounts receive Staff access to manage sales, incoming stock, and suppliers.
          </p>

          {error && <div className="mt-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>}

          {!status?.allowStaffRegistration ? <div className="mt-6 rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              Public registration is currently disabled by your administrator. Please contact your admin for an account.
            </div> : <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700">
                  Full Name
                </label>
                <input
    id="reg-name"
    type="text"
    required
    value={name}
    onChange={(e) => setName(e.target.value)}
    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 focus:outline-none"
  />
              </div>
              <div>
                <label htmlFor="reg-phone" className="block text-sm font-medium text-slate-700">
                  Phone Number
                </label>
                <input
    id="reg-phone"
    type="tel"
    value={phone}
    onChange={(e) => setPhone(e.target.value)}
    placeholder="+880 1700-000000"
    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 focus:outline-none"
  />
              </div>
              <div>
                <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700">
                  Email Address
                </label>
                <input
    id="reg-email"
    type="email"
    required
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 focus:outline-none"
  />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700">
                    Password
                  </label>
                  <input
    id="reg-password"
    type="password"
    required
    minLength={6}
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 focus:outline-none"
  />
                </div>
                <div>
                  <label htmlFor="reg-confirm" className="block text-sm font-medium text-slate-700">
                    Confirm Password
                  </label>
                  <input
    id="reg-confirm"
    type="password"
    required
    minLength={6}
    value={confirmPassword}
    onChange={(e) => setConfirmPassword(e.target.value)}
    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 focus:outline-none"
  />
                </div>
              </div>

              <button
    type="submit"
    disabled={submitting}
    className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-60"
  >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Sign Up
              </button>
            </form>}

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-teal-700 hover:underline">
              Log in
            </Link>
          </p>
        </div>

        <div className="relative hidden overflow-hidden rounded-xl border border-slate-200 bg-slate-100 lg:block">
          <img
    src={SHOWCASE_IMAGE}
    alt="StockMasterBD fulfillment desk"
    referrerPolicy="no-referrer"
    className="h-full w-full object-cover"
  />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-white">
            <h2 className="text-xl font-semibold leading-snug">
              Built for coordinated sales & warehouse teams
            </h2>
            <p className="mt-2 text-sm text-slate-200">
              Staff can record incoming shipments, issue customer invoices, and check product availability securely.
            </p>
          </div>
        </div>
      </div>
    </PublicLayout>;
}
export {
  RegisterPage
};
