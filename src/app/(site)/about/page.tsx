import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, HeartHandshake, Leaf, ReceiptText } from "lucide-react";
import { SmartImage, SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "About CaterPro",
  description:
    "CaterPro is a Dhaka-built platform that brings transparent per-person catering pricing and honest menus to events across Bangladesh.",
};

const values = [
  {
    icon: <ReceiptText className="h-5 w-5" />,
    title: "Pricing you can read",
    text: "Every package has one fixed price per person. The backend multiplies it by your guest count — nobody negotiates behind closed doors.",
  },
  {
    icon: <Leaf className="h-5 w-5" />,
    title: "Menus, not marketing",
    text: "Each dish is listed with a description and category. If it isn't on the menu, it isn't promised.",
  },
  {
    icon: <BadgeCheck className="h-5 w-5" />,
    title: "Verified partners only",
    text: "Catering houses are authorised by our admin team and can be suspended if service standards slip.",
  },
  {
    icon: <HeartHandshake className="h-5 w-5" />,
    title: "Built for the host",
    text: "Request, confirm, serve, pay. Four steps, visible at every stage in both dashboards.",
  },
];

export default function AboutPage() {
  return (
    <div>
      <section className="container-page py-16 lg:py-24">
        <p className="eyebrow">About CaterPro</p>
        <h1 className="display-hero mt-5 max-w-4xl">
          We started with a simple frustration:
          <span className="italic text-clay-600"> nobody could tell us the price.</span>
        </h1>
        <p className="mt-7 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
          Planning a wedding lunch in Dhaka meant six phone calls, three handwritten quotations, and a
          final bill that matched none of them. CaterPro exists to make catering legible: real menus,
          fixed per-person prices, and a booking trail you can actually follow.
        </p>
      </section>

      <section className="container-page grid gap-10 lg:grid-cols-2 lg:items-center">
        <div className="relative">
          <SmartImage
            src="https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=1400"
            alt="A catered table of shared dishes"
            wrapperClassName="arch aspect-[4/5] border border-ink/10 shadow-lift"
          />
          <div className="ticket absolute -right-3 bottom-8 w-60 p-4 shadow-lift sm:-right-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
              What we promise
            </p>
            <p className="mt-2 font-display text-xl leading-snug">
              The total you see is the total you pay.
            </p>
            <p className="mt-2 text-[11px] text-ink-muted">
              Calculated server-side from package price × guest count.
            </p>
          </div>
        </div>

        <div>
          <SectionHeading
            eyebrow="Our approach"
            title="A marketplace should remove doubt, not add options."
            description="CaterPro is intentionally narrow: we help hosts find catering packages and manage the booking. We don't do quotes, negotiations or partial advances — those are the parts that break trust."
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl2 border border-ink/10 bg-cream-card p-5">
              <p className="font-display text-3xl">132</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Menu items catalogued across partner packages in our pilot.
              </p>
            </div>
            <div className="rounded-xl2 border border-ink/10 bg-cream-card p-5">
              <p className="font-display text-3xl">0</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Advance payments. You pay after the event is served.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-20">
        <SectionHeading
          eyebrow="What we stand for"
          title="Four rules we don't bend."
          align="center"
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {values.map((value) => (
            <div key={value.title} className="card-surface flex gap-4 p-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream-deep text-clay-600">
                {value.icon}
              </span>
              <div>
                <h3 className="font-display text-xl">{value.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{value.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page pb-24">
        <div className="flex flex-col items-start justify-between gap-6 rounded-xl2 bg-ink px-8 py-10 text-cream sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl text-cream">Planning something soon?</h2>
            <p className="mt-1 text-sm text-cream/60">
              Start with the packages — the menus and prices are already there.
            </p>
          </div>
          <Link
            href="/packages"
            className="inline-flex items-center gap-2 rounded-full bg-saffron-500 px-6 py-3 text-sm font-semibold text-ink transition hover:bg-saffron-300"
          >
            Browse catering services <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
