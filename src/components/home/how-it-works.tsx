"use client";

import { motion } from "framer-motion";
import { CalendarCheck, CreditCard, Search, UtensilsCrossed } from "lucide-react";

const steps = [
  {
    title: "Explore packages",
    description:
      "Filter by category, price and guest count. Read every menu item before you shortlist.",
    icon: <Search className="h-5 w-5" />,
  },
  {
    title: "Send your event brief",
    description:
      "Date, venue, guest count and any dietary notes. We calculate the total from the package price.",
    icon: <CalendarCheck className="h-5 w-5" />,
  },
  {
    title: "Manager confirms",
    description:
      "The catering house accepts your request after checking availability — no payment at this stage.",
    icon: <UtensilsCrossed className="h-5 w-5" />,
  },
  {
    title: "Pay after the event",
    description:
      "Once the service is completed, pay the full amount online and leave a review.",
    icon: <CreditCard className="h-5 w-5" />,
  },
];

export function HowItWorks() {
  return (
    <section className="container-page py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow justify-center">How CaterPro works</p>
        <h2 className="display-section mt-4">Four steps from craving to confirmed.</h2>
        <p className="mt-4 text-sm leading-relaxed text-ink-muted">
          The booking flow is deliberately simple: request, confirm, serve, pay. No hidden quotations,
          no back-and-forth pricing games.
        </p>
      </div>

      <div className="relative mt-14 grid gap-6 md:grid-cols-4">
        <div
          className="absolute left-0 right-0 top-9 hidden border-t border-dashed border-ink/20 md:block"
          aria-hidden
        />
        {steps.map((step, index) => (
          <motion.div
            key={step.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.08 }}
            className="relative text-center md:text-left"
          >
            <div className="relative z-10 mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full border border-ink/10 bg-cream-card text-clay-600 shadow-soft md:mx-0">
              {step.icon}
              <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-cream">
                0{index + 1}
              </span>
            </div>
            <h3 className="mt-5 font-display text-xl">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{step.description}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
