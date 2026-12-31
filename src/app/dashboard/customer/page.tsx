"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  CircleDollarSign,
  Clock,
  Plus,
  Wallet,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { CustomerStats } from "@/lib/types";
import { DashboardPageHeader } from "@/components/dashboard/shell";
import { StatusDonut } from "@/components/dashboard/charts";
import {
  BookingStatusBadge,
  EmptyState,
  PaymentStatusBadge,
  StatCard,
} from "@/components/ui";

export default function CustomerOverviewPage() {
  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<CustomerStats>("/api/stats/customer")
      .then((response) => setStats(response.data))
      .catch(() => setError("Could not load your dashboard right now."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <div className="skeleton h-9 w-64" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="skeleton h-28 rounded-xl2" />
          ))}
        </div>
        <div className="mt-6 skeleton h-72 rounded-xl2" />
      </div>
    );
  }

  if (error || !stats) {
    return <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>;
  }

  const { summary } = stats;

  return (
    <div>
      <DashboardPageHeader
        title="Your event desk"
        description="Every request, confirmation and payment in one calm view."
        action={
          <Link href="/dashboard/customer/packages" className="btn-clay">
            <Plus className="h-4 w-4" /> New booking
          </Link>
        }
      />

      {summary.awaitingPayment > 0 ? (
        <div className="mb-5 flex flex-col gap-3 rounded-xl2 border border-saffron-300 bg-saffron-100/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Wallet className="mt-0.5 h-5 w-5 text-saffron-600" />
            <div>
              <p className="text-sm font-semibold text-saffron-600">
                {summary.awaitingPayment} completed event{summary.awaitingPayment > 1 ? "s" : ""} awaiting
                payment
              </p>
              <p className="text-xs text-saffron-600/80">
                Pay the full amount to close the booking and leave a review.
              </p>
            </div>
          </div>
          <Link href="/dashboard/customer/bookings?payment=awaiting_payment" className="btn-ink shrink-0">
            Pay now
          </Link>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total bookings"
          value={summary.totalBookings}
          hint="All requests you've submitted"
          icon={<CalendarCheck className="h-4 w-4" />}
        />
        <StatCard
          label="Pending requests"
          value={summary.pending}
          hint="Waiting for manager approval"
          tone="clay"
          icon={<Clock className="h-4 w-4" />}
        />
        <StatCard
          label="Confirmed"
          value={summary.confirmed}
          hint="Upcoming confirmed events"
          tone="olive"
          icon={<CalendarClock className="h-4 w-4" />}
        />
        <StatCard
          label="Completed events"
          value={summary.completed}
          hint="Services delivered"
          tone="plum"
          icon={<CircleDollarSign className="h-4 w-4" />}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="card-surface p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
            Total paid
          </p>
          <p className="mt-2 font-display text-4xl">{formatBDT(summary.totalPaid)}</p>
          <p className="mt-1 text-xs text-ink-muted">Only verified payments are counted.</p>
        </div>

        <div className="card-surface p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Booking status mix
            </p>
            <Link href="/dashboard/customer/bookings" className="text-xs font-semibold text-clay-600">
              View all
            </Link>
          </div>
          <StatusDonut data={stats.statusDistribution} height={210} />
        </div>
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-2xl">Recent bookings</h2>
          <Link href="/dashboard/customer/bookings" className="btn-quiet">
            All bookings <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {stats.recentBookings.length === 0 ? (
          <EmptyState
            title="No bookings yet"
            description="Explore catering packages and send your first request — it takes about two minutes."
            action={
              <Link href="/dashboard/customer/packages" className="btn-clay">
                Explore packages
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {stats.recentBookings.map((booking) => (
              <Link
                key={booking.id}
                href={`/dashboard/customer/bookings/${booking.id}`}
                className="flex flex-col gap-3 rounded-xl2 border border-ink/10 bg-cream-card p-4 transition hover:border-ink/25 hover:shadow-soft sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="hidden h-14 w-14 overflow-hidden rounded-lg sm:block">
                    {booking.packageSnapshot?.image ? (
                      <img
                        src={booking.packageSnapshot.image}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full bg-cream-deep" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{booking.packageSnapshot?.name}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {booking.eventType} · {formatDate(booking.eventDate)} · {booking.guestCount} guests
                    </p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-wide text-ink-muted">
                      {booking.code}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                  <p className="font-display text-lg">{formatBDT(booking.totalAmount)}</p>
                  <div className="flex items-center gap-2">
                    <BookingStatusBadge status={booking.status} />
                    <PaymentStatusBadge status={booking.paymentStatus} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
