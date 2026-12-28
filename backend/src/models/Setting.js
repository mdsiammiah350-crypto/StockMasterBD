import mongoose, { Schema } from "mongoose";
const settingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "global" },
    companyName: { type: String, default: "StockMasterBD" },
    currencyCode: { type: String, enum: ["BDT", "USD"], default: "BDT" },
    currencySymbol: { type: String, default: "\u09F3" },
    defaultLowStockThreshold: { type: Number, default: 8, min: 0 },
    companyEmail: { type: String, default: "support@stockmasterbd.local" },
    companyPhone: { type: String, default: "+880 1700-000000" },
    companyAddress: { type: String, default: "Dhaka, Bangladesh" },
    invoicePrefixSale: { type: String, default: "SAL" },
    invoicePrefixPurchase: { type: String, default: "PUR" },
    allowStaffRegistration: { type: Boolean, default: true }
  },
  { timestamps: true }
);
const SettingModel = mongoose.models.Setting || mongoose.model("Setting", settingSchema);
export {
  SettingModel
};
