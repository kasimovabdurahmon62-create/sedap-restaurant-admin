"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Wallet as WalletIcon } from "lucide-react";
import { apiRequest, ApiError } from "@/shared/lib/api-client";
import { formatCurrency, formatDateTime } from "@/shared/lib/format";
import type {
  Currency,
  PaymentProvider,
  SessionUser,
  TransactionStatus,
  TransactionType,
} from "@/shared/types/domain";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
} from "@/shared/ui/primitives";

interface WalletTx {
  id: string;
  type: TransactionType;
  amount: number;
  provider: PaymentProvider;
  status: TransactionStatus;
  note: string;
  createdAt: string;
  order?: { id: string; orderNumber: string } | null;
}

interface WalletResponse {
  wallet: {
    id: string;
    balance: number;
    currency: Currency;
    transactions: WalletTx[];
  };
  providers: Array<{ provider: PaymentProvider; isLiveEnabled: boolean }>;
}

export function WalletView({ user }: { user: SessionUser }) {
  const [data, setData] = useState<WalletResponse | null>(null);
  const [amount, setAmount] = useState("");
  const [provider, setProvider] = useState<PaymentProvider>("INTERNAL");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const timezone = user.timezone ?? "Asia/Tashkent";

  const loadWallet = useCallback(async () => {
    const res = await apiRequest<WalletResponse>("/api/wallet");
    setData(res);
  }, []);

  useEffect(() => {
    loadWallet().catch((e) => setError(e.message));
  }, [loadWallet]);

  async function handlePayout(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    try {
      await apiRequest("/api/wallet/transactions", {
        method: "POST",
        body: JSON.stringify({
          amount: Number(amount),
          provider,
          note: note || "Manual payout",
        }),
      });
      setAmount("");
      setNote("");
      await loadWallet();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      }
    }
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-slate-400">
          {error || "Loading wallet..."}
        </CardContent>
      </Card>
    );
  }

  const currency = data.wallet.currency;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Wallet & Financials</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Internal restaurant ledger credited automatically when orders reach Delivered.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="relative overflow-hidden bg-gradient-to-br from-[#00B074] via-[#00A36B] to-[#008256] text-white shadow-aura">
          <div className="animate-shimmer pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/25 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-8 left-6 h-24 w-24 rounded-full bg-emerald-200/25 blur-xl" />
          <CardContent className="relative space-y-4 p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider opacity-85">
                Available Balance
              </span>
              <WalletIcon className="h-5 w-5 opacity-90" />
            </div>
            <div className="text-3xl font-bold">
              {formatCurrency(data.wallet.balance, currency)}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-2">
              {data.providers.map((p) => (
                <span
                  key={p.provider}
                  className="rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-medium"
                >
                  {p.provider}: {p.isLiveEnabled ? "Active" : "v2 Ready"}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Record Payout / Debit</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePayout} className="grid gap-3 sm:grid-cols-4">
              <div className="space-y-1">
                <Label>Amount ({currency})</Label>
                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="50000"
                  required
                />
                {fieldErrors.amount && (
                  <p className="text-xs text-rose-600">{fieldErrors.amount[0]}</p>
                )}
              </div>
              <div className="space-y-1">
                <Label>Provider</Label>
                <Select
                  value={provider}
                  onChange={(e) => setProvider(e.target.value as PaymentProvider)}
                >
                  <option value="INTERNAL">INTERNAL (Active)</option>
                  <option value="PAYME">PAYME (v2 adapter)</option>
                  <option value="CLICK">CLICK (v2 adapter)</option>
                  <option value="STRIPE">STRIPE (v2 adapter)</option>
                </Select>
                {fieldErrors.provider && (
                  <p className="text-xs text-rose-600">{fieldErrors.provider[0]}</p>
                )}
              </div>
              <div className="space-y-1">
                <Label>Note</Label>
                <Input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Owner withdrawal"
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" className="w-full">
                  Submit Debit
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transaction Ledger</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs text-slate-500 dark:border-slate-800">
                  <th className="py-2.5">Type</th>
                  <th className="py-2.5">Note / Order</th>
                  <th className="py-2.5">Provider</th>
                  <th className="py-2.5">Amount</th>
                  <th className="py-2.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.wallet.transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-3">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        {tx.type === "CREDIT" ? (
                          <ArrowDownLeft className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4 text-rose-500" />
                        )}
                        {tx.type}
                      </span>
                    </td>
                    <td className="py-3">
                      <div>{tx.note}</div>
                      {tx.order && (
                        <div className="text-xs text-[#00B074]">{tx.order.orderNumber}</div>
                      )}
                    </td>
                    <td className="py-3">
                      <Badge tone="neutral">{tx.provider}</Badge>
                    </td>
                    <td
                      className={`py-3 font-semibold ${
                        tx.type === "CREDIT" ? "text-emerald-600" : "text-rose-600"
                      }`}
                    >
                      {tx.type === "CREDIT" ? "+" : "-"}
                      {formatCurrency(tx.amount, currency)}
                    </td>
                    <td className="py-3 text-xs text-slate-500">
                      {formatDateTime(tx.createdAt, timezone)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
