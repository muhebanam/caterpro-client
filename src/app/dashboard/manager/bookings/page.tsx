"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CalendarDays, Check, Eye, MapPin, Users, X } from "lucide-react";
import { apiFetch, ApiError, buildQuery } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatBDT, formatDate } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { DashboardPageHeader } from "@/components/dashboard/shell";
import {
  BookingStatusBadge,
  ConfirmDialog,
  EmptyState,
  PaymentStatusBadge,
  Spinner,
} from "@/components/ui";

const TABS = [
  { value: "pending", label: "Awaiting review" },
  { value: "confirmed", label: "Confirmed" },
  { value: "rejected", label: "Rejected" },
  { value: "", label: "All requests" },
];

export default function ManagerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [status, setStatus] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Booking | null>(null);
  const [action, setAction] = useState<{ booking: Booking; type: "confirmed" | "rejected" } | null>(null);
  const [note, setNote] = useState("");
  const [working, setWorking] = useState(false);

  const load = () => {
    setLoading(true);
    apiFetch<Booking[]>(`/api/bookings${buildQuery({ status, limit: 30 })}`)
      .then((response) => setBookings(response.data))
      .catch(() => toast.error("Could not load booking requests"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function applyStatus() {
    if (!action) return;
    setWorking(true);
    try {
      await apiFetch(`/api/bookings/${action.booking.id}/status`, {
        method: "PATCH",
        body: { status: action.type, note: note || undefined },
      });
      toast.success(action.type === "confirmed" ? "Booking confirmed" : "Request rejected");
      setAction(null);
      setNote("");
      setSelected(null);
      load();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not update booking");
    } finally {
      setWorking(false);
    }
  }

  return (
    <div>
      <DashboardPageHeader
        title="Booking requests"
        description="Review event details and accept only the dates your kitchen can serve well."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setStatus(tab.value)}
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
          title="Nothing in this queue"
          description="New customer requests will appear here. Keep your packages published to stay visible."
          icon={<CalendarDays className="h-5 w-5" />}
        />
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="flex flex-col gap-4 rounded-xl2 border border-ink/10 bg-cream-card p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <div className="hidden h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-cream-deep sm:block">
                  {booking.packageSnapshot?.image ? (
                    <img
                      src={booking.packageSnapshot.image}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold">{booking.customerName}</p>
                    <BookingStatusBadge status={booking.status} />
                    <PaymentStatusBadge status={booking.paymentStatus} />
                  </div>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {booking.packageSnapshot?.name} · {booking.eventType}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3 w-3" /> {formatDate(booking.eventDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3 w-3" /> {booking.guestCount} guests
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {booking.eventLocation}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                <div className="text-right">
                  <p className="font-display text-lg">{formatBDT(booking.totalAmount)}</p>
                  <p className="text-[10px] uppercase tracking-[0.1em] text-ink-muted">{booking.code}</p>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" className="btn-quiet" onClick={() => setSelected(booking)}>
                    <Eye className="h-3.5 w-3.5" /> Details
                  </button>
                  {booking.status === "pending" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setAction({ booking, type: "confirmed" });
                          setNote("");
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-olive-500 px-3.5 py-2 text-xs font-semibold text-cream transition hover:bg-olive-700"
                      >
                        <Check className="h-3.5 w-3.5" /> Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAction({ booking, type: "rejected" });
                          setNote("");
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-clay-500/40 px-3.5 py-2 text-xs font-semibold text-clay-600 transition hover:bg-clay-50"
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </button>
                    </>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected ? (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div
            className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-xl2 bg-cream-card p-6 shadow-lift"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                  {selected.code}
                </p>
                <h3 className="mt-1 font-display text-2xl">{selected.packageSnapshot?.name}</h3>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="btn-quiet" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-muted">Customer</span>
                <span className="font-medium">{selected.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Contact</span>
                <span className="font-medium">{selected.customerPhone || selected.customerEmail}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Event</span>
                <span className="font-medium">{selected.eventType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Date</span>
                <span className="font-medium">{formatDate(selected.eventDate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Location</span>
                <span className="max-w-[60%] text-right font-medium">{selected.eventLocation}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Guests</span>
                <span className="font-medium">{selected.guestCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Price per person</span>
                <span className="font-medium">{formatBDT(selected.packageSnapshot?.pricePerPerson ?? 0)}</span>
              </div>
              <div className="flex justify-between border-t border-ink/10 pt-3">
                <span className="text-ink-muted">Total amount</span>
                <span className="font-display text-xl">{formatBDT(selected.totalAmount)}</span>
              </div>
            </div>

            {selected.specialInstructions ? (
              <div className="mt-4 rounded-xl bg-cream p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                  Special instructions
                </p>
                <p className="mt-1 text-sm text-ink-soft">{selected.specialInstructions}</p>
              </div>
            ) : null}

            <div className="mt-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Included menu
              </p>
              <ul className="mt-2 space-y-1 text-sm text-ink-soft">
                {selected.packageSnapshot?.menuItems?.map((item) => (
                  <li key={item.name}>· {item.name}</li>
                ))}
              </ul>
            </div>

            {selected.status === "pending" ? (
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  className="btn-ink flex-1"
                  onClick={() => setAction({ booking: selected, type: "confirmed" })}
                >
                  Accept booking
                </button>
                <button
                  type="button"
                  className="btn-outline flex-1"
                  onClick={() => setAction({ booking: selected, type: "rejected" })}
                >
                  Reject
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(action)}
        title={action?.type === "confirmed" ? "Confirm this booking?" : "Reject this request?"}
        description={
          action?.type === "confirmed"
            ? "The customer will see the booking as confirmed. No payment is collected now."
            : "The customer will be notified. Add a short reason if the date or guest count doesn't fit."
        }
        confirmLabel={action?.type === "confirmed" ? "Confirm booking" : "Reject request"}
        danger={action?.type !== "confirmed"}
        loading={working}
        onCancel={() => {
          setAction(null);
          setNote("");
        }}
        onConfirm={() => void applyStatus()}
      />

      {action ? (
        <div className="fixed inset-0 z-[85] flex items-center justify-center bg-ink/40 p-4" onClick={() => setAction(null)}>
          <div className="w-full max-w-sm rounded-xl2 bg-cream-card p-5 shadow-lift" onClick={(event) => event.stopPropagation()}>
            <p className="text-sm font-semibold">
              {action.type === "confirmed" ? "Note for the customer (optional)" : "Reason (optional)"}
            </p>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={3}
              className="field-input mt-2 resize-none"
              placeholder={
                action.type === "confirmed"
                  ? "Setup will begin at 4pm."
                  : "We're fully booked for that date."
              }
            />
            <div className="mt-3 flex justify-end gap-2">
              <button type="button" className="btn-quiet" onClick={() => setAction(null)}>
                Back
              </button>
              <button type="button" className="btn-clay" onClick={() => void applyStatus()} disabled={working}>
                {working ? <Spinner /> : null}
                {action.type === "confirmed" ? "Confirm" : "Reject"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
