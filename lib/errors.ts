import { NextResponse } from "next/server";
import { ZodError } from "zod";

// base error
export class AppError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

// auth specialized error
export class AuthError extends AppError {
  constructor(message: string = "Invalid email or password") {
    super(message, 400);
  }
}

// ratelimit specialized error
export class RateLimitError extends AppError {
  constructor(message: string = "Too many requests") {
    super(message, 429);
  }
}

// shared route error handler
export function handleApiError(error: unknown, context: string) {
  if (error instanceof ZodError) {
    return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
  }
  if (error instanceof AppError) {
    return NextResponse.json({ error: error.message }, { status: error.statusCode });
  }
  console.error(`${context}:`, error);
  return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
}