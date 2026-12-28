import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Boxes, Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
const NAV_LINKS = [
  { label: "Home", to: "/home" },
  { label: "Modules", to: "/home#modules" },
  { label: "Catalog", to: "/home#catalog" },
  { label: "Workflow", to: "/home#workflow" }
];
function PublicLayout({ children }) {
  const { user, status } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const brandName = status?.companyName || "StockMasterBD";
  const handleNavClick = (to) => {
    setMobileOpen(false);
    if (to.includes("#")) {
      const id = to.split("#")[1];
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    }
  };
  const isHomePage = location.pathname === "/" || location.pathname === "/home";
  return <div className={`flex min-h-screen flex-col bg-slate-50 text-slate-900 ${isHomePage ? "home-typography" : ""}`}>
      {
    /* Public Header — Single row, 3 clean zones */
  }
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {
    /* Zone 1: Brand wordmark */
  }
          <Link
    to="/home"
    className="flex shrink-0 items-center gap-2.5 whitespace-nowrap"
  >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
              <Boxes className="h-4.5 w-4.5" />
            </span>
            <span className={`${isHomePage ? "font-home-display" : "font-display"} text-lg font-bold tracking-tight text-slate-900`}>
              {brandName}
            </span>
          </Link>

          {
    /* Zone 2: 4 concise single-line nav links */
  }
          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            {NAV_LINKS.map((link) => <Link
    key={link.label}
    to={link.to}
    onClick={() => handleNavClick(link.to)}
    className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline underline-offset-4"
  >
                {link.label}
              </Link>)}
          </nav>

          {
    /* Zone 3: Auth Actions */
  }
          <div className="hidden shrink-0 items-center gap-3 md:flex">
            {user ? <Link
    to="/dashboard"
    className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
  >
                Open Dashboard
              </Link> : <>
                <Link
    to="/login"
    className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${location.pathname === "/login" ? "text-teal-800 bg-teal-50" : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"}`}
  >
                  Log In
                </Link>
                <Link
    to={status?.needsAdminSetup ? "/login" : "/register"}
    className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
  >
                  Sign Up
                </Link>
              </>}
          </div>

          {
    /* Mobile Menu Toggle */
  }
          <button
    type="button"
    onClick={() => setMobileOpen((prev) => !prev)}
    className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 md:hidden"
    aria-label="Toggle navigation menu"
  >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {
    /* Mobile Drawer */
  }
        {mobileOpen && <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => <Link
    key={link.label}
    to={link.to}
    onClick={() => handleNavClick(link.to)}
    className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
  >
                  {link.label}
                </Link>)}
            </nav>
            <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
              {user ? <Link
    to="/dashboard"
    onClick={() => setMobileOpen(false)}
    className="rounded-md bg-teal-700 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-teal-800"
  >
                  Open Dashboard
                </Link> : <>
                  <Link
    to="/login"
    onClick={() => setMobileOpen(false)}
    className="rounded-md border border-slate-300 bg-white px-4 py-2.5 text-center text-sm font-medium text-slate-700 hover:bg-slate-50"
  >
                    Log In
                  </Link>
                  <Link
    to={status?.needsAdminSetup ? "/login" : "/register"}
    onClick={() => setMobileOpen(false)}
    className="rounded-md bg-teal-700 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-teal-800"
  >
                    Sign Up
                  </Link>
                </>}
            </div>
          </div>}
      </header>

      {
    /* Main Content */
  }
      <main className="flex-1">{children}</main>

      {
    /* Public Footer */
  }
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Link to="/home" className="inline-flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
                  <Boxes className="h-4 w-4" />
                </span>
                <span className={`${isHomePage ? "font-home-display" : "font-display"} text-base font-bold text-slate-900`}>
                  {brandName}
                </span>
              </Link>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-500">
                Complete inventory, supplier, purchase, sales, and stock movement management built for modern teams in Bangladesh and beyond.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Platform</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>
                  <Link to="/home#modules" onClick={() => handleNavClick("/home#modules")} className="hover:text-teal-700">
                    Core Modules
                  </Link>
                </li>
                <li>
                  <Link to="/home#catalog" onClick={() => handleNavClick("/home#catalog")} className="hover:text-teal-700">
                    Featured Catalog
                  </Link>
                </li>
                <li>
                  <Link to="/home#workflow" onClick={() => handleNavClick("/home#workflow")} className="hover:text-teal-700">
                    How It Works
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Account</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>
                  <Link to="/login" className="hover:text-teal-700">
                    Log In
                  </Link>
                </li>
                <li>
                  <Link to={status?.needsAdminSetup ? "/login" : "/register"} className="hover:text-teal-700">
                    Sign Up
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="hover:text-teal-700">
                    Dashboard
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Office</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-500">
                <li>Banani, Dhaka 1213, Bangladesh</li>
                <li>support@stockmasterbd.local</li>
                <li className="font-mono text-xs">+880 1700-000000</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
            <p>© {(/* @__PURE__ */ new Date()).getFullYear()} {brandName}. All rights reserved.</p>
            <p>Inventory Management System · Currency: {status?.currencyCode || "BDT"}</p>
          </div>
        </div>
      </footer>
    </div>;
}
export {
  PublicLayout
};
