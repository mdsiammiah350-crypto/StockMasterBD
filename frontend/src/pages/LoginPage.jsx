import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Loader2, ShieldCheck } from "lucide-react";
import { PublicLayout } from "../layouts/PublicLayout";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { extractErrorMessage } from "../services/api";
const SHOWCASE_IMAGE = "/src/assets/images/auth_warehouse_showcase_1798449508290.jpg";
function LoginPage() {
  const { user, loading, status, login, setupAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/dashboard";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  if (loading) {
    return <PublicLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-teal-700" />
        </div>
      </PublicLayout>;
  }
  if (user) {
    return <Navigate to={from} replace />;
  }
  const isFirstRun = Boolean(status?.needsAdminSetup);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isFirstRun) {
        await setupAdmin({ name, email, password, phone });
        showToast("Administrator account created. Welcome to StockMasterBD.", "success");
      } else {
        await login(email, password);
        showToast("Signed in successfully.", "success");
      }
      navigate(from, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };
  return <PublicLayout>
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:items-stretch lg:px-8 lg:py-16">
        {
    /* Form Card */
  }
        <div className="flex flex-col justify-center rounded-xl border border-slate-200 bg-white p-8 sm:p-10">
          {isFirstRun ? <>
              <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-teal-700">
                <ShieldCheck className="h-4 w-4" />
                First-time setup
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Create your administrator account
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Set up the primary admin login for StockMasterBD. This setup screen locks permanently once your account is created.
              </p>
            </> : <>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Log in to StockMasterBD
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Access your dashboard, inventory catalog, purchases, sales invoices, and reports.
              </p>
            </>}

          {error && <div className="mt-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isFirstRun && <>
                <div>
                  <label htmlFor="admin-name" className="block text-sm font-medium text-slate-700">
                    Full Name
                  </label>
                  <input
    id="admin-name"
    type="text"
    required
    value={name}
    onChange={(e) => setName(e.target.value)}
    placeholder="e.g., Siam Miah"
    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 focus:outline-none"
  />
                </div>
                <div>
                  <label htmlFor="admin-phone" className="block text-sm font-medium text-slate-700">
                    Phone Number (optional)
                  </label>
                  <input
    id="admin-phone"
    type="tel"
    value={phone}
    onChange={(e) => setPhone(e.target.value)}
    placeholder="+880 1700-000000"
    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 focus:outline-none"
  />
                </div>
              </>}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <input
    id="email"
    type="email"
    required
    autoComplete="email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    placeholder="you@company.com"
    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 focus:outline-none"
  />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
    id="password"
    type="password"
    required
    minLength={isFirstRun ? 6 : 1}
    autoComplete={isFirstRun ? "new-password" : "current-password"}
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    placeholder={isFirstRun ? "Minimum 6 characters" : "Enter your password"}
    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 focus:outline-none"
  />
            </div>

            <button
    type="submit"
    disabled={submitting}
    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-md bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-60"
  >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isFirstRun ? "Create Admin Account" : "Log In"}
            </button>
          </form>

          {!isFirstRun && status?.allowStaffRegistration && <p className="mt-6 text-center text-sm text-slate-600">
              Don&apos;t have an account?{" "}
              <Link to="/register" className="font-medium text-teal-700 hover:underline">
                Sign up
              </Link>
            </p>}
        </div>

        {
    /* Visual Showcase */
  }
        <div className="relative hidden overflow-hidden rounded-xl border border-slate-200 bg-slate-100 lg:block">
          <img
    src={SHOWCASE_IMAGE}
    alt="Organized modern inventory warehouse"
    referrerPolicy="no-referrer"
    className="h-full w-full object-cover"
  />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-white">
            <h2 className="text-xl font-semibold leading-snug">
              Real-time stock tracking for growing teams
            </h2>
            <p className="mt-2 text-sm text-slate-200">
              Monitor SKU quantities, supplier shipments, and customer sales invoices from one place.
            </p>
          </div>
        </div>
      </div>
    </PublicLayout>;
}
export {
  LoginPage
};
