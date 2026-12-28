import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Boxes,
  ClipboardCheck,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart
} from "lucide-react";
import { ProductImage } from "../components/ProductImage";
import { useAuth } from "../context/AuthContext";
const HERO_IMAGE = "/src/assets/images/hero_inventory_hub_1798450173434.jpg";
const WAREHOUSE_IMAGE = "/src/assets/images/auth_warehouse_showcase_1798449508290.jpg";
const FEATURED_PRODUCTS = [
  {
    name: "AeroBook Pro 14 Laptop",
    category: "Laptops & Computers",
    sku: "SM-LAP-101",
    price: "\u09F392,000",
    image: "/src/assets/images/product_laptop_pro_1798449504948.jpg"
  },
  {
    name: 'ViewCraft 27" Studio Monitor',
    category: "Laptops & Computers",
    sku: "SM-LAP-119",
    price: "\u09F342,900",
    image: "/src/assets/images/product_studio_monitor_1798450173647.jpg"
  },
  {
    name: "StudioANC Over-Ear Headphones",
    category: "Audio & Headphones",
    sku: "SM-AUD-204",
    price: "\u09F312,800",
    image: "/src/assets/images/product_wireless_headphones_1798449507498.jpg"
  },
  {
    name: "KeyCraft 65% Mechanical Keyboard",
    category: "Peripherals",
    sku: "SM-PER-412",
    price: "\u09F36,900",
    image: "/src/assets/images/product_mechanical_keyboard_1798449507291.jpg"
  },
  {
    name: "ArcLite Architectural Desk Lamp",
    category: "Office Furniture",
    sku: "SM-FRN-522",
    price: "\u09F37,800",
    image: "/src/assets/images/product_desk_lamp_1798450171744.jpg"
  },
  {
    name: "AeroDock USB-C Hub 9-in-1",
    category: "Peripherals",
    sku: "SM-PER-419",
    price: "\u09F33,650",
    image: "/src/assets/images/product_usb_hub_1798450172052.jpg"
  }
];
const MODULES = [
  {
    title: "Product, Category & Supplier Control",
    description: "Maintain SKUs, barcodes, pricing, minimum thresholds, and studio photos with fast search, filters, and pagination.",
    icon: Boxes
  },
  {
    title: "Automated Purchase Orders",
    description: "Record multi-item supplier purchases with invoice numbers and dates. Stock quantities increase automatically on save.",
    icon: ShoppingBag
  },
  {
    title: "Sales Invoicing & PDF Export",
    description: "Create customer invoices with real-time stock checks to prevent overselling and generate printable PDF invoices.",
    icon: ShoppingCart
  },
  {
    title: "Stock Audit & Alerts",
    description: "Track Stock In, Stock Out, and signed Adjustments with negative-stock protection, timestamps, and user attribution.",
    icon: ClipboardCheck
  },
  {
    title: "Reports & Financial Analytics",
    description: "Switch between daily, weekly, monthly sales, purchase, low-stock, and profit reports with PDF and CSV downloads.",
    icon: BarChart3
  },
  {
    title: "Role-Based Security",
    description: "Separate Admin and Staff permissions backed by bcrypt password hashing, JWT authentication, and protected routes.",
    icon: ShieldCheck
  }
];
const WORKFLOW_STEPS = [
  {
    step: "01. Receive & Purchase",
    detail: "Log supplier purchase orders and incoming shipments to increment stock counts with full invoice tracking."
  },
  {
    step: "02. Monitor Live Stock",
    detail: "Inspect SKU levels across every category, catch low-stock and out-of-stock alerts early, and record adjustments."
  },
  {
    step: "03. Sell & Report",
    detail: "Issue customer sales invoices with automatic stock deduction, review profit margins, and export PDF or CSV summaries."
  }
];
function LandingPage() {
  const { user, status } = useAuth();
  const isFirstRun = Boolean(status?.needsAdminSetup);
  return <div className="home-typography bg-slate-50">
      {
    /* Hero Split */
  }
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-stretch lg:gap-12 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-center">
            <p className="font-home-display text-sm font-semibold tracking-wide text-teal-700 uppercase">StockMasterBD Inventory Suite</p>
            <h1 className="font-hero-serif mt-3 max-w-xl text-4xl font-bold leading-[1.12] tracking-[-0.02em] text-slate-900 sm:text-5xl">
              Accurate stock control from supplier order to final invoice
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600">
              Manage your entire product catalog, track every incoming shipment and sale in real time, monitor low-stock alerts, and export clean PDF and CSV reports from one workspace.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {user ? <Link
    to="/dashboard"
    className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
  >
                  Go to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link> : <>
                  <Link
    to={isFirstRun ? "/login" : "/register"}
    className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
  >
                    {isFirstRun ? "Create Admin Account" : "Sign Up"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
    to="/login"
    className="inline-flex items-center rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
  >
                    Log In
                  </Link>
                </>}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            <img
    src={HERO_IMAGE}
    alt="StockMasterBD fulfillment counter with barcode scanner and shelving"
    referrerPolicy="no-referrer"
    className="aspect-[16/10] h-full w-full object-cover lg:aspect-auto"
  />
          </div>
        </div>
      </section>

      {
    /* Full-width 4-Column Highlights Strip */
  }
      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-slate-200 px-4 sm:px-6 lg:grid-cols-4 lg:divide-x lg:px-8">
          <div className="py-7 pr-6">
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">7</p>
            <p className="mt-1 text-sm text-slate-600">Core database models</p>
          </div>
          <div className="py-7 pl-6 lg:px-6">
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">7</p>
            <p className="mt-1 text-sm text-slate-600">Exportable report types</p>
          </div>
          <div className="border-t border-slate-200 py-7 pr-6 lg:border-t-0 lg:px-6">
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">2</p>
            <p className="mt-1 text-sm text-slate-600">Access roles (Admin & Staff)</p>
          </div>
          <div className="border-t border-slate-200 py-7 pl-6 lg:border-t-0">
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">PDF · CSV</p>
            <p className="mt-1 text-sm text-slate-600">Instant invoice & ledger export</p>
          </div>
        </div>
      </section>

      {
    /* Featured Catalog Pictures */
  }
      <section id="catalog" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Catalog Showcase
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-600">
                Clean studio product imagery organized by SKU, category, and supplier across your inventory.
              </p>
            </div>
            <Link
    to={user ? "/products" : "/login"}
    className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:underline whitespace-nowrap"
  >
              {user ? "Open full catalog" : "Sign in to manage catalog"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED_PRODUCTS.map((item) => <div
    key={item.sku}
    className="overflow-hidden rounded-lg border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-0.5"
  >
                <ProductImage
    src={item.image}
    alt={item.name}
    className="aspect-[4/3] w-full rounded-none border-0 border-b border-slate-200"
    iconSize="h-8 w-8"
  />
                <div className="p-4">
                  <p className="text-xs text-slate-500">
                    {item.category} · <span className="font-mono">{item.sku}</span>
                  </p>
                  <div className="mt-1.5 flex items-baseline justify-between gap-3">
                    <h3 className="truncate text-base font-semibold text-slate-900">
                      {item.name}
                    </h3>
                    <span className="shrink-0 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {item.price}
                    </span>
                  </div>
                </div>
              </div>)}
          </div>
        </div>
      </section>

      {
    /* Core Modules */
  }
      <section id="modules" className="border-y border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Everything required to run daily operations
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Built with a modular Express backend and responsive React frontend so every department stays in sync.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((mod) => {
    const Icon = mod.icon;
    return <div key={mod.title} className="space-y-2.5">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-teal-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{mod.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-600">{mod.description}</p>
                </div>;
  })}
          </div>
        </div>
      </section>

      {
    /* Workflow + CTA Split */
  }
      <section id="workflow" className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:items-stretch lg:gap-12 lg:px-8">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            <img
    src={WAREHOUSE_IMAGE}
    alt="Clean organized warehouse shelving"
    referrerPolicy="no-referrer"
    className="aspect-[4/3] h-full w-full object-cover lg:aspect-auto"
  />
          </div>

          <div className="flex flex-col justify-center">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Clear three-step inventory workflow
            </h2>
            <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
              {WORKFLOW_STEPS.map((item) => <div key={item.step} className="py-4">
                  <h3 className="text-sm font-semibold text-slate-900">{item.step}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.detail}</p>
                </div>)}
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
    to="/login"
    className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 whitespace-nowrap"
  >
                Log In to Workspace
              </Link>
              {!user && !isFirstRun && <Link
    to="/register"
    className="inline-flex items-center rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
  >
                  Create Staff Account
                </Link>}
            </div>
          </div>
        </div>
      </section>
    </div>;
}
export {
  LandingPage
};
