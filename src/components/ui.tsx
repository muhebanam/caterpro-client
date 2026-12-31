"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Star, X } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  BOOKING_STATUS_META,
  PAYMENT_STATUS_META,
  TRANSACTION_STATUS_META,
} from "@/lib/format";
import type { BookingStatus, PaymentStatus, Transaction } from "@/lib/types";

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("h-4 w-4 animate-spin", className)} />;
}

export function Badge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const meta = BOOKING_STATUS_META[status] ?? BOOKING_STATUS_META.pending;
  return (
    <Badge className={meta.className}>
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </Badge>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const meta = PAYMENT_STATUS_META[status] ?? PAYMENT_STATUS_META.unpaid;
  return <Badge className={meta.className}>{meta.label}</Badge>;
}

export function TransactionStatusBadge({ status }: { status: Transaction["status"] }) {
  const meta = TRANSACTION_STATUS_META[status] ?? TRANSACTION_STATUS_META.pending;
  return <Badge className={meta.className}>{meta.label}</Badge>;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" && "items-center text-center",
        action && "md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
        <h2 className="display-section">{title}</h2>
        {description ? (
          <p className="mt-4 text-[15px] leading-relaxed text-ink-muted">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "cream",
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon?: React.ReactNode;
  tone?: "cream" | "clay" | "olive" | "plum" | "ink";
}) {
  const tones: Record<string, string> = {
    cream: "bg-cream-card border-ink/10 text-ink",
    clay: "bg-clay-50 border-clay-500/20 text-clay-700",
    olive: "bg-olive-100 border-olive-500/20 text-olive-700",
    plum: "bg-plum-100 border-plum-500/20 text-plum-700",
    ink: "bg-ink text-cream border-ink",
  };

  return (
    <div className={cn("rounded-xl2 border p-5 shadow-soft", tones[tone])}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-70">{label}</p>
        {icon ? <span className="opacity-70">{icon}</span> : null}
      </div>
      <p className="mt-3 font-display text-3xl leading-none">{value}</p>
      {hint ? <p className="mt-2 text-xs opacity-70">{hint}</p> : null}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon,
  action,
}: {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl2 border border-dashed border-ink/15 bg-cream-card px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-cream-deep text-clay-600">
        {icon ?? <Star className="h-5 w-5" />}
      </div>
      <h3 className="font-display text-xl">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-ink-muted">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const widths = { sm: "max-w-md", md: "max-w-2xl", lg: "max-w-4xl" };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/50 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={cn(
              "max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-cream-card p-6 shadow-lift sm:rounded-xl2",
              widths[size],
            )}
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl">{title}</h3>
                {description ? (
                  <p className="mt-1 text-sm text-ink-muted">{description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="rounded-full p-2 text-ink-muted transition hover:bg-cream-deep hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  onConfirm,
  onCancel,
  loading,
  danger = true,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  danger?: boolean;
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} description={description} size="sm">
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" className="btn-outline" onClick={onCancel} disabled={loading}>
          Keep it
        </button>
        <button
          type="button"
          className={cn(
            "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-cream transition",
            danger ? "bg-clay-600 hover:bg-clay-700" : "bg-olive-500 hover:bg-olive-700",
          )}
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? <Spinner /> : null}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function RatingStars({
  value,
  count,
  size = "sm",
}: {
  value: number;
  count?: number;
  size?: "sm" | "md";
}) {
  const starSize = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5 text-saffron-500">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn(starSize, star <= Math.round(value) ? "fill-saffron-500" : "fill-none")}
            strokeWidth={1.6}
          />
        ))}
      </div>
      <span className="text-xs font-medium text-ink-muted">
        {value ? value.toFixed(1) : "New"}
        {typeof count === "number" ? ` (${count})` : ""}
      </span>
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1).filter(
    (item) => item === 1 || item === totalPages || Math.abs(item - page) <= 1,
  );

  return (
    <div className="mt-8 flex items-center justify-center gap-1.5">
      <button
        type="button"
        className="btn-quiet disabled:opacity-40"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
      >
        Prev
      </button>
      {pages.map((item, index) => (
        <span key={item} className="flex items-center gap-1.5">
          {index > 0 && item - pages[index - 1] > 1 ? (
            <span className="px-1 text-ink-muted">…</span>
          ) : null}
          <button
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? "page" : undefined}
            className={cn(
              "h-9 w-9 rounded-full text-sm font-semibold transition",
              item === page
                ? "bg-ink text-cream"
                : "text-ink-soft hover:bg-cream-deep hover:text-ink",
            )}
          >
            {item}
          </button>
        </span>
      ))}
      <button
        type="button"
        className="btn-quiet disabled:opacity-40"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
      >
        Next
      </button>
    </div>
  );
}

export function SmartImage({
  src,
  alt,
  className,
  wrapperClassName,
  priority,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [src]);

  return (
    <div className={cn("relative overflow-hidden bg-cream-deep", wrapperClassName)}>
      {!failed && src ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          onError={() => setFailed(true)}
          onLoad={() => setLoaded(true)}
          className={cn(
            "h-full w-full object-cover transition duration-700",
            loaded ? "opacity-100" : "opacity-0",
            className,
          )}
        />
      ) : null}
      {!loaded || failed ? (
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center bg-gradient-to-br from-cream-deep via-clay-50 to-saffron-100",
            failed ? "opacity-100" : "animate-pulse",
          )}
          aria-hidden
        >
          <span className="font-display text-3xl text-clay-600/50">CaterPro</span>
        </div>
      ) : null}
    </div>
  );
}

export function PageSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-4">
      <div className="skeleton h-8 w-1/3" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="card-surface overflow-hidden p-4">
            <div className="skeleton h-40 w-full" />
            <div className="mt-4 skeleton h-5 w-2/3" />
            <div className="mt-2 skeleton h-4 w-full" />
            <div className="mt-2 skeleton h-4 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}
