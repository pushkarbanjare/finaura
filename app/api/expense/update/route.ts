import { NextResponse } from "next/server";
import { getUserIdFromSession } from "@/lib/auth/session";
import { getClientIp, rateLimit } from "@/lib/security/rateLimit";
import { updateExpenseSchema } from "@/lib/validators/expense.schema";
import { AppError, handleApiError, RateLimitError } from "@/lib/errors";
import { updateExpense } from "@/services/expense.service";

export async function PUT(req: Request) {
  try {
    // client identification
    const ip = getClientIp(req);

    // rate limit
    const allowed = rateLimit(`expense:update:${ip}`, 20, 60_000);
    if (!allowed)
      throw new RateLimitError("Too many update requests, Try again later.");

    // auth
    const userId = await getUserIdFromSession();
    if (!userId) throw new AppError("Unauthorized", 401);

    // request parsing
    const body = updateExpenseSchema.parse(await req.json());

    // update expense logic
    const expense = await updateExpense(userId, body);

    return NextResponse.json(
      { message: "Expense updated", expense },
      { status: 200 },
    );
  } catch (error) {
  return handleApiError(error, "EXPENSE UPDATE ERROR");
}
}
