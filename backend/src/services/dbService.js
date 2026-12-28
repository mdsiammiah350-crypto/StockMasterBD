import mongoose from "mongoose";
import {
  createInitialSeedData,
  loadLocalStore,
  newId,
  saveLocalStore
} from "../config/dataStore.js";
import { isMongoConnected } from "../config/db.js";
import {
  CategoryModel,
  ProductModel,
  PurchaseModel,
  SaleModel,
  SettingModel,
  StockMovementModel,
  SupplierModel,
  UserModel
} from "../models/index.js";
import { ApiError } from "../utils/apiError.js";
function toPlain(doc) {
  if (!doc) return doc;
  if (typeof doc === "object" && "toObject" in doc && typeof doc.toObject === "function") {
    const obj = doc.toObject({
      virtuals: false
    });
    return normalizeObj(obj);
  }
  return normalizeObj(doc);
}
function normalizeObj(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === "__v") continue;
    if (v instanceof mongoose.Types.ObjectId) {
      out[k] = v.toString();
    } else if (v instanceof Date) {
      out[k] = v.toISOString();
    } else if (Array.isArray(v)) {
      out[k] = v.map(
        (item) => item && typeof item === "object" && !(item instanceof Date) && !(item instanceof mongoose.Types.ObjectId) ? normalizeObj(item) : item instanceof mongoose.Types.ObjectId ? item.toString() : item instanceof Date ? item.toISOString() : item
      );
    } else if (v && typeof v === "object") {
      out[k] = normalizeObj(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}
function stripPassword(user) {
  const { password: _password, ...safe } = user;
  return safe;
}
async function ensureSeededIfMongo() {
  if (!isMongoConnected()) {
    loadLocalStore();
    return;
  }
  const catCount = await CategoryModel.countDocuments();
  const prodCount = await ProductModel.countDocuments();
  if (catCount === 0 && prodCount === 0) {
    const seed = createInitialSeedData();
    const catMap = /* @__PURE__ */ new Map();
    for (const c of seed.categories) {
      const created = await CategoryModel.create({
        name: c.name,
        description: c.description,
        image: c.image
      });
      catMap.set(c._id, created._id);
    }
    const supMap = /* @__PURE__ */ new Map();
    for (const s of seed.suppliers) {
      const created = await SupplierModel.create({
        name: s.name,
        companyName: s.companyName,
        phone: s.phone,
        email: s.email,
        address: s.address,
        image: s.image
      });
      supMap.set(s._id, created._id);
    }
    for (const p of seed.products) {
      await ProductModel.create({
        name: p.name,
        sku: p.sku,
        barcode: p.barcode,
        category: catMap.get(p.category),
        supplier: supMap.get(p.supplier),
        image: p.image,
        purchasePrice: p.purchasePrice,
        sellingPrice: p.sellingPrice,
        currentStock: p.currentStock,
        minStockLevel: p.minStockLevel,
        description: p.description,
        unit: p.unit
      });
    }
    const existingSetting = await SettingModel.findOne({ key: "global" });
    if (!existingSetting) {
      await SettingModel.create({ key: "global" });
    }
  }
}
const dbService = {
  // ---- Users ----
  async countUsers() {
    if (isMongoConnected()) {
      return UserModel.countDocuments();
    }
    return loadLocalStore().users.length;
  },
  async findUserById(id) {
    if (isMongoConnected()) {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await UserModel.findById(id).lean();
      return doc ? toPlain(doc) : null;
    }
    return loadLocalStore().users.find((u) => u._id === id) || null;
  },
  async findUserByEmailWithPassword(email) {
    const clean = email.trim().toLowerCase();
    if (isMongoConnected()) {
      const doc = await UserModel.findOne({ email: clean }).select("+password").lean();
      return doc ? toPlain(doc) : null;
    }
    return loadLocalStore().users.find((u) => u.email.toLowerCase() === clean) || null;
  },
  async listUsers() {
    if (isMongoConnected()) {
      const docs = await UserModel.find().sort({ createdAt: -1 }).lean();
      return docs.map((d) => stripPassword(toPlain(d)));
    }
    return [...loadLocalStore().users].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(stripPassword);
  },
  async createUser(data) {
    const cleanEmail = data.email.trim().toLowerCase();
    if (isMongoConnected()) {
      const created = await UserModel.create({
        name: data.name,
        email: cleanEmail,
        password: data.password,
        role: data.role,
        phone: data.phone || "",
        avatar: data.avatar || "",
        isActive: true
      });
      return stripPassword(toPlain(created));
    }
    const store = loadLocalStore();
    if (store.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new ApiError(409, "An account with this email already exists.");
    }
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const user = {
      _id: newId(),
      name: data.name,
      email: cleanEmail,
      password: data.password,
      role: data.role,
      phone: data.phone || "",
      avatar: data.avatar || "",
      isActive: true,
      createdAt: now,
      updatedAt: now
    };
    store.users.push(user);
    saveLocalStore(store);
    return stripPassword(user);
  },
  async updateUser(id, updates) {
    if (isMongoConnected()) {
      if (!mongoose.isValidObjectId(id)) throw new ApiError(404, "User not found.");
      const doc = await UserModel.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
      if (!doc) throw new ApiError(404, "User not found.");
      return stripPassword(toPlain(doc));
    }
    const store = loadLocalStore();
    const user = store.users.find((u) => u._id === id);
    if (!user) throw new ApiError(404, "User not found.");
    Object.assign(user, updates, { updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
    saveLocalStore(store);
    return stripPassword(user);
  },
  async deleteUser(id) {
    if (isMongoConnected()) {
      if (!mongoose.isValidObjectId(id)) throw new ApiError(404, "User not found.");
      const deleted = await UserModel.findByIdAndDelete(id);
      if (!deleted) throw new ApiError(404, "User not found.");
      return;
    }
    const store = loadLocalStore();
    const idx = store.users.findIndex((u) => u._id === id);
    if (idx === -1) throw new ApiError(404, "User not found.");
    store.users.splice(idx, 1);
    saveLocalStore(store);
  },
  async claimInitialRecords(adminId) {
    if (isMongoConnected()) return;
    const store = loadLocalStore();
    let changed = false;
    for (const p of store.purchases) {
      if (!p.createdBy) {
        p.createdBy = adminId;
        changed = true;
      }
    }
    for (const s of store.sales) {
      if (!s.createdBy) {
        s.createdBy = adminId;
        changed = true;
      }
    }
    for (const m of store.stockMovements) {
      if (!m.createdBy) {
        m.createdBy = adminId;
        changed = true;
      }
    }
    if (changed) saveLocalStore(store);
  },
  // ---- Categories ----
  async listCategories() {
    if (isMongoConnected()) {
      const [cats, prods] = await Promise.all([
        CategoryModel.find().sort({ name: 1 }).lean(),
        ProductModel.find().select("category").lean()
      ]);
      const counts2 = /* @__PURE__ */ new Map();
      for (const p of prods) {
        const cid = String(p.category);
        counts2.set(cid, (counts2.get(cid) || 0) + 1);
      }
      return cats.map((c) => {
        const plain = toPlain(c);
        return { ...plain, productCount: counts2.get(plain._id) || 0 };
      });
    }
    const store = loadLocalStore();
    const counts = /* @__PURE__ */ new Map();
    for (const p of store.products) {
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
    }
    return [...store.categories].sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({ ...c, productCount: counts.get(c._id) || 0 }));
  },
  async getCategoryById(id) {
    if (isMongoConnected()) {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await CategoryModel.findById(id).lean();
      return doc ? toPlain(doc) : null;
    }
    return loadLocalStore().categories.find((c) => c._id === id) || null;
  },
  async createCategory(data) {
    if (isMongoConnected()) {
      const doc = await CategoryModel.create(data);
      return toPlain(doc);
    }
    const store = loadLocalStore();
    if (store.categories.some((c) => c.name.toLowerCase() === data.name.toLowerCase())) {
      throw new ApiError(409, "A category with this name already exists.");
    }
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const rec = { _id: newId(), ...data, createdAt: now, updatedAt: now };
    store.categories.push(rec);
    saveLocalStore(store);
    return rec;
  },
  async updateCategory(id, data) {
    if (isMongoConnected()) {
      if (!mongoose.isValidObjectId(id)) throw new ApiError(404, "Category not found.");
      const doc = await CategoryModel.findByIdAndUpdate(id, { $set: data }, { new: true }).lean();
      if (!doc) throw new ApiError(404, "Category not found.");
      return toPlain(doc);
    }
    const store = loadLocalStore();
    const cat = store.categories.find((c) => c._id === id);
    if (!cat) throw new ApiError(404, "Category not found.");
    if (data.name && store.categories.some((c) => c._id !== id && c.name.toLowerCase() === data.name.toLowerCase())) {
      throw new ApiError(409, "A category with this name already exists.");
    }
    Object.assign(cat, data, { updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
    saveLocalStore(store);
    return cat;
  },
  async deleteCategory(id) {
    if (isMongoConnected()) {
      if (!mongoose.isValidObjectId(id)) throw new ApiError(404, "Category not found.");
      const used2 = await ProductModel.countDocuments({ category: id });
      if (used2 > 0) {
        throw new ApiError(400, `Cannot delete category because ${used2} product(s) are assigned to it.`);
      }
      const deleted = await CategoryModel.findByIdAndDelete(id);
      if (!deleted) throw new ApiError(404, "Category not found.");
      return;
    }
    const store = loadLocalStore();
    const used = store.products.filter((p) => p.category === id).length;
    if (used > 0) {
      throw new ApiError(400, `Cannot delete category because ${used} product(s) are assigned to it.`);
    }
    const idx = store.categories.findIndex((c) => c._id === id);
    if (idx === -1) throw new ApiError(404, "Category not found.");
    store.categories.splice(idx, 1);
    saveLocalStore(store);
  },
  // ---- Suppliers ----
  async listSuppliers() {
    if (isMongoConnected()) {
      const [sups, prods] = await Promise.all([
        SupplierModel.find().sort({ companyName: 1 }).lean(),
        ProductModel.find().select("supplier").lean()
      ]);
      const counts2 = /* @__PURE__ */ new Map();
      for (const p of prods) {
        const sid = String(p.supplier);
        counts2.set(sid, (counts2.get(sid) || 0) + 1);
      }
      return sups.map((s) => {
        const plain = toPlain(s);
        return { ...plain, productCount: counts2.get(plain._id) || 0 };
      });
    }
    const store = loadLocalStore();
    const counts = /* @__PURE__ */ new Map();
    for (const p of store.products) {
      counts.set(p.supplier, (counts.get(p.supplier) || 0) + 1);
    }
    return [...store.suppliers].sort((a, b) => a.companyName.localeCompare(b.companyName)).map((s) => ({ ...s, productCount: counts.get(s._id) || 0 }));
  },
  async getSupplierById(id) {
    if (isMongoConnected()) {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await SupplierModel.findById(id).lean();
      return doc ? toPlain(doc) : null;
    }
    return loadLocalStore().suppliers.find((s) => s._id === id) || null;
  },
  async createSupplier(data) {
    if (isMongoConnected()) {
      const doc = await SupplierModel.create(data);
      return toPlain(doc);
    }
    const store = loadLocalStore();
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const rec = { _id: newId(), ...data, createdAt: now, updatedAt: now };
    store.suppliers.push(rec);
    saveLocalStore(store);
    return rec;
  },
  async updateSupplier(id, data) {
    if (isMongoConnected()) {
      if (!mongoose.isValidObjectId(id)) throw new ApiError(404, "Supplier not found.");
      const doc = await SupplierModel.findByIdAndUpdate(id, { $set: data }, { new: true }).lean();
      if (!doc) throw new ApiError(404, "Supplier not found.");
      return toPlain(doc);
    }
    const store = loadLocalStore();
    const sup = store.suppliers.find((s) => s._id === id);
    if (!sup) throw new ApiError(404, "Supplier not found.");
    Object.assign(sup, data, { updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
    saveLocalStore(store);
    return sup;
  },
  async deleteSupplier(id) {
    if (isMongoConnected()) {
      if (!mongoose.isValidObjectId(id)) throw new ApiError(404, "Supplier not found.");
      const used2 = await ProductModel.countDocuments({ supplier: id });
      if (used2 > 0) {
        throw new ApiError(400, `Cannot delete supplier because ${used2} product(s) reference this supplier.`);
      }
      const deleted = await SupplierModel.findByIdAndDelete(id);
      if (!deleted) throw new ApiError(404, "Supplier not found.");
      return;
    }
    const store = loadLocalStore();
    const used = store.products.filter((p) => p.supplier === id).length;
    if (used > 0) {
      throw new ApiError(400, `Cannot delete supplier because ${used} product(s) reference this supplier.`);
    }
    const idx = store.suppliers.findIndex((s) => s._id === id);
    if (idx === -1) throw new ApiError(404, "Supplier not found.");
    store.suppliers.splice(idx, 1);
    saveLocalStore(store);
  },
  // ---- Products (Populated) ----
  async listProductsPopulated() {
    if (isMongoConnected()) {
      const docs = await ProductModel.find().populate("category", "name description image").populate("supplier", "name companyName phone email").sort({ createdAt: -1 }).lean();
      return docs.map((d) => toPlain(d));
    }
    const store = loadLocalStore();
    const catMap = new Map(store.categories.map((c) => [c._id, c]));
    const supMap = new Map(store.suppliers.map((s) => [s._id, s]));
    return [...store.products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((p) => ({
      ...p,
      category: catMap.get(p.category) || null,
      supplier: supMap.get(p.supplier) || null
    }));
  },
  async getProductByIdPopulated(id) {
    if (isMongoConnected()) {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await ProductModel.findById(id).populate("category", "name description image").populate("supplier", "name companyName phone email").lean();
      return doc ? toPlain(doc) : null;
    }
    const store = loadLocalStore();
    const p = store.products.find((item) => item._id === id);
    if (!p) return null;
    return {
      ...p,
      category: store.categories.find((c) => c._id === p.category) || null,
      supplier: store.suppliers.find((s) => s._id === p.supplier) || null
    };
  },
  async createProduct(data, actorId) {
    const skuUpper = data.sku.toUpperCase();
    const category = await this.getCategoryById(data.category);
    if (!category) throw new ApiError(400, "Selected category does not exist.");
    const supplier = await this.getSupplierById(data.supplier);
    if (!supplier) throw new ApiError(400, "Selected supplier does not exist.");
    if (isMongoConnected()) {
      const created = await ProductModel.create({ ...data, sku: skuUpper });
      if (created.currentStock > 0) {
        await StockMovementModel.create({
          product: created._id,
          type: "STOCK_IN",
          quantity: created.currentStock,
          previousStock: 0,
          newStock: created.currentStock,
          reason: "Initial opening stock",
          reference: `INIT-${skuUpper}`,
          createdBy: actorId,
          date: /* @__PURE__ */ new Date()
        });
      }
      return await this.getProductByIdPopulated(String(created._id));
    }
    const store = loadLocalStore();
    if (store.products.some((p) => p.sku.toUpperCase() === skuUpper)) {
      throw new ApiError(409, `A product with SKU "${skuUpper}" already exists.`);
    }
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const prod = {
      _id: newId(),
      ...data,
      sku: skuUpper,
      createdAt: now,
      updatedAt: now
    };
    store.products.push(prod);
    if (prod.currentStock > 0) {
      store.stockMovements.push({
        _id: newId(),
        product: prod._id,
        type: "STOCK_IN",
        quantity: prod.currentStock,
        previousStock: 0,
        newStock: prod.currentStock,
        reason: "Initial opening stock",
        reference: `INIT-${skuUpper}`,
        createdBy: actorId,
        date: now,
        createdAt: now,
        updatedAt: now
      });
    }
    saveLocalStore(store);
    return await this.getProductByIdPopulated(prod._id);
  },
  async updateProduct(id, data, actorId) {
    if (data.category) {
      const cat = await this.getCategoryById(data.category);
      if (!cat) throw new ApiError(400, "Selected category does not exist.");
    }
    if (data.supplier) {
      const sup = await this.getSupplierById(data.supplier);
      if (!sup) throw new ApiError(400, "Selected supplier does not exist.");
    }
    if (data.sku) data.sku = data.sku.toUpperCase();
    if (isMongoConnected()) {
      if (!mongoose.isValidObjectId(id)) throw new ApiError(404, "Product not found.");
      const existing = await ProductModel.findById(id);
      if (!existing) throw new ApiError(404, "Product not found.");
      const prevStock2 = existing.currentStock;
      Object.assign(existing, data);
      await existing.save();
      if (data.currentStock !== void 0 && data.currentStock !== prevStock2) {
        await StockMovementModel.create({
          product: existing._id,
          type: "ADJUSTMENT",
          quantity: data.currentStock - prevStock2,
          previousStock: prevStock2,
          newStock: data.currentStock,
          reason: "Updated via product editor",
          reference: `EDIT-${existing.sku}`,
          createdBy: actorId,
          date: /* @__PURE__ */ new Date()
        });
      }
      return await this.getProductByIdPopulated(id);
    }
    const store = loadLocalStore();
    const prod = store.products.find((p) => p._id === id);
    if (!prod) throw new ApiError(404, "Product not found.");
    if (data.sku && store.products.some((p) => p._id !== id && p.sku.toUpperCase() === data.sku.toUpperCase())) {
      throw new ApiError(409, `A product with SKU "${data.sku}" already exists.`);
    }
    const prevStock = prod.currentStock;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    Object.assign(prod, data, { updatedAt: now });
    if (data.currentStock !== void 0 && data.currentStock !== prevStock) {
      store.stockMovements.push({
        _id: newId(),
        product: prod._id,
        type: "ADJUSTMENT",
        quantity: data.currentStock - prevStock,
        previousStock: prevStock,
        newStock: data.currentStock,
        reason: "Updated via product editor",
        reference: `EDIT-${prod.sku}`,
        createdBy: actorId,
        date: now,
        createdAt: now,
        updatedAt: now
      });
    }
    saveLocalStore(store);
    return await this.getProductByIdPopulated(id);
  },
  async deleteProduct(id) {
    if (isMongoConnected()) {
      if (!mongoose.isValidObjectId(id)) throw new ApiError(404, "Product not found.");
      const deleted = await ProductModel.findByIdAndDelete(id);
      if (!deleted) throw new ApiError(404, "Product not found.");
      return;
    }
    const store = loadLocalStore();
    const idx = store.products.findIndex((p) => p._id === id);
    if (idx === -1) throw new ApiError(404, "Product not found.");
    store.products.splice(idx, 1);
    saveLocalStore(store);
  },
  // ---- Purchases ----
  async listPurchasesPopulated() {
    if (isMongoConnected()) {
      const docs = await PurchaseModel.find().populate("supplier", "name companyName phone").populate("createdBy", "name email role").sort({ purchaseDate: -1, createdAt: -1 }).lean();
      return docs.map((d) => toPlain(d));
    }
    const store = loadLocalStore();
    const supMap = new Map(store.suppliers.map((s) => [s._id, s]));
    const usrMap = new Map(store.users.map((u) => [u._id, stripPassword(u)]));
    return [...store.purchases].sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate)).map((p) => ({
      ...p,
      supplier: supMap.get(p.supplier) || null,
      createdBy: usrMap.get(p.createdBy) || null
    }));
  },
  async createPurchase(input) {
    const supplier = await this.getSupplierById(input.supplierId);
    if (!supplier) throw new ApiError(400, "Selected supplier does not exist.");
    const settings = await this.getSettings();
    const invoiceNumber = input.invoiceNumber?.trim() || `${settings.invoicePrefixPurchase}-${(/* @__PURE__ */ new Date()).getFullYear()}-${String(
      Math.floor(1e3 + Math.random() * 9e3)
    )}`;
    if (isMongoConnected()) {
      const session = await mongoose.startSession();
      try {
        let createdId = "";
        await session.withTransaction(async () => {
          const lineItems2 = [];
          let totalAmount2 = 0;
          for (const item of input.items) {
            const prod = await ProductModel.findById(item.productId).session(session);
            if (!prod) throw new ApiError(400, "One of the selected products does not exist.");
            const prevStock = prod.currentStock;
            const newStock = prevStock + item.quantity;
            const subtotal = item.quantity * item.purchasePrice;
            prod.currentStock = newStock;
            prod.purchasePrice = item.purchasePrice;
            await prod.save({ session });
            lineItems2.push({
              product: String(prod._id),
              productName: prod.name,
              sku: prod.sku,
              quantity: item.quantity,
              purchasePrice: item.purchasePrice,
              subtotal
            });
            totalAmount2 += subtotal;
            await StockMovementModel.create(
              [
                {
                  product: prod._id,
                  type: "PURCHASE",
                  quantity: item.quantity,
                  previousStock: prevStock,
                  newStock,
                  reason: `Purchase from ${supplier.companyName}`,
                  reference: invoiceNumber,
                  createdBy: input.actorId,
                  date: new Date(input.purchaseDate)
                }
              ],
              { session }
            );
          }
          const [created] = await PurchaseModel.create(
            [
              {
                invoiceNumber,
                supplier: supplier._id,
                items: lineItems2,
                totalAmount: totalAmount2,
                purchaseDate: new Date(input.purchaseDate),
                notes: input.notes || "",
                createdBy: input.actorId,
                status: "completed"
              }
            ],
            { session }
          );
          createdId = String(created._id);
        });
        const doc = await PurchaseModel.findById(createdId).populate("supplier", "name companyName phone").populate("createdBy", "name email role").lean();
        return toPlain(doc);
      } finally {
        await session.endSession();
      }
    }
    const store = loadLocalStore();
    if (store.purchases.some((p) => p.invoiceNumber === invoiceNumber)) {
      throw new ApiError(409, `Invoice number "${invoiceNumber}" already exists.`);
    }
    const lineItems = [];
    const pendingUpdates = [];
    for (const item of input.items) {
      const prod = store.products.find((p) => p._id === item.productId);
      if (!prod) throw new ApiError(400, "One of the selected products does not exist.");
      const existingPending = pendingUpdates.find((u) => u.prod._id === prod._id);
      const prevStock = existingPending ? existingPending.newStock : prod.currentStock;
      const newStock = prevStock + item.quantity;
      pendingUpdates.push({ prod, prevStock, newStock, qty: item.quantity, price: item.purchasePrice });
      lineItems.push({
        product: prod._id,
        productName: prod.name,
        sku: prod.sku,
        quantity: item.quantity,
        purchasePrice: item.purchasePrice,
        subtotal: item.quantity * item.purchasePrice
      });
    }
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const totalAmount = lineItems.reduce((s, i) => s + i.subtotal, 0);
    for (const upd of pendingUpdates) {
      upd.prod.currentStock = upd.newStock;
      upd.prod.purchasePrice = upd.price;
      upd.prod.updatedAt = now;
      store.stockMovements.push({
        _id: newId(),
        product: upd.prod._id,
        type: "PURCHASE",
        quantity: upd.qty,
        previousStock: upd.prevStock,
        newStock: upd.newStock,
        reason: `Purchase from ${supplier.companyName}`,
        reference: invoiceNumber,
        createdBy: input.actorId,
        date: input.purchaseDate,
        createdAt: now,
        updatedAt: now
      });
    }
    const purchase = {
      _id: newId(),
      invoiceNumber,
      supplier: supplier._id,
      items: lineItems,
      totalAmount,
      purchaseDate: input.purchaseDate,
      notes: input.notes || "",
      createdBy: input.actorId,
      status: "completed",
      createdAt: now,
      updatedAt: now
    };
    store.purchases.push(purchase);
    saveLocalStore(store);
    const usr = store.users.find((u) => u._id === input.actorId);
    return {
      ...purchase,
      supplier,
      createdBy: usr ? stripPassword(usr) : null
    };
  },
  // ---- Sales ----
  async listSalesPopulated() {
    if (isMongoConnected()) {
      const docs = await SaleModel.find().populate("createdBy", "name email role").sort({ saleDate: -1, createdAt: -1 }).lean();
      return docs.map((d) => toPlain(d));
    }
    const store = loadLocalStore();
    const usrMap = new Map(store.users.map((u) => [u._id, stripPassword(u)]));
    return [...store.sales].sort((a, b) => b.saleDate.localeCompare(a.saleDate)).map((s) => ({
      ...s,
      createdBy: usrMap.get(s.createdBy) || null
    }));
  },
  async createSale(input) {
    const settings = await this.getSettings();
    const invoiceNumber = input.invoiceNumber?.trim() || `${settings.invoicePrefixSale}-${(/* @__PURE__ */ new Date()).getFullYear()}-${String(
      Math.floor(1e3 + Math.random() * 9e3)
    )}`;
    if (isMongoConnected()) {
      const session = await mongoose.startSession();
      try {
        let createdId = "";
        await session.withTransaction(async () => {
          const lineItems2 = [];
          let totalAmount = 0;
          let totalCost = 0;
          for (const item of input.items) {
            const prod = await ProductModel.findById(item.productId).session(session);
            if (!prod) throw new ApiError(400, "One of the selected products does not exist.");
            if (prod.currentStock < item.quantity) {
              throw new ApiError(
                400,
                `Insufficient stock for ${prod.name}. Available: ${prod.currentStock}, requested: ${item.quantity}.`
              );
            }
            const unitPrice = item.sellingPrice ?? prod.sellingPrice;
            const prevStock = prod.currentStock;
            const newStock = prevStock - item.quantity;
            prod.currentStock = newStock;
            await prod.save({ session });
            lineItems2.push({
              product: String(prod._id),
              productName: prod.name,
              sku: prod.sku,
              quantity: item.quantity,
              purchasePrice: prod.purchasePrice,
              sellingPrice: unitPrice,
              subtotal: unitPrice * item.quantity
            });
            totalAmount += unitPrice * item.quantity;
            totalCost += prod.purchasePrice * item.quantity;
            await StockMovementModel.create(
              [
                {
                  product: prod._id,
                  type: "SALE",
                  quantity: -item.quantity,
                  previousStock: prevStock,
                  newStock,
                  reason: `Sold to ${input.customerName}`,
                  reference: invoiceNumber,
                  createdBy: input.actorId,
                  date: new Date(input.saleDate)
                }
              ],
              { session }
            );
          }
          const [created] = await SaleModel.create(
            [
              {
                invoiceNumber,
                customerName: input.customerName,
                customerPhone: input.customerPhone,
                items: lineItems2,
                totalAmount,
                totalCost,
                saleDate: new Date(input.saleDate),
                notes: input.notes || "",
                createdBy: input.actorId,
                status: "completed"
              }
            ],
            { session }
          );
          createdId = String(created._id);
        });
        const doc = await SaleModel.findById(createdId).populate("createdBy", "name email role").lean();
        return toPlain(doc);
      } finally {
        await session.endSession();
      }
    }
    const store = loadLocalStore();
    if (store.sales.some((s) => s.invoiceNumber === invoiceNumber)) {
      throw new ApiError(409, `Invoice number "${invoiceNumber}" already exists.`);
    }
    const qtyRequested = /* @__PURE__ */ new Map();
    for (const item of input.items) {
      qtyRequested.set(item.productId, (qtyRequested.get(item.productId) || 0) + item.quantity);
    }
    for (const [productId, totalQty] of qtyRequested.entries()) {
      const prod = store.products.find((p) => p._id === productId);
      if (!prod) throw new ApiError(400, "One of the selected products does not exist.");
      if (prod.currentStock < totalQty) {
        throw new ApiError(
          400,
          `Insufficient stock for ${prod.name}. Available: ${prod.currentStock}, requested: ${totalQty}.`
        );
      }
    }
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const lineItems = [];
    for (const item of input.items) {
      const prod = store.products.find((p) => p._id === item.productId);
      const unitPrice = item.sellingPrice ?? prod.sellingPrice;
      const prevStock = prod.currentStock;
      const newStock = prevStock - item.quantity;
      prod.currentStock = newStock;
      prod.updatedAt = now;
      lineItems.push({
        product: prod._id,
        productName: prod.name,
        sku: prod.sku,
        quantity: item.quantity,
        purchasePrice: prod.purchasePrice,
        sellingPrice: unitPrice,
        subtotal: unitPrice * item.quantity
      });
      store.stockMovements.push({
        _id: newId(),
        product: prod._id,
        type: "SALE",
        quantity: -item.quantity,
        previousStock: prevStock,
        newStock,
        reason: `Sold to ${input.customerName}`,
        reference: invoiceNumber,
        createdBy: input.actorId,
        date: input.saleDate,
        createdAt: now,
        updatedAt: now
      });
    }
    const sale = {
      _id: newId(),
      invoiceNumber,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      items: lineItems,
      totalAmount: lineItems.reduce((s, i) => s + i.subtotal, 0),
      totalCost: lineItems.reduce((s, i) => s + i.purchasePrice * i.quantity, 0),
      saleDate: input.saleDate,
      notes: input.notes || "",
      createdBy: input.actorId,
      status: "completed",
      createdAt: now,
      updatedAt: now
    };
    store.sales.push(sale);
    saveLocalStore(store);
    const usr = store.users.find((u) => u._id === input.actorId);
    return {
      ...sale,
      createdBy: usr ? stripPassword(usr) : null
    };
  },
  // ---- Stock Movements ----
  async listStockMovementsPopulated() {
    if (isMongoConnected()) {
      const docs = await StockMovementModel.find().populate("product", "name sku currentStock minStockLevel unit").populate("createdBy", "name email role").sort({ date: -1, createdAt: -1 }).lean();
      return docs.map((d) => toPlain(d));
    }
    const store = loadLocalStore();
    const prodMap = new Map(store.products.map((p) => [p._id, p]));
    const usrMap = new Map(store.users.map((u) => [u._id, stripPassword(u)]));
    return [...store.stockMovements].sort((a, b) => b.date.localeCompare(a.date)).map((m) => ({
      ...m,
      product: prodMap.get(m.product) || null,
      createdBy: usrMap.get(m.createdBy) || null
    }));
  },
  async adjustStock(input) {
    const ref = input.reference?.trim() || `ADJ-${(/* @__PURE__ */ new Date()).getFullYear()}-${String(Math.floor(100 + Math.random() * 900))}`;
    if (isMongoConnected()) {
      const prod2 = await ProductModel.findById(input.productId);
      if (!prod2) throw new ApiError(404, "Product not found.");
      const prevStock2 = prod2.currentStock;
      let delta2 = input.quantity;
      if (input.type === "STOCK_IN") delta2 = Math.abs(input.quantity);
      if (input.type === "STOCK_OUT") delta2 = -Math.abs(input.quantity);
      const newStock2 = input.type === "ADJUSTMENT" ? prevStock2 + delta2 : prevStock2 + delta2;
      if (newStock2 < 0) {
        throw new ApiError(
          400,
          `Negative stock is not allowed. Current stock is ${prevStock2}, cannot adjust by ${delta2}.`
        );
      }
      prod2.currentStock = newStock2;
      await prod2.save();
      const mov = await StockMovementModel.create({
        product: prod2._id,
        type: input.type,
        quantity: delta2,
        previousStock: prevStock2,
        newStock: newStock2,
        reason: input.reason,
        reference: ref,
        createdBy: input.actorId,
        date: /* @__PURE__ */ new Date()
      });
      return {
        product: await this.getProductByIdPopulated(String(prod2._id)),
        movement: toPlain(mov)
      };
    }
    const store = loadLocalStore();
    const prod = store.products.find((p) => p._id === input.productId);
    if (!prod) throw new ApiError(404, "Product not found.");
    const prevStock = prod.currentStock;
    let delta = input.quantity;
    if (input.type === "STOCK_IN") delta = Math.abs(input.quantity);
    if (input.type === "STOCK_OUT") delta = -Math.abs(input.quantity);
    const newStock = prevStock + delta;
    if (newStock < 0) {
      throw new ApiError(
        400,
        `Negative stock is not allowed. Current stock is ${prevStock}, cannot adjust by ${delta}.`
      );
    }
    const now = (/* @__PURE__ */ new Date()).toISOString();
    prod.currentStock = newStock;
    prod.updatedAt = now;
    const movement = {
      _id: newId(),
      product: prod._id,
      type: input.type,
      quantity: delta,
      previousStock: prevStock,
      newStock,
      reason: input.reason,
      reference: ref,
      createdBy: input.actorId,
      date: now,
      createdAt: now,
      updatedAt: now
    };
    store.stockMovements.push(movement);
    saveLocalStore(store);
    const usr = store.users.find((u) => u._id === input.actorId);
    return {
      product: await this.getProductByIdPopulated(prod._id),
      movement: { ...movement, product: prod, createdBy: usr ? stripPassword(usr) : null }
    };
  },
  // ---- Settings ----
  async getSettings() {
    if (isMongoConnected()) {
      let doc = await SettingModel.findOne({ key: "global" }).lean();
      if (!doc) {
        const created = await SettingModel.create({ key: "global" });
        doc = created.toObject();
      }
      return toPlain(doc);
    }
    return loadLocalStore().settings;
  },
  async updateSettings(updates) {
    if (updates.currencyCode) {
      updates.currencySymbol = updates.currencyCode === "USD" ? "$" : "\u09F3";
    }
    if (isMongoConnected()) {
      const doc = await SettingModel.findOneAndUpdate(
        { key: "global" },
        { $set: updates },
        { new: true, upsert: true }
      ).lean();
      return toPlain(doc);
    }
    const store = loadLocalStore();
    Object.assign(store.settings, updates, { updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
    saveLocalStore(store);
    return store.settings;
  }
};
export {
  dbService,
  ensureSeededIfMongo,
  stripPassword
};
