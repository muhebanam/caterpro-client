"use client";

import { motion } from "framer-motion";
import { BadgeCheck, Banknote, CalendarCheck2, ShieldCheck, SlidersHorizontal } from "lucide-react";

const benefits = [
  {
    title: "Verified catering partners",
    description:
      "Every manager is authorised by the CaterPro team and can be suspended instantly if standards slip.",
    icon: <BadgeCheck className="h-5 w-5" />,
  },
  {
    title: "Flexible catering packages",
    description:
      "Menus, minimum guest counts and additional services are visible up front — pick the fit, not the pitch.",
    icon: <SlidersHorizontal className="h-5 w-5" />,
  },
  {
    title: "Transparent pricing",
    description:
      "Fixed price per person. The total is calculated by our backend from your guest count, never edited by hand.",
    icon: <Banknote className="h-5 w-5" />,
  },
  {
    title: "Easy booking management",
    description:
      "Track requests, confirmations, preparation and completion in one dashboard for both sides.",
    icon: <CalendarCheck2 className="h-5 w-5" />,
  },
  {
    title: "Secure online payments",
    description:
      "Pay only after the event, through a verified gateway. Payment status changes only after server-side validation.",
    icon: <ShieldCheck className="h-5 w-5" />,
  },
];

export function WhyChoose() {
  return (
    <section className="container-page py-20">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow mb-3">Why hosts choose us</p>
          <h2 className="display-section">Built around the details that ruin a booking.</h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-muted">
            Most catering problems start with unclear pricing or an unconfirmed date. CaterPro removes
            both: package prices are fixed, and nothing moves until the manager confirms.
          </p>

          <figure className="mt-8 rounded-xl2 border border-ink/10 bg-cream-card p-6 shadow-soft">
            <blockquote className="font-display text-lg leading-snug text-ink">
              “The manager confirmed in two hours, the menu matched exactly what we read online, and we
              paid after the event. That&apos;s the whole story.”
            </blockquote>
            <figcaption className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Ayesha R. · 120-guest wedding
            </figcaption>
          </figure>
        </div>

        <div className="space-y-3">
          {benefits.map((benefit, index) => (
            <motion.div
              key={benefit.title}
              initial={{ opacity: 0, x: 18 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.06 }}
              className="group flex gap-5 rounded-xl2 border border-transparent bg-cream-card p-5 transition hover:border-ink/10 hover:shadow-soft"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream-deep text-clay-600 transition group-hover:bg-clay-500 group-hover:text-cream">
                {benefit.icon}
              </div>
              <div>
                <h3 className="font-display text-xl">{benefit.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{benefit.description}</p>
              </div>
              <span className="ml-auto hidden font-display text-2xl text-ink/10 sm:block">
                0{index + 1}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
