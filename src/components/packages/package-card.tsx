"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, MapPin, Users } from "lucide-react";
import { formatBDT, formatPerPerson } from "@/lib/format";
import type { CateringPackage } from "@/lib/types";
import { RatingStars, SmartImage } from "@/components/ui";

export function PackageCard({ pkg, index = 0 }: { pkg: CateringPackage; index?: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.3) }}
      className="group flex h-full flex-col overflow-hidden rounded-xl2 border border-ink/10 bg-cream-card shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="relative">
        <SmartImage
          src={pkg.image}
          alt={pkg.name}
          wrapperClassName="aspect-[4/3]"
          className="group-hover:scale-[1.04]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-cream/95 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink shadow-sm">
          {pkg.categoryName}
        </span>
        {pkg.isFeatured ? (
          <span className="absolute right-3 top-3 rounded-full bg-saffron-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink">
            Featured
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl leading-snug">
            <Link href={`/packages/${pkg.id}`} className="transition group-hover:text-clay-600">
              {pkg.name}
            </Link>
          </h3>
          <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-ink-muted transition group-hover:text-clay-600" />
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">{pkg.description}</p>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" /> Min {pkg.minGuests} guests
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" /> {pkg.managerBusinessName || "Verified partner"}
          </span>
        </div>

        <div className="mt-auto pt-4">
          <div className="mb-3 flex items-center justify-between">
            <RatingStars value={pkg.ratingAverage} count={pkg.ratingCount} />
            <span className="chip">{pkg.menuItems.length} menu items</span>
          </div>
          <div className="rule-dashed h-px w-full" />
          <div className="mt-3 flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                Starting from
              </p>
              <p className="font-display text-2xl text-ink">{formatPerPerson(pkg.pricePerPerson)}</p>
            </div>
            <Link
              href={`/packages/${pkg.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-4 py-2 text-xs font-semibold transition hover:border-ink hover:bg-ink hover:text-cream"
            >
              View details
            </Link>
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">
            A 100-guest event ≈ {formatBDT(pkg.pricePerPerson * 100)}
          </p>
        </div>
      </div>
    </motion.article>
  );
}
