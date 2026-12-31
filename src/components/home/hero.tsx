"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Sparkles, Star } from "lucide-react";

const stats = [
  { value: "5", label: "Event categories" },
  { value: "100%", label: "Menus published up front" },
  { value: "0", label: "Advance payment required" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute -right-40 top-10 h-[520px] w-[520px] rounded-full bg-saffron-100/70 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full border border-clay-500/15"
        aria-hidden
      />

      <div className="container-page relative grid gap-14 pb-20 pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:pb-28 lg:pt-20">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="eyebrow"
          >
            Catering, without the phone tag
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.6 }}
            className="display-hero mt-6"
          >
            Food your guests will
            <span className="relative mx-2 inline-block italic text-clay-600">
              still talk about
              <svg
                viewBox="0 0 240 12"
                className="absolute -bottom-1 left-0 h-2.5 w-full text-saffron-500"
                aria-hidden
                preserveAspectRatio="none"
              >
                <path
                  d="M2 8c40-6 90-7 130-4 30 2 60 3 106-1"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            next season.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16, duration: 0.55 }}
            className="mt-7 max-w-xl text-[15px] leading-relaxed text-ink-soft"
          >
            Compare verified catering houses, read every menu item before you commit, and request the
            date in minutes. CaterPro keeps pricing per person and upfront — you pay the full amount
            only after the event is served.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24, duration: 0.55 }}
            className="mt-8 flex flex-col gap-3 sm:flex-row"
          >
            <Link href="/packages" className="btn-clay group">
              Explore catering services
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <Link href="/become-a-partner" className="btn-outline">
              Become a catering partner
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-ink/10 pt-6"
          >
            {stats.map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-3xl text-ink">{stat.value}</p>
                <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted">
                  {stat.label}
                </p>
              </div>
            ))}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative mx-auto w-full max-w-[520px]"
        >
          <div className="arch relative aspect-[4/5] border border-ink/10 shadow-lift">
            <img
              src="https://images.pexels.com/photos/587741/pexels-photo-587741.jpeg?auto=compress&cs=tinysrgb&w=1200"
              alt="A long table set for a celebration with plated dishes"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/45 via-ink/5 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-cream">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-cream/70">
                Featured this week
              </p>
              <p className="mt-2 font-display text-2xl">Royal Wedding Feast</p>
              <p className="mt-1 text-xs text-cream/80">
                Kacchi biryani, shahi roast & a live dessert counter
              </p>
            </div>
          </div>

          <div className="ticket absolute -left-4 top-8 w-[190px] p-4 shadow-lift sm:-left-8">
            <div className="flex items-center justify-between">
              <span className="stamp">Verified</span>
              <Star className="h-3.5 w-3.5 fill-saffron-500 text-saffron-500" />
            </div>
            <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
              Per person
            </p>
            <p className="font-display text-2xl">৳1,250</p>
            <div className="my-3 rule-dashed h-px" />
            <p className="text-[11px] leading-relaxed text-ink-muted">
              Fixed price. No quotation surprises, no negotiation.
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="absolute -bottom-5 right-0 flex items-center gap-2 rounded-full border border-ink/10 bg-cream-card px-4 py-2.5 shadow-soft sm:-right-6"
          >
            <BadgeCheck className="h-4 w-4 text-olive-500" />
            <span className="text-xs font-semibold">Pay after your event is served</span>
          </motion.div>

          <div className="absolute -right-3 -top-3 hidden h-20 w-20 items-center justify-center rounded-full bg-ink text-center text-[10px] font-semibold uppercase leading-tight tracking-[0.1em] text-cream sm:flex">
            <span>
              Since
              <br />
              <span className="font-display text-lg normal-case tracking-normal">2026</span>
            </span>
          </div>
        </motion.div>
      </div>

      <div className="container-page">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl2 border border-ink/10 bg-cream-card px-6 py-4 shadow-soft">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
            <Sparkles className="h-4 w-4 text-clay-500" /> Built for hosts, not paperwork
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink-muted">
            <span>Transparent per-person pricing</span>
            <span className="hidden h-3 w-px bg-ink/15 sm:block" />
            <span>Every menu item listed</span>
            <span className="hidden h-3 w-px bg-ink/15 sm:block" />
            <span>Manager confirms availability</span>
          </div>
        </div>
      </div>
    </section>
  );
}
