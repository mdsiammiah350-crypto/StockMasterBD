import mongoose, { Schema } from "mongoose";
const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 180 },
    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 60
    },
    barcode: { type: String, default: "", trim: true, maxlength: 80 },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    supplier: { type: Schema.Types.ObjectId, ref: "Supplier", required: true },
    image: { type: String, default: "", trim: true },
    purchasePrice: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    currentStock: { type: Number, required: true, min: 0, default: 0 },
    minStockLevel: { type: Number, required: true, min: 0, default: 5 },
    description: { type: String, default: "", trim: true, maxlength: 1e3 },
    unit: { type: String, default: "pcs", trim: true, maxlength: 20 }
  },
  { timestamps: true }
);
const ProductModel = mongoose.models.Product || mongoose.model("Product", productSchema);
export {
  ProductModel
};
