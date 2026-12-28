import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeftRight,
  BarChart3,
  Boxes,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Truck,
  UserCircle,
  Users,
  X
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../context/SettingsContext";
import { useToast } from "../context/ToastContext";
const NAV_GROUPS = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", to: "/", icon: LayoutDashboard }]
  },
  {
    title: "Inventory",
    items: [
      { label: "Products", to: "/products", icon: Package },
      { label: "Categories", to: "/categories", icon: FolderKanban },
      { label: "Suppliers", to: "/suppliers", icon: Truck },
      { label: "Stock Tracking", to: "/stock", icon: ArrowLeftRight }
    ]
  },
  {
    title: "Transactions",
    items: [
      { label: "Purchases", to: "/purchases", icon: ShoppingBag },
      { label: "Sales", to: "/sales", icon: ShoppingCart },
      { label: "Reports", to: "/reports", icon: BarChart3 }
    ]
  },
  {
    title: "Administration",
    items: [
      { label: "Users", to: "/users", icon: Users, adminOnly: true },
      { label: "Profile", to: "/profile", icon: UserCircle },
      { label: "Settings", to: "/settings", icon: Settings, adminOnly: true }
    ]
  }
];
function getBreadcrumb(pathname) {
  if (pathname === "/") return ["Dashboard"];
  const parts = pathname.split("/").filter(Boolean);
  const labels = {
    products: "Products",
    new: "Add Product",
    edit: "Edit Product",
    categories: "Categories",
    suppliers: "Suppliers",
    purchases: "Purchases",
    sales: "Sales",
    stock: "Stock Tracking",
    reports: "Reports",
    users: "Users",
    profile: "Profile",
    settings: "Settings"
  };
  return parts.filter((p) => !/^[a-f0-9]{16,}$/i.test(p)).map((p) => labels[p] || p.charAt(0).toUpperCase() + p.slice(1));
}
function AppLayout({ children } = {}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const breadcrumbs = getBreadcrumb(location.pathname);
  const handleLogout = async () => {
    await logout();
    showToast("You have been signed out.", "info");
    navigate("/login");
  };
  const renderSidebarContent = () => <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
        <Link
    to="/"
    onClick={() => setSidebarOpen(false)}
    className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
  >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
            <Boxes className="h-4.5 w-4.5" />
          </span>
          <span className="font-display text-base font-bold tracking-tight text-slate-900">
            {settings.companyName || "StockMasterBD"}
          </span>
        </Link>
        <button
    type="button"
    onClick={() => setSidebarOpen(false)}
    className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
    aria-label="Close navigation"
  >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <div className="space-y-6">
          {NAV_GROUPS.map((group) => {
    const visibleItems = group.items.filter(
      (item) => !item.adminOnly || user?.role === "admin"
    );
    if (visibleItems.length === 0) return null;
    return <div key={group.title}>
                <p className="mb-1.5 px-3 text-xs font-medium text-slate-400">{group.title}</p>
                <ul className="space-y-0.5">
                  {visibleItems.map((item) => {
      const Icon = item.icon;
      return <li key={item.to}>
                        <NavLink
        to={item.to}
        end={item.to === "/"}
        onClick={() => setSidebarOpen(false)}
        className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${isActive ? "bg-teal-50 text-teal-800" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
      >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{item.label}</span>
                        </NavLink>
                      </li>;
    })}
                </ul>
              </div>;
  })}
        </div>
      </nav>

      <div className="border-t border-slate-200 p-4">
        <div className="flex items-center justify-between gap-2">
          <Link
    to="/profile"
    onClick={() => setSidebarOpen(false)}
    className="min-w-0 flex-1 rounded-md py-1 hover:opacity-80"
  >
            <p className="truncate text-sm font-medium text-slate-900">{user?.name}</p>
            <p className="truncate text-xs text-slate-500">
              {user?.role === "admin" ? "Administrator" : "Staff"}
            </p>
          </Link>
          <button
    type="button"
    onClick={() => void handleLogout()}
    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
    title="Sign out"
    aria-label="Sign out"
  >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>;
  return <div className="flex min-h-screen bg-slate-50">
      {
    /* Desktop Sidebar */
  }
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 lg:fixed lg:inset-y-0 lg:block">
        {renderSidebarContent()}
      </aside>

      {
    /* Mobile Drawer */
  }
      {sidebarOpen && <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
    className="fixed inset-0 bg-slate-900/40"
    onClick={() => setSidebarOpen(false)}
  />
          <aside className="relative z-10 w-64 max-w-[80vw] border-r border-slate-200 bg-white shadow-xl">
            {renderSidebarContent()}
          </aside>
        </div>}

      {
    /* Main Column */
  }
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
    type="button"
    onClick={() => setSidebarOpen(true)}
    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 lg:hidden"
    aria-label="Open navigation"
  >
              <Menu className="h-5 w-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-slate-400 sm:inline">Workspace</span>
              {breadcrumbs.map((crumb, idx) => <span key={`${crumb}-${idx}`} className="flex min-w-0 items-center gap-2">
                  <span className="hidden text-slate-300 sm:inline">/</span>
                  <span
    className={`truncate ${idx === breadcrumbs.length - 1 ? "font-semibold text-slate-900" : "text-slate-500"}`}
  >
                    {crumb}
                  </span>
                </span>)}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
    to="/sales"
    className="inline-flex items-center gap-1.5 rounded-md bg-teal-700 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
  >
              <Plus className="h-4 w-4" />
              New Sale
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children || <Outlet />}
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 text-xs text-slate-500 sm:flex-row">
            <p>
              © {(/* @__PURE__ */ new Date()).getFullYear()} {settings.companyName || "StockMasterBD"} · Inventory Management System
            </p>
            <div className="flex items-center gap-4">
              <Link to="/home" className="hover:text-slate-900">
                Public Home
              </Link>
              <Link to="/reports" className="hover:text-slate-900">
                Reports
              </Link>
              <Link to="/stock" className="hover:text-slate-900">
                Stock Ledger
              </Link>
              <span className="text-slate-400">Currency: {settings.currencyCode}</span>
            </div>
          </div>
        </footer>
      </div>
    </div>;
}
export {
  AppLayout
};
