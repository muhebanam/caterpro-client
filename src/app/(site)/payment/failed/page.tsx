"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle } from "lucide-react";

function PaymentFailedContent() {
  const searchParams = useSearchParams();
  const cancelled = searchParams.get("cancelled") === "true";

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-14">
      <div className="w-full max-w-lg rounded-xl2 border border-ink/10 bg-cream-card p-8 text-center shadow-soft">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-clay-50 text-clay-600">
          <AlertTriangle className="h-8 w-8" />
        </span>
        <h1 className="mt-5 font-display text-3xl">
          {cancelled ? "Payment cancelled" : "Payment didn't complete"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {cancelled
            ? "You closed the gateway before paying. Nothing has been charged."
            : "The transaction was not successful, so your booking is still awaiting payment. You can try again from your bookings page."}
        </p>
        <div className="mt-6 rounded-xl bg-cream p-4 text-xs text-ink-muted">
          If money left your account, it will be reversed automatically by the gateway within 5–7 working
          days. Your booking status has not changed.
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/dashboard/customer/bookings" className="btn-clay">
            Back to my bookings
          </Link>
          <Link href="/contact" className="btn-outline">
            Contact support
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentFailedPage() {
  return (
    <Suspense fallback={<div className="container-page py-20 text-sm text-ink-muted">Loading…</div>}>
      <PaymentFailedContent />
    </Suspense>
  );
}
