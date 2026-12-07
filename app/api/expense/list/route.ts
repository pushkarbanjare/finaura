import { NextResponse } from "next/server";
import { getUserIdFromSession } from "@/lib/auth/session";
import { AppError, handleApiError } from "@/lib/errors";
import { listExpense } from "@/services/expense.service";

export async function GET() {
  try {
    // auth
    const userId = await getUserIdFromSession();
    if (!userId) throw new AppError("Unauthorized", 401);

    // list expense logic
    const expenses = await listExpense(userId);

    return NextResponse.json({ expenses }, { status: 200 });
  } catch (error) {
  return handleApiError(error, "EXPENSE LIST ERROR");
}
}
