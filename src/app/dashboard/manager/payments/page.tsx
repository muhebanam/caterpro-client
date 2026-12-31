"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CreditCard, Receipt, TrendingUp, Wallet } from "lucide-react";
import { apiFetch, buildQuery } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatBDT, formatDateTime } from "@/lib/format";
import type { ManagerStats, Transaction } from "@/lib/types";
import { DashboardPageHeader } from "@/components/dashboard/shell";
import {
  EmptyState,
  StatCard,
  TransactionStatusBadge,
} from "@/components/ui";

const FILTERS = [
  { value: "", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

export default function ManagerPaymentsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<ManagerStats | null>(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      apiFetch<Transaction[]>(`/api/payments/manager${buildQuery({ status, limit: 30 })}`),
      apiFetch<ManagerStats>("/api/stats/manager"),
    ])
      .then(([paymentsResponse, statsResponse]) => {
        setTransactions(paymentsResponse.data);
        setStats(statsResponse.data);
      })
      .catch(() => toast.error("Could not load payments"))
      .finally(() => setLoading(false));
  }, [status]);

  return (
    <div>
      <DashboardPageHeader
        title="Payments & revenue"
        description="Every transaction tied to your bookings. Payment status only changes after gateway verification."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Revenue received"
          value={formatBDT(stats?.summary.revenue ?? 0)}
          hint="Verified payments only"
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <StatCard
          label="Successful transactions"
          value={stats?.summary.successfulTransactions ?? 0}
          tone="olive"
          icon={<CreditCard className="h-4 w-4" />}
        />
        <StatCard
          label="Awaiting payment"
          value={stats?.summary.awaitingPayment ?? 0}
          hint="Completed events not yet paid"
          tone="clay"
          icon={<Wallet className="h-4 w-4" />}
        />
        <StatCard
          label="Pending amount"
          value={formatBDT(stats?.summary.awaitingPaymentAmount ?? 0)}
          tone="plum"
          icon={<Receipt className="h-4 w-4" />}
        />
      </div>

      <div className="mt-6 mb-4 flex flex-wrap gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => setStatus(filter.value)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
              status === filter.value
                ? "border-ink bg-ink text-cream"
                : "border-ink/15 text-ink-soft hover:border-ink/40",
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="skeleton h-16 rounded-xl2" />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <EmptyState
          title="No transactions yet"
          description="When customers pay for completed events, transactions will appear here with gateway details."
          icon={<Receipt className="h-5 w-5" />}
        />
      ) : (
        <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Customer</th>
                <th>Booking</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.transactionId}>
                  <td className="font-mono text-[11px]">{transaction.transactionId}</td>
                  <td>{transaction.customerName || "—"}</td>
                  <td className="font-mono text-[11px]">{transaction.bookingCode}</td>
                  <td className="font-semibold text-ink">{formatBDT(transaction.amount)}</td>
                  <td>{transaction.method || transaction.provider}</td>
                  <td>
                    <TransactionStatusBadge status={transaction.status} />
                  </td>
                  <td className="whitespace-nowrap text-xs">
                    {formatDateTime(transaction.paidAt ?? transaction.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
