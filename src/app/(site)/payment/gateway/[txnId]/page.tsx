"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { CreditCard, Loader2, Lock, ShieldCheck } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { Transaction } from "@/lib/types";

export default function MockGatewayPage() {
  const params = useParams<{ txnId: string }>();
  const router = useRouter();
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<"pay" | "fail" | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<Transaction>(`/api/payments/${params.txnId}`)
      .then((response) => setTransaction(response.data))
      .catch((requestError) =>
        setError(requestError instanceof ApiError ? requestError.message : "Transaction not found"),
      )
      .finally(() => setLoading(false));
  }, [params.txnId]);

  async function handle(action: "pay" | "fail") {
    setProcessing(action);
    try {
      const response = await apiFetch<{ message?: string }>(
        `/api/payments/mock/${params.txnId}/${action}`,
        { method: "POST", body: {} },
      );
      toast.success(response.message ?? "Payment simulated");
      router.push(
        action === "pay"
          ? `/payment/success?txn=${params.txnId}`
          : `/payment/failed?txn=${params.txnId}`,
      );
    } catch (requestError) {
      const message = requestError instanceof ApiError ? requestError.message : "Simulation failed";
      toast.error(message);
      setError(message);
    } finally {
      setProcessing(null);
    }
  }

  if (loading) {
    return (
      <div className="container-page flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-clay-500" />
      </div>
    );
  }

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-14">
      <div className="w-full max-w-md overflow-hidden rounded-xl2 border border-ink/10 bg-cream-card shadow-lift">
        <div className="flex items-center justify-between bg-ink px-6 py-4 text-cream">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-saffron-500" />
            <p className="text-sm font-semibold">CaterPro Sandbox Gateway</p>
          </div>
          <Lock className="h-3.5 w-3.5 text-cream/50" />
        </div>

        <div className="p-6">
          {error ? (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">{error}</p>
          ) : transaction ? (
            <>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                Amount payable
              </p>
              <p className="mt-1 font-display text-4xl">{formatBDT(transaction.amount)}</p>
              <div className="mt-4 space-y-2 rounded-xl bg-cream p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-ink-muted">Booking</span>
                  <span className="font-semibold">{transaction.bookingCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Transaction</span>
                  <span className="font-mono text-[11px]">{transaction.transactionId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Status</span>
                  <span className="font-semibold capitalize">{transaction.status}</span>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-saffron-300 bg-saffron-100/70 p-3 text-[11px] leading-relaxed text-saffron-600">
                This is the built-in simulator used when SSLCommerz credentials are not configured. In
                production, this screen is replaced by the SSLCommerz hosted checkout.
              </div>

              <div className="mt-5 space-y-2">
                <button
                  type="button"
                  onClick={() => void handle("pay")}
                  className="btn-clay w-full"
                  disabled={processing !== null || transaction.status !== "pending"}
                >
                  {processing === "pay" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Pay ৳{transaction.amount.toLocaleString("en-US")} (simulate success)
                </button>
                <button
                  type="button"
                  onClick={() => void handle("fail")}
                  className="btn-outline w-full"
                  disabled={processing !== null || transaction.status !== "pending"}
                >
                  {processing === "fail" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Simulate failed payment
                </button>
              </div>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-ink-muted">
                <ShieldCheck className="h-3 w-3 text-olive-500" />
                Payment status only changes after server-side verification
              </p>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
