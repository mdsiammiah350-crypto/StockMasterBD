import mongoose, { Schema } from "mongoose";
const stockMovementSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    type: {
      type: String,
      enum: ["STOCK_IN", "STOCK_OUT", "ADJUSTMENT", "PURCHASE", "SALE"],
      required: true
    },
    quantity: { type: Number, required: true },
    previousStock: { type: Number, required: true, min: 0 },
    newStock: { type: Number, required: true, min: 0 },
    reason: { type: String, default: "", trim: true, maxlength: 300 },
    reference: { type: String, default: "", trim: true, maxlength: 100 },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: Date, required: true, default: Date.now }
  },
  { timestamps: true }
);
const StockMovementModel = mongoose.models.StockMovement || mongoose.model("StockMovement", stockMovementSchema);
export {
  StockMovementModel
};
