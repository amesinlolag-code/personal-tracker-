import mongoose from "mongoose";
import { CATEGORIES } from "@/lib/expenseUtils";

const ExpenseSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amount: { type: Number, required: true, min: 0.01 },
    category: { type: String, required: true, enum: CATEGORIES },
    description: { type: String, trim: true, default: "" },
    date: { type: Date, required: true },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

ExpenseSchema.index({ user_id: 1, date: -1 });

export default mongoose.models.Expense || mongoose.model("Expense", ExpenseSchema);
