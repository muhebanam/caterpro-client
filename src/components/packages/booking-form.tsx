"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CalendarDays, Loader2, ShieldCheck } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { useSession } from "@/lib/session";
import type { Booking, CateringPackage } from "@/lib/types";
import { Modal } from "@/components/ui";

const EVENT_TYPES = [
  "Wedding Reception",
  "Wedding Ceremony",
  "Corporate Lunch",
  "Corporate Meeting",
  "Birthday Party",
  "Anniversary",
  "Family Gathering",
  "Outdoor Event",
  "Other",
];

export function BookingForm({
  pkg,
  open,
  onClose,
  initialGuests,
}: {
  pkg: CateringPackage;
  open: boolean;
  onClose: () => void;
  initialGuests?: number;
}) {
  const router = useRouter();
  const { user, loading: sessionLoading } = useSession();

  const [eventType, setEventType] = useState("Wedding Reception");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [guestCount, setGuestCount] = useState(initialGuests ?? pkg.minGuests);
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [instructions, setInstructions] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const minDate = useMemo(() => {
    const date = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    return date.toISOString().slice(0, 10);
  }, []);

  const total = pkg.pricePerPerson * (Number(guestCount) || 0);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    if (!user) {
      toast.info("Please sign in to request this package.");
      onClose();
      router.push(`/login?next=/packages/${pkg.id}`);
      return;
    }

    if (Number(guestCount) < pkg.minGuests) {
      setError(`This package requires at least ${pkg.minGuests} guests.`);
      return;
    }
    if (!eventDate) {
      setError("Choose your event date.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiFetch<Booking>("/api/bookings", {
        method: "POST",
        body: {
          packageId: pkg.id,
          eventType,
          eventDate: new Date(eventDate).toISOString(),
          eventLocation,
          guestCount: Number(guestCount),
          specialInstructions: instructions,
          customerPhone: phone,
        },
      });

      toast.success(response.message ?? "Booking request submitted");
      onClose();
      router.push(`/dashboard/customer/bookings/${response.data.id}`);
    } catch (requestError) {
      const message =
        requestError instanceof ApiError ? requestError.message : "Could not submit your request.";
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Request ${pkg.name}`}
      description="No payment now. The catering manager reviews availability first."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="event-type">
              Event type
            </label>
            <select
              id="event-type"
              value={eventType}
              onChange={(event) => setEventType(event.target.value)}
              className="field-input"
            >
              {EVENT_TYPES.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="field-label" htmlFor="event-date">
              Event date
            </label>
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                id="event-date"
                type="date"
                min={minDate}
                value={eventDate}
                onChange={(event) => setEventDate(event.target.value)}
                className="field-input"
                required
              />
            </div>
          </div>
        </div>

        <div>
          <label className="field-label" htmlFor="event-location">
            Event location
          </label>
          <input
            id="event-location"
            value={eventLocation}
            onChange={(event) => setEventLocation(event.target.value)}
            placeholder="Venue name, area, city"
            className="field-input"
            required
            minLength={5}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="guest-count">
              Guest count
            </label>
            <input
              id="guest-count"
              type="number"
              min={pkg.minGuests}
              max={pkg.maxGuests ?? 20000}
              value={guestCount}
              onChange={(event) => setGuestCount(Number(event.target.value))}
              className="field-input"
              required
            />
            <p className="mt-1 text-[11px] text-ink-muted">Minimum {pkg.minGuests} guests</p>
          </div>

          <div>
            <label className="field-label" htmlFor="phone">
              Contact number
            </label>
            <input
              id="phone"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+880 1XXX XXXXXX"
              className="field-input"
              required
              minLength={6}
            />
          </div>
        </div>

        <div>
          <label className="field-label" htmlFor="instructions">
            Special instructions <span className="normal-case tracking-normal">(optional)</span>
          </label>
          <textarea
            id="instructions"
            value={instructions}
            onChange={(event) => setInstructions(event.target.value)}
            rows={3}
            placeholder="Dietary needs, serving time, venue access notes…"
            className="field-input resize-none"
          />
        </div>

        {!sessionLoading && !user ? (
          <p className="rounded-xl bg-saffron-100 px-4 py-3 text-xs text-saffron-600">
            You&apos;ll be asked to sign in before this request is sent.
          </p>
        ) : null}

        {error ? (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">{error}</p>
        ) : null}

        <div className="rounded-xl2 border border-ink/10 bg-cream p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>
              {formatBDT(pkg.pricePerPerson)} × {guestCount || 0} guests
            </span>
            <span>Calculated by CaterPro</span>
          </div>
          <div className="mt-1 flex items-end justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
              Total amount
            </p>
            <p className="font-display text-3xl">{formatBDT(total)}</p>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-ink-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-olive-500" />
            Pay the full amount only after the event is completed.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" className="btn-outline" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn-clay" disabled={submitting || sessionLoading}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Submit booking request
          </button>
        </div>
      </form>
    </Modal>
  );
}
