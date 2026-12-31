"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BadgeDollarSign,
  CalendarCheck,
  CircleDollarSign,
  Package,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { ManagerStats } from "@/lib/types";
import { DashboardPageHeader } from "@/components/dashboard/shell";
import { RevenueChart, StatusDonut } from "@/components/dashboard/charts";
import {
  BookingStatusBadge,
  EmptyState,
  PaymentStatusBadge,
  StatCard,
} from "@/components/ui";

export default function ManagerOverviewPage() {
  const [stats, setStats] = useState<ManagerStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<ManagerStats>("/api/stats/manager")
      .then((response) => setStats(response.data))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <div className="skeleton h-9 w-64" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="skeleton h-28 rounded-xl2" />
          ))}
        </div>
        <div className="mt-6 skeleton h-80 rounded-xl2" />
      </div>
    );
  }

  if (!stats) {
    return <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">Could not load your dashboard.</p>;
  }

  const { summary } = stats;

  return (
    <div>
      <DashboardPageHeader
        title="Catering command centre"
        description="Requests, confirmed events and revenue for your kitchen."
        action={
          <Link href="/dashboard/manager/packages" className="btn-clay">
            Manage packages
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
                customer payment
              </p>
              <p className="text-xs text-saffron-600/80">
                {formatBDT(summary.awaitingPaymentAmount)} pending — customers can now pay.
              </p>
            </div>
          </div>
          <Link href="/dashboard/manager/payments" className="btn-ink shrink-0">
            View payments
          </Link>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Catering packages"
          value={summary.packageCount}
          hint="Published and drafts"
          icon={<Package className="h-4 w-4" />}
        />
        <StatCard
          label="Booking requests"
          value={summary.totalRequests}
          hint={`${summary.pending} awaiting your review`}
          tone="clay"
          icon={<CalendarCheck className="h-4 w-4" />}
        />
        <StatCard
          label="Confirmed bookings"
          value={summary.confirmed}
          hint="Currently active"
          tone="olive"
          icon={<BadgeDollarSign className="h-4 w-4" />}
        />
        <StatCard
          label="Completed events"
          value={summary.completed}
          hint="Services delivered"
          tone="plum"
          icon={<CircleDollarSign className="h-4 w-4" />}
        />
        <StatCard
          label="Total revenue received"
          value={formatBDT(summary.revenue)}
          hint={`${summary.successfulTransactions} successful transactions`}
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <StatCard
          label="Awaiting payment"
          value={summary.awaitingPayment}
          hint={formatBDT(summary.awaitingPaymentAmount)}
          icon={<Wallet className="h-4 w-4" />}
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Revenue
              </p>
              <p className="mt-1 font-display text-2xl">{formatBDT(summary.revenue)}</p>
            </div>
            <span className="chip">Last 6 months</span>
          </div>
          <div className="mt-4">
            <RevenueChart data={stats.monthlyRevenue} />
          </div>
        </div>

        <div className="card-surface p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
            Booking status mix
          </p>
          <StatusDonut data={stats.statusDistribution} />
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <div className="card-surface p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
            Most booked packages
          </p>
          <div className="mt-4 space-y-3">
            {stats.popularPackages.length === 0 ? (
              <p className="text-xs text-ink-muted">No bookings yet.</p>
            ) : (
              stats.popularPackages.map((item, index) => (
                <div key={item._id} className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-cream-deep font-display text-sm text-clay-600">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item._id}</p>
                    <p className="text-[11px] text-ink-muted">
                      {item.bookings} booking{item.bookings > 1 ? "s" : ""} · {formatBDT(item.revenue)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Recent requests
            </p>
            <Link href="/dashboard/manager/bookings" className="text-xs font-semibold text-clay-600">
              Open queue
            </Link>
          </div>

          <div className="mt-4 space-y-2">
            {stats.recentBookings.length === 0 ? (
              <EmptyState
                title="No requests yet"
                description="Publish a package and share your profile to start receiving event requests."
              />
            ) : (
              stats.recentBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex flex-col gap-2 rounded-xl border border-ink/10 p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold">{booking.customerName}</p>
                    <p className="text-xs text-ink-muted">
                      {booking.packageSnapshot?.name} · {formatDate(booking.eventDate)} ·{" "}
                      {booking.guestCount} guests
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <BookingStatusBadge status={booking.status} />
                    <PaymentStatusBadge status={booking.paymentStatus} />
                  </div>
                </div>
              ))
            )}
          </div>

          <Link
            href="/dashboard/manager/bookings"
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-clay-600"
          >
            View all requests <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
