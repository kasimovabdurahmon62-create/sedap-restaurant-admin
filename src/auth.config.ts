import type { NextAuthConfig } from "next-auth";
import type { Currency, Role, SessionUser } from "@/shared/types/domain";

export const authConfig: NextAuthConfig = {
  trustHost: true,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const customUser = user as unknown as {
          id: string;
          email: string;
          name: string;
          role: Role;
          restaurantId: string | null;
          restaurantName: string | null;
          currency: Currency;
          timezone: string;
        };
        token.userId = customUser.id;
        token.email = customUser.email;
        token.fullName = customUser.name;
        token.role = customUser.role;
        token.restaurantId = customUser.restaurantId;
        token.restaurantName = customUser.restaurantName;
        token.currency = customUser.currency;
        token.timezone = customUser.timezone;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const sessionUser = session.user as unknown as SessionUser;
        sessionUser.id = String(token.userId ?? "");
        sessionUser.email = String(token.email ?? "");
        sessionUser.fullName = String(token.fullName ?? "");
        sessionUser.role = (token.role as Role) ?? "CASHIER";
        sessionUser.restaurantId = (token.restaurantId as string | null) ?? null;
        sessionUser.restaurantName = (token.restaurantName as string | null) ?? null;
        sessionUser.currency = (token.currency as Currency) ?? "UZS";
        sessionUser.timezone = (token.timezone as string) ?? "Asia/Tashkent";
      }
      return session;
    },
  },
};
