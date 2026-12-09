import { generateCategory, normalizeInput } from "@/lib/category";
import { connectDB } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { Category } from "@/models/Category";
import { Expense } from "@/models/Expense";
import { getRedisClient } from "@/lib/redis";

async function getSmartCategory(item: string, merchant?: string, notes?: string) {
  const keyword = normalizeInput(item, merchant, notes);
  await connectDB();

  const existing = await Category.findOne({ lookupKey: keyword });
  if (existing) return existing.category;

  const category = generateCategory(item, merchant || "", notes || "");
  if (category === "Other") return category;

  try {
    await Category.create({ lookupKey: keyword, category });
  } catch (error) {
    console.error("Category save failed:", error);
  }
  return category;
}

async function getOwnedExpense(expenseId: string, userId: string) {
  const expense = await Expense.findById(expenseId);
  if (!expense) throw new AppError("Expense not found", 404);
  if (expense.userId.toString() !== userId) throw new AppError("Unauthorized", 401);
  return expense;
}

// add expense
export async function addExpense(userId: string, data: any) {
  await connectDB();

  const { amount, item, merchant, notes, date } = data;
  const category = await getSmartCategory(item, merchant ?? "", notes ?? "");
  const expense = await Expense.create({
    userId,
    amount,
    item,
    merchant,
    notes,
    date: date ? new Date(date) : new Date(),
    category,
  });

  try {
    const redis = getRedisClient();
    await redis.rpush(
      "expense-category-jobs",
      JSON.stringify({
        expenseId: expense._id.toString(),
        item: expense.item,
        merchant: expense.merchant,
        notes: expense.notes,
      }),
    );
  } catch (error) {
    console.error("Failed to queue expense for categorization:", error);
  }

  return expense;
}

// delete expense
export async function deleteExpense(userId: string, expenseId: string) {
  await connectDB();
  const expense = await getOwnedExpense(expenseId, userId);
  await expense.deleteOne();
}

// list expense
export async function listExpense(userId: string) {
  await connectDB();

  return Expense.find({ userId }).sort({ date: -1 });
}

// update expense
export async function updateExpense(userId: string, data: any) {
  await connectDB();

  const { expenseId, amount, item, merchant, notes, date } = data;

  const expense = await getOwnedExpense(expenseId, userId);

  const descriptionChanged = !!(item || merchant || notes);

  let category = expense.category;
  if (descriptionChanged) {
    category = await getSmartCategory(
      item ?? expense.item,
      merchant ?? expense.merchant,
      notes ?? expense.notes,
    );
  }

  expense.amount = amount ?? expense.amount;
  expense.item = item ?? expense.item;
  expense.merchant = merchant ?? expense.merchant;
  expense.notes = notes ?? expense.notes;
  expense.date = date ? new Date(date) : expense.date;
  expense.category = category;
  if (descriptionChanged) {
    expense.status = "PENDING";
  }

  await expense.save();

  if (descriptionChanged) {
    try {
      const redis = getRedisClient();
      await redis.rpush(
        "expense-category-jobs",
        JSON.stringify({
          expenseId: expense._id.toString(),
          item: expense.item,
          merchant: expense.merchant,
          notes: expense.notes,
        }),
      );
    } catch (error) {
      console.error("Failed to queue expense for re-categorization:", error);
    }
  }

  return expense;
}