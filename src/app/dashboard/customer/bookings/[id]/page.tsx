"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  Loader2,
  MapPin,
  MessageSquare,
  Receipt,
  ShieldCheck,
  Star,
  Users,
  XCircle,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { formatBDT, formatDate, formatDateTime, groupMenuItems } from "@/lib/format";
import type { Booking, Review, Transaction } from "@/lib/types";
import { DashboardPageHeader } from "@/components/dashboard/shell";
import {
  BookingStatusBadge,
  ConfirmDialog,
  EmptyState,
  PaymentStatusBadge,
  Spinner,
  TransactionStatusBadge,
} from "@/components/ui";

const TIMELINE_LABELS: Record<string, string> = {
  pending: "Request submitted",
  confirmed: "Manager confirmed",
  preparation: "Preparation started",
  in_progress: "Service in progress",
  completed: "Event completed",
  rejected: "Request rejected",
  cancelled: "Booking cancelled",
};

export default function CustomerBookingDetailPage() {
  const params = useParams<{ id: string }>();
  const bookingId = String(params.id);

  const [booking, setBooking] = useState<Booking | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [review, setReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [paying, setPaying] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([
      apiFetch<Booking>(`/api/bookings/${bookingId}`),
      apiFetch<Transaction[]>("/api/payments/mine?limit=48").catch(() => ({ data: [] as Transaction[] })),
      apiFetch<Review[]>("/api/reviews/mine").catch(() => ({ data: [] as Review[] })),
    ])
      .then(([bookingResponse, paymentsResponse, reviewsResponse]) => {
        setBooking(bookingResponse.data);
        setTransactions(
          (paymentsResponse.data ?? []).filter(
            (transaction) => String(transaction.bookingId) === bookingId,
          ),
        );
        setReview(
          (reviewsResponse.data ?? []).find((item) => String(item.bookingId) === bookingId) ?? null,
        );
      })
      .catch((error) => {
        if (error instanceof ApiError && error.status === 404) setNotFound(true);
        else toast.error("Could not load this booking");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingId]);

  async function handlePayment() {
    if (!booking) return;
    setPaying(true);
    try {
      const response = await apiFetch<{ gatewayUrl: string }>("/api/payments/initiate", {
        method: "POST",
        body: { bookingId: booking.id },
      });
      window.location.href = response.data.gatewayUrl;
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not start payment");
      setPaying(false);
    }
  }

  async function handleCancel() {
    if (!booking) return;
    setCancelling(true);
    try {
      await apiFetch(`/api/bookings/${booking.id}/cancel`, {
        method: "PATCH",
        body: { reason: "Cancelled by customer" },
      });
      toast.success("Booking cancelled");
      setConfirmCancel(false);
      load();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not cancel booking");
    } finally {
      setCancelling(false);
    }
  }

  async function submitReview(event: React.FormEvent) {
    event.preventDefault();
    if (!booking) return;
    setSubmittingReview(true);
    try {
      await apiFetch("/api/reviews", {
        method: "POST",
        body: { bookingId: booking.id, rating, comment },
      });
      toast.success("Thanks for reviewing this catering service");
      load();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not submit review");
    } finally {
      setSubmittingReview(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-9 w-52" />
        <div className="skeleton h-64 rounded-xl2" />
      </div>
    );
  }

  if (notFound || !booking) {
    return (
      <EmptyState
        title="Booking not found"
        description="This booking may have been removed, or it belongs to another account."
        action={
          <Link href="/dashboard/customer/bookings" className="btn-clay">
            Back to my bookings
          </Link>
        }
      />
    );
  }

  const snapshot = booking.packageSnapshot;
  const menuGroups = snapshot?.menuItems ? groupMenuItems(snapshot.menuItems) : [];

  return (
    <div>
      <Link href="/dashboard/customer/bookings" className="btn-quiet mb-3 pl-0">
        <ArrowLeft className="h-3.5 w-3.5" /> All bookings
      </Link>

      <DashboardPageHeader
        title={snapshot?.name ?? "Catering booking"}
        description={`${booking.code} · booked ${formatDate(booking.createdAt)}`}
        action={
          <div className="flex items-center gap-2">
            <BookingStatusBadge status={booking.status} />
            <PaymentStatusBadge status={booking.paymentStatus} />
          </div>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <div className="card-surface overflow-hidden">
            {snapshot?.image ? (
              <img src={snapshot.image} alt={snapshot.name} className="h-48 w-full object-cover" />
            ) : null}
            <div className="p-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                <span className="chip">{snapshot?.categoryName}</span>
                <span className="chip">{snapshot?.managerBusinessName || "CaterPro partner"}</span>
                <span className="chip">{booking.guestCount} guests</span>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-2.5">
                  <CalendarDays className="mt-0.5 h-4 w-4 text-clay-500" />
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                      Event date
                    </p>
                    <p className="text-sm font-semibold">{formatDate(booking.eventDate)}</p>
                    <p className="text-xs text-ink-muted">{booking.eventType}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 text-clay-500" />
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                      Location
                    </p>
                    <p className="text-sm font-semibold">{booking.eventLocation}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Users className="mt-0.5 h-4 w-4 text-clay-500" />
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                      Guest count
                    </p>
                    <p className="text-sm font-semibold">{booking.guestCount} guests</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CreditCard className="mt-0.5 h-4 w-4 text-clay-500" />
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                      Price per person
                    </p>
                    <p className="text-sm font-semibold">{formatBDT(snapshot?.pricePerPerson ?? 0)}</p>
                  </div>
                </div>
              </div>

              {booking.specialInstructions ? (
                <div className="mt-4 rounded-xl bg-cream p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                    Special instructions
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                    {booking.specialInstructions}
                  </p>
                </div>
              ) : null}

              {booking.rejectionReason ? (
                <div className="mt-4 rounded-xl bg-red-50 p-4 text-xs text-red-700">
                  Rejection note: {booking.rejectionReason}
                </div>
              ) : null}
            </div>
          </div>

          <div className="card-surface p-5">
            <h2 className="font-display text-xl">Included menu</h2>
            <div className="mt-3 space-y-4">
              {menuGroups.map(([category, items]) => (
                <div key={category}>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-clay-600">
                    {category}
                  </p>
                  <ul className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                    {items.map((item) => (
                      <li key={item.name} className="text-sm text-ink-soft">
                        · {item.name}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface p-5">
            <h2 className="font-display text-xl">Event progress</h2>
            <ol className="mt-4 space-y-4">
              {booking.statusHistory.map((entry, index) => (
                <li key={`${entry.status}-${index}`} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span
                      className={`mt-1 h-2.5 w-2.5 rounded-full ${
                        index === booking.statusHistory.length - 1 ? "bg-clay-500" : "bg-olive-500"
                      }`}
                    />
                    {index < booking.statusHistory.length - 1 ? (
                      <span className="mt-1 h-full w-px flex-1 bg-ink/10" />
                    ) : null}
                  </div>
                  <div className="pb-3">
                    <p className="text-sm font-semibold">
                      {TIMELINE_LABELS[entry.status] ?? entry.status}
                    </p>
                    <p className="text-xs text-ink-muted">{formatDateTime(entry.at)}</p>
                    {entry.note ? (
                      <p className="mt-0.5 text-xs text-ink-muted">“{entry.note}”</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="space-y-5">
          <div className="card-surface p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
              Total booking amount
            </p>
            <p className="mt-1 font-display text-4xl">{formatBDT(booking.totalAmount)}</p>
            <p className="mt-1 text-xs text-ink-muted">
              {formatBDT(snapshot?.pricePerPerson ?? 0)} × {booking.guestCount} guests · calculated by
              CaterPro
            </p>

            <div className="my-4 rule-dashed h-px" />

            {booking.paymentStatus === "paid" ? (
              <div className="rounded-xl bg-olive-100 p-4 text-xs text-olive-700">
                <ShieldCheck className="mb-1 h-4 w-4" />
                Payment completed. Thank you — your booking is closed.
              </div>
            ) : booking.canPay ? (
              <>
                <button
                  type="button"
                  onClick={() => void handlePayment()}
                  className="btn-clay w-full"
                  disabled={paying}
                >
                  {paying ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
                  Pay {formatBDT(booking.totalAmount)}
                </button>
                <p className="mt-2 text-center text-[11px] text-ink-muted">
                  Secure gateway · full amount in one payment
                </p>
              </>
            ) : (
              <div className="rounded-xl bg-cream p-4 text-xs leading-relaxed text-ink-muted">
                Payment unlocks automatically when the catering manager marks your event as completed.
              </div>
            )}

            {booking.status === "pending" ? (
              <button
                type="button"
                onClick={() => setConfirmCancel(true)}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-clay-500/30 px-4 py-2.5 text-xs font-semibold text-clay-600 transition hover:bg-clay-50"
              >
                <XCircle className="h-3.5 w-3.5" /> Cancel request
              </button>
            ) : null}
          </div>

          <div className="card-surface p-5">
            <div className="flex items-center gap-2">
              <Receipt className="h-4 w-4 text-clay-500" />
              <h2 className="font-display text-lg">Payment history</h2>
            </div>
            {transactions.length === 0 ? (
              <p className="mt-3 text-xs text-ink-muted">No payment attempts yet.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {transactions.map((transaction) => (
                  <div
                    key={transaction.transactionId}
                    className="rounded-lg border border-ink/10 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px]">{transaction.transactionId}</span>
                      <TransactionStatusBadge status={transaction.status} />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-ink-muted">
                      <span>{formatBDT(transaction.amount)}</span>
                      <span>{formatDateTime(transaction.paidAt ?? transaction.createdAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {booking.status === "completed" && booking.paymentStatus === "paid" ? (
            <div className="card-surface p-5">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-clay-500" />
                <h2 className="font-display text-lg">Your review</h2>
              </div>

              {review ? (
                <div className="mt-3 rounded-xl bg-cream p-4">
                  <div className="flex items-center gap-1 text-saffron-500">
                    {Array.from({ length: review.rating }).map((_, index) => (
                      <Star key={index} className="h-3.5 w-3.5 fill-saffron-500" />
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-ink-soft">{review.comment || "No comment left."}</p>
                </div>
              ) : (
                <form onSubmit={submitReview} className="mt-3 space-y-3">
                  <div>
                    <label className="field-label" htmlFor="rating">
                      Rating
                    </label>
                    <select
                      id="rating"
                      value={rating}
                      onChange={(event) => setRating(Number(event.target.value))}
                      className="field-input"
                    >
                      {[5, 4, 3, 2, 1].map((value) => (
                        <option key={value} value={value}>
                          {value} star{value > 1 ? "s" : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="field-label" htmlFor="review-comment">
                      Comment
                    </label>
                    <textarea
                      id="review-comment"
                      rows={3}
                      value={comment}
                      onChange={(event) => setComment(event.target.value)}
                      className="field-input resize-none"
                      placeholder="How was the food, service and punctuality?"
                    />
                  </div>
                  <button type="submit" className="btn-ink w-full" disabled={submittingReview}>
                    {submittingReview ? <Spinner /> : null}
                    Publish review
                  </button>
                </form>
              )}
            </div>
          ) : null}
        </div>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        title="Cancel this booking request?"
        description="The manager will no longer see this request. You can book another package at any time."
        confirmLabel="Cancel booking"
        loading={cancelling}
        onCancel={() => setConfirmCancel(false)}
        onConfirm={() => void handleCancel()}
      />
    </div>
  );
}
