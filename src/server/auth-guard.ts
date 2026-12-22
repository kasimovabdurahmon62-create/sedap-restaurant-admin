import { auth } from "@/auth";
import { UnauthorizedError } from "@/server/domain-errors";
import type { SessionUser } from "@/shared/types/domain";

export * from "@/server/tenant-policy";

export async function requireSession(): Promise<SessionUser> {
  const session = await auth();
  const user = session?.user as unknown as SessionUser | undefined;
  if (!user || !user.id) {
    throw new UnauthorizedError();
  }
  return user;
}
