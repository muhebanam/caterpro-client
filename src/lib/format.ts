import type { BookingStatus, PaymentStatus, Transaction } from "./types";

export function formatBDT(amount: number | null | undefined) {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return "৳0";
  return `৳${Math.round(amount).toLocaleString("en-US")}`;
}

export function formatPerPerson(amount: number) {
  return `${formatBDT(amount)}/person`;
}

export function formatDate(value: string | Date | null | undefined) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDateTime(value: string | Date | null | undefined) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return `${date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })} · ${date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
}

export function toDateInput(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toISOString().slice(0, 10);
}

export const BOOKING_STATUS_META: Record<
  BookingStatus,
  { label: string; className: string; dot: string }
> = {
  pending: {
    label: "Pending review",
    className: "bg-saffron-100 text-saffron-600 border-saffron-300",
    dot: "bg-saffron-500",
  },
  confirmed: {
    label: "Confirmed",
    className: "bg-olive-100 text-olive-700 border-olive-500/30",
    dot: "bg-olive-500",
  },
  preparation: {
    label: "Preparation",
    className: "bg-plum-100 text-plum-700 border-plum-500/30",
    dot: "bg-plum-500",
  },
  in_progress: {
    label: "In progress",
    className: "bg-clay-50 text-clay-600 border-clay-500/30",
    dot: "bg-clay-500",
  },
  completed: {
    label: "Completed",
    className: "bg-olive-100 text-olive-700 border-olive-500/30",
    dot: "bg-olive-500",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-500",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-ink/5 text-ink-muted border-ink/10",
    dot: "bg-ink-muted",
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  unpaid: { label: "Unpaid", className: "bg-ink/5 text-ink-muted border-ink/10" },
  awaiting_payment: {
    label: "Awaiting payment",
    className: "bg-saffron-100 text-saffron-600 border-saffron-300",
  },
  paid: { label: "Paid", className: "bg-olive-100 text-olive-700 border-olive-500/30" },
  refunded: { label: "Refunded", className: "bg-plum-100 text-plum-700 border-plum-500/30" },
};

export const TRANSACTION_STATUS_META: Record<
  Transaction["status"],
  { label: string; className: string }
> = {
  pending: { label: "Pending", className: "bg-saffron-100 text-saffron-600 border-saffron-300" },
  paid: { label: "Paid", className: "bg-olive-100 text-olive-700 border-olive-500/30" },
  failed: { label: "Failed", className: "bg-red-50 text-red-700 border-red-200" },
  refunded: { label: "Refunded", className: "bg-plum-100 text-plum-700 border-plum-500/30" },
};

export const MENU_CATEGORIES = [
  "Main Course",
  "Appetizer",
  "Dessert",
  "Beverage",
  "Rice & Bread",
  "Side Dish",
] as const;

export function groupMenuItems<T extends { category: string }>(items: T[]) {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = item.category || "Other";
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return Array.from(groups.entries());
}
