"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, LayoutDashboard, LogOut, Menu, UserRound, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useSession } from "@/lib/session";
import { Logo } from "./logo";

const links = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

const dashboardPath: Record<string, string> = {
  customer: "/dashboard/customer",
  manager: "/dashboard/manager",
  admin: "/dashboard/admin",
};

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, signOut } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-all duration-300",
        scrolled
          ? "border-ink/10 bg-cream/95 backdrop-blur-md"
          : "border-transparent bg-cream/70 backdrop-blur-sm",
      )}
    >
      <div className="container-page flex h-[76px] items-center justify-between gap-6">
        <Logo />

        <nav className="hidden items-center gap-8 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "nav-link",
                isActive(link.href) && "text-clay-600 after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:bg-clay-500",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {loading ? (
            <div className="skeleton h-9 w-24 rounded-full" />
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                className="flex items-center gap-2 rounded-full border border-ink/10 bg-cream-card py-1.5 pl-1.5 pr-3 shadow-soft transition hover:border-ink/25"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-ink text-[11px] font-bold text-cream">
                  {user.image ? (
                    <img src={user.image} alt="" className="h-full w-full object-cover" />
                  ) : (
                    user.name.slice(0, 1).toUpperCase()
                  )}
                </span>
                <span className="max-w-[120px] truncate text-sm font-semibold">
                  {user.name.split(" ")[0]}
                </span>
                <ChevronDown className={cn("h-3.5 w-3.5 text-ink-muted transition", menuOpen && "rotate-180")} />
              </button>

              <AnimatePresence>
                {menuOpen ? (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className="absolute right-0 top-12 w-56 overflow-hidden rounded-2xl border border-ink/10 bg-cream-card p-2 shadow-lift"
                    role="menu"
                  >
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-ink-muted">{user.email}</p>
                    </div>
                    <Link
                      href={dashboardPath[user.role] ?? "/dashboard"}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-cream-deep"
                      role="menuitem"
                    >
                      <LayoutDashboard className="h-4 w-4 text-clay-600" /> Dashboard
                    </Link>
                    <Link
                      href={`${dashboardPath[user.role] ?? "/dashboard"}/profile`}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-cream-deep"
                      role="menuitem"
                    >
                      <UserRound className="h-4 w-4 text-clay-600" /> Profile
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        void signOut().then(() => router.refresh());
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-clay-600 transition hover:bg-clay-50"
                      role="menuitem"
                    >
                      <LogOut className="h-4 w-4" /> Log out
                    </button>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Link href="/login" className="btn-quiet">
                Login
              </Link>
              <Link href="/register" className="btn-clay">
                Create account
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-cream-card lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-ink/10 bg-cream lg:hidden"
          >
            <div className="container-page flex flex-col gap-1 py-4">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-xl px-4 py-3 text-sm font-semibold transition",
                    isActive(link.href) ? "bg-cream-deep text-clay-600" : "hover:bg-cream-deep",
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-ink/10 pt-3">
                {user ? (
                  <>
                    <Link
                      href={dashboardPath[user.role] ?? "/dashboard"}
                      className="btn-ink col-span-2"
                    >
                      Open dashboard
                    </Link>
                    <button type="button" onClick={() => void signOut()} className="btn-outline col-span-2">
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/login" className="btn-outline">
                      Login
                    </Link>
                    <Link href="/register" className="btn-clay">
                      Register
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
