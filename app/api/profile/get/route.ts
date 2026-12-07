import { NextResponse } from "next/server";
import { getUserIdFromSession } from "@/lib/auth/session";
import { AppError, handleApiError } from "@/lib/errors";
import { getProfile } from "@/services/profile.service";

export async function GET() {
  try {
    // auth
    const userId = await getUserIdFromSession();
    if (!userId) throw new AppError("Unauthorized", 401);

    // get profile logic
    const profile = await getProfile(userId);

    return NextResponse.json(profile, { status: 200 });
  } catch (error) {
  return handleApiError(error, "PROFILE GET ERROR");
}
}
