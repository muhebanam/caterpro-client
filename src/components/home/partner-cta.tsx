"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { SmartImage } from "@/components/ui";

const perks = [
  "Publish unlimited packages with full menus",
  "See every booking request in one queue",
  "Track revenue and awaiting payments",
  "No commission games — fixed package pricing",
];

export function PartnerCta() {
  return (
    <section className="container-page pb-24">
      <div className="relative overflow-hidden rounded-[28px] bg-ink text-cream">
        <div className="grid gap-0 lg:grid-cols-2">
          <div className="relative p-8 sm:p-12">
            <div
              className="pointer-events-none absolute -left-16 top-0 h-64 w-64 rounded-full bg-clay-500/20 blur-3xl"
              aria-hidden
            />
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-saffron-500">
              For catering businesses
            </p>
            <h2 className="mt-4 font-display text-3xl leading-tight text-cream sm:text-[2.6rem]">
              Fill your calendar, not your inbox.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-cream/65">
              Join CaterPro as a verified partner. Manage packages and menus, accept requests that fit
              your capacity, and get paid after the event — with every transaction logged.
            </p>

            <ul className="mt-7 space-y-3">
              {perks.map((perk) => (
                <li key={perk} className="flex items-start gap-2.5 text-sm text-cream/80">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-saffron-500" />
                  {perk}
                </li>
              ))}
            </ul>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/become-a-partner"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-saffron-500 px-6 py-3 text-sm font-semibold text-ink transition hover:bg-saffron-300"
              >
                Apply as a partner <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-full border border-cream/25 px-6 py-3 text-sm font-semibold text-cream transition hover:border-cream hover:bg-cream hover:text-ink"
              >
                Talk to the team
              </Link>
            </div>
          </div>

          <div className="relative min-h-[280px]">
            <SmartImage
              src="https://images.pexels.com/photos/2306281/pexels-photo-2306281.jpeg?auto=compress&cs=tinysrgb&w=1200"
              alt="Catering team preparing a long event table"
              wrapperClassName="absolute inset-0"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/20 to-transparent lg:bg-gradient-to-r" />
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="absolute bottom-6 right-6 max-w-[220px] rounded-xl2 border border-cream/15 bg-ink/80 p-4 backdrop-blur"
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/50">
                Partner snapshot
              </p>
              <p className="mt-2 font-display text-2xl text-cream">৳1.2M+</p>
              <p className="text-[11px] text-cream/60">
                Catering revenue tracked across the platform
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
