import mongoose, { Schema } from "mongoose";
const categorySchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 100 },
    description: { type: String, default: "", trim: true, maxlength: 500 },
    image: { type: String, default: "", trim: true }
  },
  { timestamps: true }
);
const CategoryModel = mongoose.models.Category || mongoose.model("Category", categorySchema);
export {
  CategoryModel
};
