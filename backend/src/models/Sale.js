import mongoose, { Schema } from "mongoose";
const saleItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true },
    sku: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    purchasePrice: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    subtotal: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);
const saleSchema = new Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, trim: true },
    customerName: { type: String, required: true, trim: true, maxlength: 140 },
    customerPhone: { type: String, default: "", trim: true, maxlength: 40 },
    items: { type: [saleItemSchema], required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    totalCost: { type: Number, required: true, min: 0 },
    saleDate: { type: Date, required: true, default: Date.now },
    notes: { type: String, default: "", trim: true, maxlength: 500 },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["completed"], default: "completed" }
  },
  { timestamps: true }
);
const SaleModel = mongoose.models.Sale || mongoose.model("Sale", saleSchema);
export {
  SaleModel
};
