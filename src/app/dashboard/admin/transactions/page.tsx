"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CreditCard, Receipt, TrendingUp, Wallet } from "lucide-react";
import { apiFetch, buildQuery } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatBDT, formatDateTime } from "@/lib/format";
import type { AdminStats, Transaction } from "@/lib/types";
import { DashboardPageHeader } from "@/components/dashboard/shell";
import {
  EmptyState,
  StatCard,
  TransactionStatusBadge,
} from "@/components/ui";

const FILTERS = [
  { value: "", label: "All" },
  { value: "paid", label: "Successful" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      apiFetch<Transaction[]>(`/api/payments/manager${buildQuery({ status, limit: 40 })}`),
      apiFetch<AdminStats>("/api/stats/admin"),
    ])
      .then(([paymentsResponse, statsResponse]) => {
        setTransactions(paymentsResponse.data);
        setStats(statsResponse.data);
      })
      .catch(() => toast.error("Could not load transactions"))
      .finally(() => setLoading(false));
  }, [status]);

  const pendingAmount = transactions
    .filter((transaction) => transaction.status === "pending")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  return (
    <div>
      <DashboardPageHeader
        title="Transactions"
        description="Monitor every payment attempt across the platform — successful, pending, failed and refunded."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Platform revenue"
          value={formatBDT(stats?.summary.revenue ?? 0)}
          hint="Verified successful payments"
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <StatCard
          label="Successful transactions"
          value={stats?.summary.successfulTransactions ?? 0}
          tone="olive"
          icon={<CreditCard className="h-4 w-4" />}
        />
        <StatCard
          label="Pending in this view"
          value={formatBDT(pendingAmount)}
          hint="Not yet verified by gateway"
          tone="clay"
          icon={<Wallet className="h-4 w-4" />}
        />
        <StatCard
          label="Rows loaded"
          value={transactions.length}
          hint="Latest 40 matching transactions"
          tone="plum"
          icon={<Receipt className="h-4 w-4" />}
        />
      </div>

      <div className="mb-4 mt-6 flex flex-wrap gap-2">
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
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="skeleton h-14 rounded-xl2" />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <EmptyState
          title="No transactions"
          description="Payments will appear here as customers settle completed events."
          icon={<Receipt className="h-5 w-5" />}
        />
      ) : (
        <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Customer</th>
                <th>Manager</th>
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
                  <td className="font-mono text-[10px] text-ink-muted">
                    {transaction.managerId.slice(-6)}
                  </td>
                  <td className="font-mono text-[11px]">{transaction.bookingCode}</td>
                  <td className="font-semibold text-ink">{formatBDT(transaction.amount)}</td>
                  <td className="text-xs">{transaction.method || transaction.provider}</td>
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
