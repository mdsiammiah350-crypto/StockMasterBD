import mongoose, { Schema } from "mongoose";
const supplierSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    companyName: { type: String, required: true, trim: true, maxlength: 160 },
    phone: { type: String, required: true, trim: true, maxlength: 40 },
    email: { type: String, default: "", lowercase: true, trim: true, maxlength: 180 },
    address: { type: String, default: "", trim: true, maxlength: 400 },
    image: { type: String, default: "", trim: true }
  },
  { timestamps: true }
);
const SupplierModel = mongoose.models.Supplier || mongoose.model("Supplier", supplierSchema);
export {
  SupplierModel
};
