import { NextResponse } from "next/server";
import { getUserIdFromSession } from "@/lib/auth/session";
import { getClientIp, rateLimit } from "@/lib/security/rateLimit";
import { addExpenseSchema } from "@/lib/validators/expense.schema";
import { addExpense } from "@/services/expense.service";
import { AppError, handleApiError, RateLimitError } from "@/lib/errors";

export async function POST(req: Request) {
  try {
    // client identification
    const ip = getClientIp(req);

    // rate limit
    const allowed = rateLimit(`expense:add:${ip}`, 30, 60_000);
    if (!allowed)
      throw new RateLimitError("Too many add requests, Try again later.");

    // auth
    const userId = await getUserIdFromSession();
    if (!userId) throw new AppError("Unauthorized", 401);

    // expense parsing
    const body = addExpenseSchema.parse(await req.json());

    // add expense logic
    const newExpense = await addExpense(userId, body);

    return NextResponse.json(
      { message: "Expense added", expense: newExpense },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error, "ADD EXPENSE ERROR");
  }
}
