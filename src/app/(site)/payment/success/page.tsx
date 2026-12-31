"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDateTime } from "@/lib/format";
import type { Transaction } from "@/lib/types";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const txnId = searchParams.get("txn");
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!txnId) {
      setLoading(false);
      setFailed(true);
      return;
    }

    apiFetch<Transaction>(`/api/payments/${txnId}`)
      .then((response) => setTransaction(response.data))
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, [txnId]);

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-14">
      <div className="w-full max-w-lg rounded-xl2 border border-ink/10 bg-cream-card p-8 text-center shadow-soft">
        {loading ? (
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-clay-500" />
        ) : failed ? (
          <>
            <p className="font-display text-2xl">We couldn&apos;t find that payment</p>
            <p className="mt-2 text-sm text-ink-muted">
              The reference is missing or the transaction belongs to another account.
            </p>
            <Link href="/dashboard/customer/bookings" className="btn-clay mt-6">
              Go to my bookings
            </Link>
          </>
        ) : transaction?.status === "paid" ? (
          <>
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-olive-100 text-olive-500">
              <CheckCircle2 className="h-8 w-8" />
            </span>
            <h1 className="mt-5 font-display text-3xl">Payment confirmed</h1>
            <p className="mt-2 text-sm text-ink-muted">
              Booking {transaction.bookingCode} is now marked as paid. A receipt is available in your
              dashboard.
            </p>
            <div className="mt-6 space-y-2 rounded-xl bg-cream p-4 text-left text-xs">
              <div className="flex justify-between">
                <span className="text-ink-muted">Amount</span>
                <span className="font-semibold">{formatBDT(transaction.amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Transaction</span>
                <span className="font-mono text-[11px]">{transaction.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Paid at</span>
                <span>{formatDateTime(transaction.paidAt ?? transaction.createdAt)}</span>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link href={`/dashboard/customer/bookings/${transaction.bookingId}`} className="btn-clay">
                View booking
              </Link>
              <Link href="/packages" className="btn-outline">
                Browse packages
              </Link>
            </div>
          </>
        ) : (
          <>
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-clay-500" />
            <h1 className="mt-5 font-display text-2xl">Payment is being verified</h1>
            <p className="mt-2 text-sm text-ink-muted">
              The gateway hasn&apos;t confirmed this transaction yet. Refresh in a moment — the status
              updates only after server-side validation.
            </p>
            <button type="button" className="btn-outline mt-6" onClick={() => window.location.reload()}>
              Refresh status
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="container-page py-20 text-sm text-ink-muted">Loading…</div>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
