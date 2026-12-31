"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarCheck,
  CircleDollarSign,
  Package,
  Store,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { AdminStats } from "@/lib/types";
import { DashboardPageHeader } from "@/components/dashboard/shell";
import { RevenueChart, StatusDonut } from "@/components/dashboard/charts";
import { StatCard } from "@/components/ui";

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<AdminStats>("/api/stats/admin")
      .then((response) => setStats(response.data))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <div className="skeleton h-9 w-64" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="skeleton h-28 rounded-xl2" />
          ))}
        </div>
        <div className="mt-6 skeleton h-80 rounded-xl2" />
      </div>
    );
  }

  if (!stats) {
    return <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">Could not load platform stats.</p>;
  }

  const { summary } = stats;

  return (
    <div>
      <DashboardPageHeader
        title="Platform overview"
        description="Users, packages, bookings and money moving through CaterPro."
        action={
          <Link href="/dashboard/admin/managers" className="btn-clay">
            Review applications
          </Link>
        }
      />

      {summary.pendingApplications > 0 ? (
        <div className="mb-5 flex flex-col gap-3 rounded-xl2 border border-saffron-300 bg-saffron-100/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-saffron-600">
            {summary.pendingApplications} catering partner application
            {summary.pendingApplications > 1 ? "s" : ""} waiting for review
          </p>
          <Link href="/dashboard/admin/managers" className="btn-ink shrink-0">
            Open review queue
          </Link>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Customers"
          value={summary.customers}
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          label="Catering managers"
          value={summary.managers}
          tone="olive"
          icon={<Store className="h-4 w-4" />}
        />
        <StatCard
          label="Published packages"
          value={summary.packages}
          tone="clay"
          icon={<Package className="h-4 w-4" />}
        />
        <StatCard
          label="Total bookings"
          value={summary.totalBookings}
          tone="plum"
          icon={<CalendarCheck className="h-4 w-4" />}
        />
        <StatCard
          label="Completed events"
          value={summary.completedEvents}
          icon={<UserCheck className="h-4 w-4" />}
        />
        <StatCard
          label="Pending bookings"
          value={summary.pendingBookings}
          icon={<CalendarCheck className="h-4 w-4" />}
        />
        <StatCard
          label="Platform revenue"
          value={formatBDT(summary.revenue)}
          hint={`${summary.successfulTransactions} successful transactions`}
          tone="ink"
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <StatCard
          label="Successful transactions"
          value={summary.successfulTransactions}
          icon={<CircleDollarSign className="h-4 w-4" />}
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Monthly revenue
            </p>
            <span className="chip">Last 6 months</span>
          </div>
          <div className="mt-4">
            <RevenueChart data={stats.monthlyRevenue} height={280} />
          </div>
        </div>
        <div className="card-surface p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
            Booking status mix
          </p>
          <StatusDonut data={stats.statusDistribution} height={280} />
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Most booked packages
            </p>
            <Link href="/dashboard/admin/packages" className="text-xs font-semibold text-clay-600">
              Manage
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {stats.popularPackages.length === 0 ? (
              <p className="text-xs text-ink-muted">No bookings yet.</p>
            ) : (
              stats.popularPackages.map((item, index) => (
                <div key={item._id} className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cream-deep font-display text-sm">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item._id}</p>
                    <p className="text-[11px] text-ink-muted">
                      {item.bookings} bookings · {formatBDT(item.revenue)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card-surface p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
            Packages by category
          </p>
          <div className="mt-4 space-y-3">
            {stats.categoryDistribution.map((category) => {
              const max = Math.max(...stats.categoryDistribution.map((row) => row.packages), 1);
              return (
                <div key={category._id}>
                  <div className="flex items-center justify-between text-xs">
                    <span>{category.name}</span>
                    <span className="text-ink-muted">{category.packages}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-cream-deep">
                    <div
                      className="h-full rounded-full bg-clay-500"
                      style={{ width: `${(category.packages / max) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <Link
            href="/dashboard/admin/categories"
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-clay-600"
          >
            Manage categories <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
