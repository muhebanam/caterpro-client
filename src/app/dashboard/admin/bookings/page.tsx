"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Eye, Filter, Search, X } from "lucide-react";
import { apiFetch, buildQuery } from "@/lib/api";
import { formatBDT, formatDate, formatDateTime } from "@/lib/format";
import type { Booking, PaginationMeta, User } from "@/lib/types";
import { DashboardPageHeader } from "@/components/dashboard/shell";
import {
  BookingStatusBadge,
  EmptyState,
  Pagination,
  PaymentStatusBadge,
} from "@/components/ui";

const STATUSES = [
  "",
  "pending",
  "confirmed",
  "preparation",
  "in_progress",
  "completed",
  "rejected",
  "cancelled",
];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [managers, setManagers] = useState<User[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [managerId, setManagerId] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Booking | null>(null);

  useEffect(() => {
    const handle = setTimeout(() => setDebounced(search), 400);
    return () => clearTimeout(handle);
  }, [search]);

  useEffect(() => {
    apiFetch<User[]>("/api/admin/managers")
      .then((response) => setManagers(response.data))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    setLoading(true);
    apiFetch<Booking[]>(
      `/api/bookings${buildQuery({
        q: debounced,
        status,
        paymentStatus,
        managerId,
        eventDateFrom: dateFrom,
        eventDateTo: dateTo,
        page,
        limit: 12,
      })}`,
    )
      .then((response) => {
        setBookings(response.data);
        setMeta(response.meta ?? null);
      })
      .catch(() => toast.error("Could not load bookings"))
      .finally(() => setLoading(false));
  }, [debounced, status, paymentStatus, managerId, dateFrom, dateTo, page]);

  useEffect(() => {
    setPage(1);
  }, [debounced, status, paymentStatus, managerId, dateFrom, dateTo]);

  function clearFilters() {
    setSearch("");
    setDebounced("");
    setStatus("");
    setPaymentStatus("");
    setManagerId("");
    setDateFrom("");
    setDateTo("");
  }

  const hasFilters = Boolean(debounced || status || paymentStatus || managerId || dateFrom || dateTo);

  return (
    <div>
      <DashboardPageHeader
        title="All bookings"
        description="Every booking on the platform, with manager, payment and event filters."
      />

      <div className="card-surface mb-4 space-y-3 p-4">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by customer name or booking code…"
              className="field-input pl-11"
              aria-label="Search bookings"
            />
          </div>
          <select
            value={managerId}
            onChange={(event) => setManagerId(event.target.value)}
            className="field-input lg:w-56"
            aria-label="Filter by manager"
          >
            <option value="">All managers</option>
            {managers.map((manager) => (
              <option key={manager.id} value={manager.id}>
                {manager.businessName || manager.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="field-input"
            aria-label="Filter by booking status"
          >
            <option value="">Any booking status</option>
            {STATUSES.filter(Boolean).map((item) => (
              <option key={item} value={item}>
                {item.replace(/_/g, " ")}
              </option>
            ))}
          </select>
          <select
            value={paymentStatus}
            onChange={(event) => setPaymentStatus(event.target.value)}
            className="field-input"
            aria-label="Filter by payment status"
          >
            <option value="">Any payment status</option>
            <option value="unpaid">Unpaid</option>
            <option value="awaiting_payment">Awaiting payment</option>
            <option value="paid">Paid</option>
            <option value="refunded">Refunded</option>
          </select>
          <input
            type="date"
            value={dateFrom}
            onChange={(event) => setDateFrom(event.target.value)}
            className="field-input"
            aria-label="Event date from"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(event) => setDateTo(event.target.value)}
            className="field-input"
            aria-label="Event date to"
          />
        </div>

        {hasFilters ? (
          <button type="button" onClick={clearFilters} className="btn-quiet text-clay-600">
            <X className="h-3.5 w-3.5" /> Clear filters
          </button>
        ) : null}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="skeleton h-16 rounded-xl2" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings match"
          description="Try removing a filter or searching a different customer name."
          icon={<Filter className="h-5 w-5" />}
        />
      ) : (
        <>
          <div className="table-shell">
            <table>
              <thead>
                <tr>
                  <th>Booking</th>
                  <th>Customer</th>
                  <th>Event</th>
                  <th>Guests</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th className="text-right">View</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>
                      <p className="font-mono text-[11px]">{booking.code}</p>
                      <p className="max-w-[180px] truncate text-xs text-ink-muted">
                        {booking.packageSnapshot?.name}
                      </p>
                    </td>
                    <td>
                      <p className="font-medium">{booking.customerName}</p>
                      <p className="text-[11px] text-ink-muted">{booking.customerEmail}</p>
                    </td>
                    <td>
                      <p className="text-xs">{formatDate(booking.eventDate)}</p>
                      <p className="text-[11px] text-ink-muted">{booking.eventType}</p>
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
                      <div className="flex justify-end">
                        <button type="button" className="btn-quiet" onClick={() => setSelected(booking)}>
                          <Eye className="h-4 w-4" />
                        </button>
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

      {selected ? (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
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

            <div className="mt-3 flex flex-wrap gap-2">
              <BookingStatusBadge status={selected.status} />
              <PaymentStatusBadge status={selected.paymentStatus} />
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-ink-muted">Customer</span>
                <span className="text-right font-medium">{selected.customerName}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-ink-muted">Contact</span>
                <span className="text-right font-medium">
                  {selected.customerPhone || selected.customerEmail}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-ink-muted">Event</span>
                <span className="text-right font-medium">{selected.eventType}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-ink-muted">Date</span>
                <span className="text-right font-medium">{formatDate(selected.eventDate)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-ink-muted">Location</span>
                <span className="text-right font-medium">{selected.eventLocation}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-ink-muted">Guests</span>
                <span className="text-right font-medium">{selected.guestCount}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-ink-muted">Total</span>
                <span className="text-right font-display text-lg">{formatBDT(selected.totalAmount)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-ink-muted">Created</span>
                <span className="text-right text-xs">{formatDateTime(selected.createdAt)}</span>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-cream p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Status timeline
              </p>
              <ul className="mt-2 space-y-1.5 text-xs">
                {selected.statusHistory.map((entry, index) => (
                  <li key={index} className="flex justify-between gap-3">
                    <span className="capitalize">{entry.status.replace(/_/g, " ")}</span>
                    <span className="text-ink-muted">{formatDateTime(entry.at)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
