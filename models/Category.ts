import { model, models, Schema } from "mongoose";

const CategorySchema = new Schema(
  {
    lookupKey: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
      unique: true,
    },
    category: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

// model defintion with serverless fix
export const Category = models.Category || model("Category", CategorySchema);
