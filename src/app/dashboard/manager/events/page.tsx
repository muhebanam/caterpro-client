"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatBDT, formatDate } from "@/lib/format";
import type { Booking, BookingStatus } from "@/lib/types";
import { DashboardPageHeader } from "@/components/dashboard/shell";
import { BookingStatusBadge, ConfirmDialog, EmptyState, Spinner } from "@/components/ui";

const FLOW: BookingStatus[] = ["confirmed", "preparation", "in_progress", "completed"];

const NEXT_ACTION: Partial<Record<BookingStatus, { next: BookingStatus; label: string }>> = {
  confirmed: { next: "preparation", label: "Start preparation" },
  preparation: { next: "in_progress", label: "Mark service in progress" },
  in_progress: { next: "completed", label: "Mark event completed" },
};

const FLOW_LABEL: Record<string, string> = {
  confirmed: "Confirmed",
  preparation: "Preparation",
  in_progress: "In progress",
  completed: "Completed",
};

export default function ManagerEventsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState<{ booking: Booking; next: BookingStatus } | null>(null);
  const [working, setWorking] = useState(false);

  const load = () => {
    setLoading(true);
    apiFetch<Booking[]>("/api/bookings?limit=50")
      .then((response) => setBookings(response.data))
      .catch(() => toast.error("Could not load events"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const active = useMemo(
    () => bookings.filter((booking) => ["confirmed", "preparation", "in_progress"].includes(booking.status)),
    [bookings],
  );
  const completed = useMemo(
    () => bookings.filter((booking) => booking.status === "completed"),
    [bookings],
  );

  async function advance() {
    if (!pending) return;
    setWorking(true);
    try {
      await apiFetch(`/api/bookings/${pending.booking.id}/status`, {
        method: "PATCH",
        body: {
          status: pending.next,
          note:
            pending.next === "completed"
              ? "Service completed — payment unlocked for the customer"
              : undefined,
        },
      });
      toast.success(`Event moved to ${FLOW_LABEL[pending.next]}`);
      setPending(null);
      load();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not update event");
    } finally {
      setWorking(false);
    }
  }

  function EventCard({ booking }: { booking: Booking }) {
    const stepIndex = FLOW.indexOf(booking.status);
    const nextAction = NEXT_ACTION[booking.status];

    return (
      <div className="rounded-xl2 border border-ink/10 bg-cream-card p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">{booking.customerName}</p>
            <p className="text-xs text-ink-muted">
              {booking.packageSnapshot?.name} · {booking.code}
            </p>
          </div>
          <BookingStatusBadge status={booking.status} />
        </div>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="h-3 w-3" /> {formatDate(booking.eventDate)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="h-3 w-3" /> {booking.guestCount} guests
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3" /> {booking.eventLocation}
          </span>
          <span className="ml-auto font-semibold text-ink">{formatBDT(booking.totalAmount)}</span>
        </div>

        <div className="mt-4">
          <div className="flex items-center gap-1">
            {FLOW.map((step, index) => (
              <div key={step} className="flex flex-1 items-center gap-1">
                <span
                  className={cn(
                    "h-1.5 flex-1 rounded-full",
                    index <= stepIndex ? "bg-olive-500" : "bg-ink/10",
                  )}
                />
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex justify-between text-[9px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
            {FLOW.map((step) => (
              <span key={step}>{FLOW_LABEL[step]}</span>
            ))}
          </div>
        </div>

        {nextAction ? (
          <button
            type="button"
            className="btn-ink mt-4 w-full text-xs"
            onClick={() => setPending({ booking, next: nextAction.next })}
          >
            {nextAction.label}
          </button>
        ) : booking.status === "completed" ? (
          <p className="mt-4 text-center text-[11px] text-ink-muted">
            Completed · payment status: {booking.paymentStatus.replace("_", " ")}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div>
      <DashboardPageHeader
        title="Confirmed events"
        description="Move each event through preparation, service and completion. Completing unlocks customer payment."
      />

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="skeleton h-56 rounded-xl2" />
          ))}
        </div>
      ) : active.length === 0 && completed.length === 0 ? (
        <EmptyState
          title="No confirmed events yet"
          description="Accept a pending request in the booking queue and it will appear here for event tracking."
          icon={<CalendarDays className="h-5 w-5" />}
        />
      ) : (
        <>
          <section>
            <h2 className="mb-3 font-display text-xl">Upcoming &amp; ongoing</h2>
            {active.length === 0 ? (
              <p className="rounded-xl2 border border-dashed border-ink/15 bg-cream-card px-4 py-6 text-sm text-ink-muted">
                No active events right now.
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {active.map((booking) => (
                  <EventCard key={booking.id} booking={booking} />
                ))}
              </div>
            )}
          </section>

          <section className="mt-8">
            <h2 className="mb-3 font-display text-xl">Completed</h2>
            {completed.length === 0 ? (
              <p className="rounded-xl2 border border-dashed border-ink/15 bg-cream-card px-4 py-6 text-sm text-ink-muted">
                Completed events will be listed here.
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {completed.map((booking) => (
                  <EventCard key={booking.id} booking={booking} />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <ConfirmDialog
        open={Boolean(pending)}
        title={
          pending?.next === "completed"
            ? "Mark this event as completed?"
            : `Move event to ${pending ? FLOW_LABEL[pending.next] : ""}?`
        }
        description={
          pending?.next === "completed"
            ? "This unlocks the customer's full payment option. Only do this after the service has been delivered."
            : "Both you and the customer will see the updated event progress."
        }
        confirmLabel={pending?.next === "completed" ? "Complete event" : "Update progress"}
        danger={false}
        loading={working}
        onCancel={() => setPending(null)}
        onConfirm={() => void advance()}
      />

      {working ? (
        <div className="fixed bottom-6 right-6 flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-xs text-cream shadow-lift">
          <Spinner /> Updating event…
        </div>
      ) : null}
    </div>
  );
}
