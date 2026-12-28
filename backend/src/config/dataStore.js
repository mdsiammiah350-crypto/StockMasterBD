import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "..", "..", "data");
const DATA_FILE = path.join(DATA_DIR, "stockmasterbd.json");
function newId() {
  return crypto.randomBytes(12).toString("hex");
}
function isoMonthsAgo(monthsAgo, dayOffset = 0) {
  const d = /* @__PURE__ */ new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  d.setDate(Math.max(1, Math.min(27, d.getDate() + dayOffset)));
  return d.toISOString();
}
function createInitialSeedData() {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const catLaptops = {
    _id: newId(),
    name: "Laptops & Computers",
    description: "Business ultrabooks, workstations, and portable computing hardware.",
    image: "/src/assets/images/product_laptop_pro_1798449504948.jpg",
    createdAt: isoMonthsAgo(5),
    updatedAt: now
  };
  const catAudio = {
    _id: newId(),
    name: "Audio & Headphones",
    description: "Studio headphones, wireless earbuds, and conference audio gear.",
    image: "/src/assets/images/product_wireless_headphones_1798449507498.jpg",
    createdAt: isoMonthsAgo(5),
    updatedAt: now
  };
  const catWearables = {
    _id: newId(),
    name: "Smart Wearables",
    description: "Connected smartwatches, fitness trackers, and wearable accessories.",
    image: "/src/assets/images/product_smartwatch_1798449507811.jpg",
    createdAt: isoMonthsAgo(4),
    updatedAt: now
  };
  const catPeripherals = {
    _id: newId(),
    name: "Peripherals",
    description: "Mechanical keyboards, mice, hubs, and desktop input devices.",
    image: "/src/assets/images/product_mechanical_keyboard_1798449507291.jpg",
    createdAt: isoMonthsAgo(4),
    updatedAt: now
  };
  const catFurniture = {
    _id: newId(),
    name: "Office Furniture",
    description: "Ergonomic seating, standing desks, and modern workspace fixtures.",
    image: "/src/assets/images/product_ergonomic_chair_1798449506300.jpg",
    createdAt: isoMonthsAgo(3),
    updatedAt: now
  };
  const supApex = {
    _id: newId(),
    name: "Rafiqul Islam",
    companyName: "Bengal Tech Distributors",
    phone: "+880 1711-245890",
    email: "orders@bengaltechdist.example",
    address: "House 18, Road 4, Dhanmondi, Dhaka 1205",
    image: "",
    createdAt: isoMonthsAgo(5),
    updatedAt: now
  };
  const supSound = {
    _id: newId(),
    name: "Nusrat Jahan",
    companyName: "Metro Acoustics BD",
    phone: "+880 1819-663201",
    email: "supply@metroacoustics.example",
    address: "Level 5, Multiplan Center, New Elephant Road, Dhaka",
    image: "",
    createdAt: isoMonthsAgo(4),
    updatedAt: now
  };
  const supPrime = {
    _id: newId(),
    name: "Tanvir Ahmed",
    companyName: "Chittagong Workspace Supply",
    phone: "+880 1912-884120",
    email: "sales@ctgworkspace.example",
    address: "Agrabad Commercial Area, Chattogram 4100",
    image: "",
    createdAt: isoMonthsAgo(4),
    updatedAt: now
  };
  const supGlobal = {
    _id: newId(),
    name: "Farhana Yasmin",
    companyName: "Delta Peripheral Imports",
    phone: "+880 1614-390512",
    email: "b2b@delpaperipherals.example",
    address: "Plot 22, Sector 7, Uttara, Dhaka 1230",
    image: "",
    createdAt: isoMonthsAgo(3),
    updatedAt: now
  };
  const products = [
    {
      _id: newId(),
      name: "AeroBook Pro 14 Laptop",
      sku: "SM-LAP-101",
      barcode: "8941100101014",
      category: catLaptops._id,
      supplier: supApex._id,
      image: "/src/assets/images/product_laptop_pro_1798449504948.jpg",
      purchasePrice: 78500,
      sellingPrice: 92e3,
      currentStock: 18,
      minStockLevel: 6,
      description: "14-inch aluminum business laptop with 16GB RAM and 512GB NVMe SSD.",
      unit: "pcs",
      createdAt: isoMonthsAgo(5),
      updatedAt: now
    },
    {
      _id: newId(),
      name: "StudioANC Over-Ear Headphones",
      sku: "SM-AUD-204",
      barcode: "8941100204021",
      category: catAudio._id,
      supplier: supSound._id,
      image: "/src/assets/images/product_wireless_headphones_1798449507498.jpg",
      purchasePrice: 9200,
      sellingPrice: 12800,
      currentStock: 32,
      minStockLevel: 10,
      description: "Active noise cancelling wireless headphones with 40-hour battery life.",
      unit: "pcs",
      createdAt: isoMonthsAgo(5),
      updatedAt: now
    },
    {
      _id: newId(),
      name: "Pulse Aluminum Smartwatch",
      sku: "SM-WRB-309",
      barcode: "8941100309038",
      category: catWearables._id,
      supplier: supApex._id,
      image: "/src/assets/images/product_smartwatch_1798449507811.jpg",
      purchasePrice: 11500,
      sellingPrice: 15900,
      currentStock: 5,
      minStockLevel: 8,
      description: "Water-resistant slate smartwatch with woven loop band and health tracking.",
      unit: "pcs",
      createdAt: isoMonthsAgo(4),
      updatedAt: now
    },
    {
      _id: newId(),
      name: "KeyCraft 65% Mechanical Keyboard",
      sku: "SM-PER-412",
      barcode: "8941100412045",
      category: catPeripherals._id,
      supplier: supGlobal._id,
      image: "/src/assets/images/product_mechanical_keyboard_1798449507291.jpg",
      purchasePrice: 4800,
      sellingPrice: 6900,
      currentStock: 24,
      minStockLevel: 8,
      description: "Compact hot-swappable aluminum mechanical keyboard with tactile switches.",
      unit: "pcs",
      createdAt: isoMonthsAgo(4),
      updatedAt: now
    },
    {
      _id: newId(),
      name: "ErgoMesh Executive Chair",
      sku: "SM-FRN-508",
      barcode: "8941100508052",
      category: catFurniture._id,
      supplier: supPrime._id,
      image: "/src/assets/images/product_ergonomic_chair_1798449506300.jpg",
      purchasePrice: 14500,
      sellingPrice: 19800,
      currentStock: 4,
      minStockLevel: 6,
      description: "Breathable lumbar-support mesh chair with brushed aluminum 5-star base.",
      unit: "pcs",
      createdAt: isoMonthsAgo(3),
      updatedAt: now
    },
    {
      _id: newId(),
      name: "AeroDock USB-C Hub 9-in-1",
      sku: "SM-PER-419",
      barcode: "8941100419069",
      category: catPeripherals._id,
      supplier: supGlobal._id,
      image: "/src/assets/images/product_usb_hub_1798450172052.jpg",
      purchasePrice: 2400,
      sellingPrice: 3650,
      currentStock: 0,
      minStockLevel: 10,
      description: "Dual HDMI, Gigabit Ethernet, SD reader, and 100W PD pass-through hub.",
      unit: "pcs",
      createdAt: isoMonthsAgo(3),
      updatedAt: now
    },
    {
      _id: newId(),
      name: "NoteBook Slim 15 Workstation",
      sku: "SM-LAP-108",
      barcode: "8941100108076",
      category: catLaptops._id,
      supplier: supApex._id,
      image: "/src/assets/images/product_laptop_pro_1798449504948.jpg",
      purchasePrice: 94e3,
      sellingPrice: 112500,
      currentStock: 11,
      minStockLevel: 4,
      description: "15.6-inch creator workstation with color-calibrated IPS display.",
      unit: "pcs",
      createdAt: isoMonthsAgo(2),
      updatedAt: now
    },
    {
      _id: newId(),
      name: "ClearCast Desk Conference Mic",
      sku: "SM-AUD-215",
      barcode: "8941100215083",
      category: catAudio._id,
      supplier: supSound._id,
      image: "/src/assets/images/product_conference_mic_1798450176106.jpg",
      purchasePrice: 3900,
      sellingPrice: 5600,
      currentStock: 3,
      minStockLevel: 6,
      description: "Omnidirectional USB condenser microphone for boardrooms and podcasts.",
      unit: "pcs",
      createdAt: isoMonthsAgo(2),
      updatedAt: now
    },
    {
      _id: newId(),
      name: 'ViewCraft 27" Studio Monitor',
      sku: "SM-LAP-119",
      barcode: "8941100119090",
      category: catLaptops._id,
      supplier: supApex._id,
      image: "/src/assets/images/product_studio_monitor_1798450173647.jpg",
      purchasePrice: 34500,
      sellingPrice: 42900,
      currentStock: 14,
      minStockLevel: 5,
      description: "Frameless 27-inch IPS 4K display in anodized silver aluminum chassis.",
      unit: "pcs",
      createdAt: isoMonthsAgo(1),
      updatedAt: now
    },
    {
      _id: newId(),
      name: "ArcLite Architectural Desk Lamp",
      sku: "SM-FRN-522",
      barcode: "8941100522104",
      category: catFurniture._id,
      supplier: supPrime._id,
      image: "/src/assets/images/product_desk_lamp_1798450171744.jpg",
      purchasePrice: 5200,
      sellingPrice: 7800,
      currentStock: 19,
      minStockLevel: 6,
      description: "Matte charcoal adjustable LED task lamp with rotary brightness dimmer.",
      unit: "pcs",
      createdAt: isoMonthsAgo(1),
      updatedAt: now
    }
  ];
  const [pLaptop, pHeadphones, pWatch, pKeyboard, pChair, pDock, pWorkstation, pMic] = products;
  const purchases = [
    {
      _id: newId(),
      invoiceNumber: "PUR-2026-1001",
      supplier: supApex._id,
      items: [
        {
          product: pLaptop._id,
          productName: pLaptop.name,
          sku: pLaptop.sku,
          quantity: 12,
          purchasePrice: 78500,
          subtotal: 942e3
        },
        {
          product: pWatch._id,
          productName: pWatch.name,
          sku: pWatch.sku,
          quantity: 10,
          purchasePrice: 11500,
          subtotal: 115e3
        }
      ],
      totalAmount: 1057e3,
      purchaseDate: isoMonthsAgo(4, -5),
      notes: "Quarterly hardware restock batch",
      createdBy: "",
      status: "completed",
      createdAt: isoMonthsAgo(4, -5),
      updatedAt: isoMonthsAgo(4, -5)
    },
    {
      _id: newId(),
      invoiceNumber: "PUR-2026-1002",
      supplier: supSound._id,
      items: [
        {
          product: pHeadphones._id,
          productName: pHeadphones.name,
          sku: pHeadphones.sku,
          quantity: 25,
          purchasePrice: 9200,
          subtotal: 23e4
        },
        {
          product: pMic._id,
          productName: pMic.name,
          sku: pMic.sku,
          quantity: 8,
          purchasePrice: 3900,
          subtotal: 31200
        }
      ],
      totalAmount: 261200,
      purchaseDate: isoMonthsAgo(3, 2),
      notes: "Audio catalog expansion",
      createdBy: "",
      status: "completed",
      createdAt: isoMonthsAgo(3, 2),
      updatedAt: isoMonthsAgo(3, 2)
    },
    {
      _id: newId(),
      invoiceNumber: "PUR-2026-1003",
      supplier: supPrime._id,
      items: [
        {
          product: pChair._id,
          productName: pChair.name,
          sku: pChair.sku,
          quantity: 10,
          purchasePrice: 14500,
          subtotal: 145e3
        }
      ],
      totalAmount: 145e3,
      purchaseDate: isoMonthsAgo(2, -3),
      notes: "Corporate office furniture order",
      createdBy: "",
      status: "completed",
      createdAt: isoMonthsAgo(2, -3),
      updatedAt: isoMonthsAgo(2, -3)
    },
    {
      _id: newId(),
      invoiceNumber: "PUR-2026-1004",
      supplier: supGlobal._id,
      items: [
        {
          product: pKeyboard._id,
          productName: pKeyboard.name,
          sku: pKeyboard.sku,
          quantity: 20,
          purchasePrice: 4800,
          subtotal: 96e3
        }
      ],
      totalAmount: 96e3,
      purchaseDate: isoMonthsAgo(0, -10),
      notes: "Replenished mechanical keyboard stock",
      createdBy: "",
      status: "completed",
      createdAt: isoMonthsAgo(0, -10),
      updatedAt: isoMonthsAgo(0, -10)
    }
  ];
  const makeSale = (inv, customerName, customerPhone, items, dateStr, notes = "") => {
    const saleItems = items.map(({ prod, qty }) => ({
      product: prod._id,
      productName: prod.name,
      sku: prod.sku,
      quantity: qty,
      purchasePrice: prod.purchasePrice,
      sellingPrice: prod.sellingPrice,
      subtotal: prod.sellingPrice * qty
    }));
    return {
      _id: newId(),
      invoiceNumber: inv,
      customerName,
      customerPhone,
      items: saleItems,
      totalAmount: saleItems.reduce((s, i) => s + i.subtotal, 0),
      totalCost: saleItems.reduce((s, i) => s + i.purchasePrice * i.quantity, 0),
      saleDate: dateStr,
      notes,
      createdBy: "",
      status: "completed",
      createdAt: dateStr,
      updatedAt: dateStr
    };
  };
  const sales = [
    makeSale(
      "SAL-2026-2001",
      "Northstar Systems Ltd",
      "+880 1713-552010",
      [
        { prod: pLaptop, qty: 3 },
        { prod: pKeyboard, qty: 4 }
      ],
      isoMonthsAgo(5, -2),
      "Annual team refresh"
    ),
    makeSale(
      "SAL-2026-2002",
      "Greenline Digital Studio",
      "+880 1814-210984",
      [
        { prod: pHeadphones, qty: 6 },
        { prod: pMic, qty: 3 }
      ],
      isoMonthsAgo(4, 1),
      "Podcast booth setup"
    ),
    makeSale(
      "SAL-2026-2003",
      "Kamrul Hasan",
      "+880 1911-334782",
      [
        { prod: pWorkstation, qty: 2 },
        { prod: pWatch, qty: 2 }
      ],
      isoMonthsAgo(3, -4),
      "Walk-in retail invoice"
    ),
    makeSale(
      "SAL-2026-2004",
      "Harbor Logistics BD",
      "+880 1755-609112",
      [
        { prod: pChair, qty: 4 },
        { prod: pLaptop, qty: 2 }
      ],
      isoMonthsAgo(2, 3),
      "Branch manager offices"
    ),
    makeSale(
      "SAL-2026-2005",
      "Skyline Design Agency",
      "+880 1820-904511",
      [
        { prod: pKeyboard, qty: 8 },
        { prod: pHeadphones, qty: 5 }
      ],
      isoMonthsAgo(1, -2),
      "Remote work kits"
    ),
    makeSale(
      "SAL-2026-2006",
      "Sadia Rahman",
      "+880 1611-778420",
      [
        { prod: pLaptop, qty: 1 },
        { prod: pWatch, qty: 3 }
      ],
      isoMonthsAgo(0, -3),
      "Express pickup order"
    ),
    makeSale(
      "SAL-2026-2007",
      "Crescent Retail Group",
      "+880 1718-445201",
      [
        { prod: pChair, qty: 2 },
        { prod: pHeadphones, qty: 4 },
        { prod: pDock, qty: 3 }
      ],
      isoMonthsAgo(0, -1),
      "HQ procurement"
    )
  ];
  const stockMovements = [
    {
      _id: newId(),
      product: pLaptop._id,
      type: "PURCHASE",
      quantity: 12,
      previousStock: 9,
      newStock: 21,
      reason: "Supplier invoice PUR-2026-1001",
      reference: "PUR-2026-1001",
      createdBy: "",
      date: isoMonthsAgo(4, -5),
      createdAt: isoMonthsAgo(4, -5),
      updatedAt: isoMonthsAgo(4, -5)
    },
    {
      _id: newId(),
      product: pHeadphones._id,
      type: "PURCHASE",
      quantity: 25,
      previousStock: 16,
      newStock: 41,
      reason: "Supplier invoice PUR-2026-1002",
      reference: "PUR-2026-1002",
      createdBy: "",
      date: isoMonthsAgo(3, 2),
      createdAt: isoMonthsAgo(3, 2),
      updatedAt: isoMonthsAgo(3, 2)
    },
    {
      _id: newId(),
      product: pDock._id,
      type: "SALE",
      quantity: -3,
      previousStock: 3,
      newStock: 0,
      reason: "Sold to Crescent Retail Group",
      reference: "SAL-2026-2007",
      createdBy: "",
      date: isoMonthsAgo(0, -1),
      createdAt: isoMonthsAgo(0, -1),
      updatedAt: isoMonthsAgo(0, -1)
    },
    {
      _id: newId(),
      product: pKeyboard._id,
      type: "PURCHASE",
      quantity: 20,
      previousStock: 4,
      newStock: 24,
      reason: "Supplier invoice PUR-2026-1004",
      reference: "PUR-2026-1004",
      createdBy: "",
      date: isoMonthsAgo(0, -10),
      createdAt: isoMonthsAgo(0, -10),
      updatedAt: isoMonthsAgo(0, -10)
    },
    {
      _id: newId(),
      product: pChair._id,
      type: "ADJUSTMENT",
      quantity: -1,
      previousStock: 5,
      newStock: 4,
      reason: "Showroom display damage write-off",
      reference: "ADJ-2026-014",
      createdBy: "",
      date: isoMonthsAgo(0, -4),
      createdAt: isoMonthsAgo(0, -4),
      updatedAt: isoMonthsAgo(0, -4)
    },
    {
      _id: newId(),
      product: pWatch._id,
      type: "SALE",
      quantity: -3,
      previousStock: 8,
      newStock: 5,
      reason: "Sold to Sadia Rahman",
      reference: "SAL-2026-2006",
      createdBy: "",
      date: isoMonthsAgo(0, -3),
      createdAt: isoMonthsAgo(0, -3),
      updatedAt: isoMonthsAgo(0, -3)
    }
  ];
  const settings = {
    _id: newId(),
    key: "global",
    companyName: "StockMasterBD",
    currencyCode: "BDT",
    currencySymbol: "\u09F3",
    defaultLowStockThreshold: 8,
    companyEmail: "support@stockmasterbd.local",
    companyPhone: "+880 1700-000000",
    companyAddress: "Banani, Dhaka 1213, Bangladesh",
    invoicePrefixSale: "SAL",
    invoicePrefixPurchase: "PUR",
    allowStaffRegistration: true,
    updatedAt: now
  };
  return {
    seeded: true,
    categories: [catLaptops, catAudio, catWearables, catPeripherals, catFurniture],
    suppliers: [supApex, supSound, supPrime, supGlobal],
    products,
    purchases,
    sales,
    stockMovements,
    settings
  };
}
let cachedStore = null;
function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}
function loadLocalStore() {
  if (cachedStore) return cachedStore;
  ensureDir();
  if (fs.existsSync(DATA_FILE)) {
    try {
      const raw = fs.readFileSync(DATA_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.users)) {
        cachedStore = parsed;
        return cachedStore;
      }
    } catch {
    }
  }
  const seed = createInitialSeedData();
  cachedStore = {
    ...seed,
    users: []
  };
  saveLocalStore(cachedStore);
  return cachedStore;
}
function saveLocalStore(store) {
  ensureDir();
  cachedStore = store;
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), "utf-8");
  fs.renameSync(tmpFile, DATA_FILE);
}
export {
  createInitialSeedData,
  loadLocalStore,
  newId,
  saveLocalStore
};
