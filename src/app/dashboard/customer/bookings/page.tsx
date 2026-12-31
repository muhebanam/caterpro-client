"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { CalendarX2, Eye, X } from "lucide-react";
import { apiFetch, ApiError, buildQuery } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatBDT, formatDate } from "@/lib/format";
import type { Booking, PaginationMeta } from "@/lib/types";
import { DashboardPageHeader } from "@/components/dashboard/shell";
import {
  BookingStatusBadge,
  ConfirmDialog,
  EmptyState,
  Pagination,
  PaymentStatusBadge,
} from "@/components/ui";

const TABS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

function CustomerBookingsContent() {
  const searchParams = useSearchParams();
  const paymentFilter = searchParams.get("payment") ?? "";

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const load = () => {
    setLoading(true);
    apiFetch<Booking[]>(
      `/api/bookings${buildQuery({ status, paymentStatus: paymentFilter, page, limit: 8 })}`,
    )
      .then((response) => {
        setBookings(response.data);
        setMeta(response.meta ?? null);
      })
      .catch(() => toast.error("Could not load your bookings"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, paymentFilter, page]);

  async function cancelBooking() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await apiFetch(`/api/bookings/${cancelTarget.id}/cancel`, {
        method: "PATCH",
        body: { reason: "Cancelled by customer" },
      });
      toast.success("Booking request cancelled");
      setCancelTarget(null);
      load();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not cancel booking");
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div>
      <DashboardPageHeader
        title="My bookings"
        description="Requests, confirmations and payment status for every event you've planned."
        action={
          <Link href="/dashboard/customer/packages" className="btn-clay">
            New booking
          </Link>
        }
      />

      {paymentFilter === "awaiting_payment" ? (
        <p className="mb-4 rounded-xl border border-saffron-300 bg-saffron-100/70 px-4 py-3 text-xs text-saffron-600">
          Showing completed events awaiting payment.
        </p>
      ) : null}

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              setStatus(tab.value);
              setPage(1);
            }}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
              status === tab.value
                ? "border-ink bg-ink text-cream"
                : "border-ink/15 text-ink-soft hover:border-ink/40",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="skeleton h-24 rounded-xl2" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings here"
          description="When you request a catering package it will appear here with live status."
          icon={<CalendarX2 className="h-5 w-5" />}
          action={
            <Link href="/dashboard/customer/packages" className="btn-clay">
              Explore packages
            </Link>
          }
        />
      ) : (
        <>
          <div className="table-shell">
            <table>
              <thead>
                <tr>
                  <th>Package</th>
                  <th>Event</th>
                  <th>Guests</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>
                      <p className="font-semibold text-ink">{booking.packageSnapshot?.name}</p>
                      <p className="font-mono text-[10px] uppercase text-ink-muted">{booking.code}</p>
                    </td>
                    <td>
                      <p>{formatDate(booking.eventDate)}</p>
                      <p className="text-xs text-ink-muted">{booking.eventType}</p>
                    </td>
                    <td>{booking.guestCount}</td>
                    <td className="font-semibold text-ink">{formatBDT(booking.totalAmount)}</td>
                    <td>
                      <BookingStatusBadge status={booking.status} />
                    </td>
                    <td>
                      <PaymentStatusBadge status={booking.paymentStatus} />
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/dashboard/customer/bookings/${booking.id}`}
                          className="rounded-lg p-2 text-ink-muted transition hover:bg-cream-deep hover:text-ink"
                          aria-label="View booking"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        {booking.status === "pending" ? (
                          <button
                            type="button"
                            onClick={() => setCancelTarget(booking)}
                            className="rounded-lg p-2 text-clay-600 transition hover:bg-clay-50"
                            aria-label="Cancel booking"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination page={meta?.page ?? 1} totalPages={meta?.totalPages ?? 1} onChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this booking request?"
        description="The manager will no longer see this request. You can submit a new one later."
        confirmLabel="Cancel booking"
        loading={cancelling}
        onCancel={() => setCancelTarget(null)}
        onConfirm={() => void cancelBooking()}
      />
    </div>
  );
}

export default function CustomerBookingsPage() {
  return (
    <Suspense fallback={<div className="skeleton h-64 rounded-xl2" />}>
      <CustomerBookingsContent />
    </Suspense>
  );
}
