"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Lock, Mail, Sparkles } from "lucide-react";
import { MouseAura } from "@/shared/ui/mouse-aura";
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label } from "@/shared/ui/primitives";

const DEMO_ACCOUNTS = [
  { label: "Restaurant Admin", email: "admin@sedap.uz" },
  { label: "Cashier", email: "cashier@sedap.uz" },
  { label: "Chef", email: "chef@sedap.uz" },
  { label: "Courier", email: "courier@sedap.uz" },
  { label: "Super Admin", email: "superadmin@sedap.uz" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@sedap.uz");
  const [password, setPassword] = useState("Admin123!");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submitCredentials(targetEmail: string, targetPassword: string) {
    setError(null);
    setLoading(true);

    const res = await signIn("credentials", {
      email: targetEmail,
      password: targetPassword,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError("Invalid email or password.");
      return;
    }

    router.push("/");
    router.refresh();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submitCredentials(email, password);
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#EEF2F6] px-4 dark:bg-slate-950">
      {/* Interactive Mouse Aura */}
      <MouseAura />

      {/* Vivid Moving Ambient Auras */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-aura-float absolute -top-24 left-[12%] h-[420px] w-[420px] rounded-full bg-emerald-400/40 blur-[95px] dark:bg-[#00B074]/35" />
        <div className="animate-aura-float-reverse absolute -bottom-24 right-[10%] h-[420px] w-[420px] rounded-full bg-sky-400/35 blur-[95px] dark:bg-sky-500/30" />
        <div className="animate-aura-float absolute top-[35%] right-[35%] h-72 w-72 rounded-full bg-teal-300/30 blur-[85px]" />
      </div>

      <div className="animate-fade-up relative z-10 w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00B074] to-[#008C5C] text-2xl font-extrabold text-white shadow-aura transition-transform duration-300 hover:scale-105">
            S
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Sedap<span className="text-[#00B074]">.</span> Admin
          </h1>
          <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-[#00B074]" />
            Multi-tenant Restaurant Operations Platform
          </p>
        </div>

        <Card className="border-white/70 bg-white/80 shadow-xl backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/80">
          <CardHeader>
            <CardTitle>Sign in to your workspace</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9"
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
              <p className="mb-2.5 text-xs font-medium text-slate-500">
                1-Click Demo Sign In (password: <code>Admin123!</code>):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword("Admin123!");
                      void submitCredentials(acc.email, "Admin123!");
                    }}
                    className="rounded-xl bg-slate-100/90 px-3 py-1.5 text-[11px] font-medium text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E7F7F1] hover:text-[#008C5C] hover:shadow-sm dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300"
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
