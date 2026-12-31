"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarCheck,
  CalendarDays,
  CreditCard,
  FolderTree,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Menu,
  Receipt,
  Store,
  UserRound,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useSession } from "@/lib/session";
import type { Role } from "@/lib/types";
import { Logo } from "../layout/logo";

type NavItem = { href: string; label: string; icon: React.ReactNode; exact?: boolean };

const NAV: Record<Role, NavItem[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" />, exact: true },
    { href: "/dashboard/customer/packages", label: "Explore packages", icon: <UtensilsCrossed className="h-4 w-4" /> },
    { href: "/dashboard/customer/bookings", label: "My bookings", icon: <CalendarCheck className="h-4 w-4" /> },
    { href: "/dashboard/customer/profile", label: "Profile", icon: <UserRound className="h-4 w-4" /> },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" />, exact: true },
    { href: "/dashboard/manager/packages", label: "My packages", icon: <UtensilsCrossed className="h-4 w-4" /> },
    { href: "/dashboard/manager/bookings", label: "Booking requests", icon: <CalendarCheck className="h-4 w-4" /> },
    { href: "/dashboard/manager/events", label: "Confirmed events", icon: <CalendarDays className="h-4 w-4" /> },
    { href: "/dashboard/manager/payments", label: "Payments", icon: <CreditCard className="h-4 w-4" /> },
    { href: "/dashboard/manager/profile", label: "Business profile", icon: <UserRound className="h-4 w-4" /> },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" />, exact: true },
    { href: "/dashboard/admin/managers", label: "Managers", icon: <Store className="h-4 w-4" /> },
    { href: "/dashboard/admin/customers", label: "Customers", icon: <Users className="h-4 w-4" /> },
    { href: "/dashboard/admin/packages", label: "Packages", icon: <UtensilsCrossed className="h-4 w-4" /> },
    { href: "/dashboard/admin/categories", label: "Categories", icon: <FolderTree className="h-4 w-4" /> },
    { href: "/dashboard/admin/bookings", label: "All bookings", icon: <ListOrdered className="h-4 w-4" /> },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: <Receipt className="h-4 w-4" /> },
  ],
};

const ROLE_LABEL: Record<Role, string> = {
  customer: "Customer workspace",
  manager: "Catering manager",
  admin: "Platform admin",
};

export function DashboardShell({
  role,
  children,
}: {
  role: Role;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, signOut } = useSession();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const items = NAV[role];

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-6">
        <Logo />
      </div>

      <div className="mt-7 px-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-muted">
          {ROLE_LABEL[role]}
        </p>
      </div>

      <nav className="mt-3 flex-1 space-y-1 px-3">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
              isActive(item)
                ? "bg-ink text-cream shadow-soft"
                : "text-ink-soft hover:bg-cream-deep hover:text-ink",
            )}
          >
            {item.icon}
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="m-3 rounded-xl2 border border-ink/10 bg-cream p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-clay-500 text-sm font-bold text-cream">
            {user?.image ? (
              <img src={user.image} alt="" className="h-full w-full object-cover" />
            ) : (
              (user?.name ?? "C").slice(0, 1).toUpperCase()
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user?.name ?? "CaterPro user"}</p>
            <p className="truncate text-[11px] capitalize text-ink-muted">{role}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void signOut()}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-ink/10 bg-cream-card px-3 py-2 text-xs font-semibold text-ink-soft transition hover:border-clay-500/40 hover:text-clay-600"
        >
          <LogOut className="h-3.5 w-3.5" /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] border-r border-ink/10 bg-cream-card lg:block">
        {sidebar}
      </aside>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-[70] bg-ink/50 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.aside
              className="h-full w-[280px] bg-cream-card shadow-lift"
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 300, damping: 32 }}
              onClick={(event) => event.stopPropagation()}
            >
              {sidebar}
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="lg:pl-[260px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ink/10 bg-cream/90 px-5 backdrop-blur-md lg:px-8">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 bg-cream-card lg:hidden"
            aria-label="Open dashboard menu"
          >
            <Menu className="h-4 w-4" />
          </button>
          <div className="hidden items-center gap-2 text-xs text-ink-muted lg:flex">
            <span className="font-semibold uppercase tracking-[0.16em]">{ROLE_LABEL[role]}</span>
            <span className="text-ink/20">/</span>
            <span>CaterPro</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/" className="text-xs font-semibold text-ink-muted transition hover:text-clay-600">
              View site
            </Link>
            <span className="hidden h-8 w-px bg-ink/10 sm:block" />
            <span className="hidden text-xs font-medium text-ink-soft sm:block">{user?.email}</span>
          </div>
        </header>

        <main className="min-h-[calc(100vh-4rem)] px-5 py-7 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

export function DashboardPageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-3xl">{title}</h1>
        {description ? <p className="mt-1.5 text-sm text-ink-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
