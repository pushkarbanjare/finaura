import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "./lib/auth/jwt";

export default function proxy(req: NextRequest) {
  // retrieve session from cookies to check auth status
  const session = req.cookies.get("session")?.value;
  const { pathname } = req.nextUrl;

  // api pass
  if (pathname.startsWith("/api")) return NextResponse.next();

  // route classfication
  const isPublic = pathname === "/" || pathname.startsWith("/auth");
  const isValidSession = session ? verifyToken(session) !== null : false;

  // protection logic
  if (!isValidSession && !isPublic) return NextResponse.redirect(new URL("/auth", req.url));
  if (isValidSession && pathname.startsWith("/auth")) return NextResponse.redirect(new URL("/dashboard", req.url));

  return NextResponse.next();
}

// matcher config
export const config = {
  matcher: ["/((?!_next|favicon.ico).*)"],
};
