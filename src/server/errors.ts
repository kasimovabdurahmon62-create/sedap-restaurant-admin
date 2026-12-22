import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError } from "@/server/domain-errors";

export * from "@/server/domain-errors";

export function handleApiError(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: error.message,
        ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
      },
      { status: error.status }
    );
  }

  if (error instanceof ZodError) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of error.issues) {
      const key = issue.path.join(".") || "_root";
      fieldErrors[key] = fieldErrors[key] ?? [];
      fieldErrors[key].push(issue.message);
    }
    return NextResponse.json(
      {
        error: error.issues[0]?.message || "Validation failed",
        fieldErrors,
      },
      { status: 422 }
    );
  }

  console.error("[api-error]", error);
  return NextResponse.json(
    { error: "Internal server error" },
    { status: 500 }
  );
}
