import { NextResponse } from "next/server";
import { getUserIdFromSession } from "@/lib/auth/session";
import { getClientIp, rateLimit } from "@/lib/security/rateLimit";
import { deleteExpense } from "@/services/expense.service";
import { AppError, handleApiError, RateLimitError } from "@/lib/errors";

export async function DELETE(req: Request) {
  try {
    // client identification
    const ip = getClientIp(req);

    // rate limit
    const allowed = rateLimit(`expense:delete:${ip}`, 20, 60_000);
    if (!allowed)
      throw new RateLimitError("Too many delete requests, Try again later.");

    // auth
    const userId = await getUserIdFromSession();
    if (!userId) throw new AppError("Unauthorized", 401);

    // expense parsing
    const { expenseId } = await req.json();
    if (!expenseId) {
      return NextResponse.json(
        { error: "ExpenseId is required" },
        { status: 400 },
      );
    }

    // delete expense logic
    await deleteExpense(userId, expenseId);

    return NextResponse.json({ message: "Expense deleted" }, { status: 200 });
  } catch (error) {
  return handleApiError(error, "DELETE EXPENSE ERROR");
}
}
