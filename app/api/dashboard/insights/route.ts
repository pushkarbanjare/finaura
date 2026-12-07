import { NextResponse } from "next/server";
import { getUserIdFromSession } from "@/lib/auth/session";
import { getInsightsData } from "@/services/dashboard.service";
import { AppError, handleApiError } from "@/lib/errors";

export async function GET(req: Request) {
  try {
    const userId = await getUserIdFromSession();
    if (!userId) throw new AppError("Unauthorized", 401);

    const { searchParams } = new URL(req.url);
    const now = new Date();
    const month = Number(searchParams.get("month") ?? now.getMonth());
    const year = Number(searchParams.get("year") ?? now.getFullYear());

    const data = await getInsightsData(userId, month, year);

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    return handleApiError(error, "INSIGHTS ERROR");
  }
}