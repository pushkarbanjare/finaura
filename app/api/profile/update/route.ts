import { NextResponse } from "next/server";
import { getUserIdFromSession } from "@/lib/auth/session";
import { getClientIp, rateLimit } from "@/lib/security/rateLimit";
import { updateProfileSchema } from "@/lib/validators/profile.schema";
import { AppError, handleApiError, RateLimitError } from "@/lib/errors";
import { updateProfile } from "@/services/profile.service";

export async function PUT(req: Request) {
  try {
    // client identification
    const ip = getClientIp(req);

    // rate limit
    const allowed = rateLimit(`profile:update:${ip}`, 10, 60_000);
    if (!allowed) throw new RateLimitError("Too many profileupdates, Try again later.");

    // auth
    const userId = await getUserIdFromSession();
    if (!userId) throw new AppError("Unauthorized", 401);

    // request parsing
    const body = updateProfileSchema.parse(await req.json());

    // update profile logic
    const profile = await updateProfile(userId, body);

    return NextResponse.json(
      { message: "Profile updated", profile },
      { status: 200 },
    );
  } catch (error) {
  return handleApiError(error, "PROFILE ERROR");
}
}
