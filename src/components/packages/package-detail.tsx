"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  ChevronRight,
  MapPin,
  ShieldCheck,
  Utensils,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { formatBDT, formatDate, formatPerPerson, groupMenuItems } from "@/lib/format";
import type { CateringPackage, Review } from "@/lib/types";
import { BookingForm } from "@/components/packages/booking-form";
import { PackageCard } from "@/components/packages/package-card";
import {
  EmptyState,
  RatingStars,
  SectionHeading,
  SmartImage,
} from "@/components/ui";

export function PackageDetail({ id }: { id: string }) {
  const [pkg, setPkg] = useState<CateringPackage | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [estimateGuests, setEstimateGuests] = useState(0);
  const [bookingOpen, setBookingOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);

    apiFetch<CateringPackage>(`/api/packages/${id}`, { auth: false })
      .then((response) => {
        if (!alive) return;
        setPkg(response.data);
        setEstimateGuests(response.data.minGuests);
      })
      .catch((error) => {
        if (alive && error instanceof ApiError && error.status === 404) setNotFound(true);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    apiFetch<Review[]>(`/api/reviews/package/${id}`, { auth: false })
      .then((response) => {
        if (alive) setReviews(response.data);
      })
      .catch(() => undefined);

    return () => {
      alive = false;
    };
  }, [id]);

  const menuGroups = useMemo(
    () => (pkg ? groupMenuItems(pkg.menuItems) : []),
    [pkg],
  );

  if (loading) {
    return (
      <div className="container-page py-16">
        <div className="skeleton h-6 w-56" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_0.9fr]">
          <div>
            <div className="skeleton aspect-[16/10] w-full rounded-xl2" />
            <div className="skeleton mt-6 h-8 w-2/3" />
            <div className="skeleton mt-3 h-4 w-full" />
            <div className="skeleton mt-2 h-4 w-5/6" />
          </div>
          <div className="card-surface h-80 p-6">
            <div className="skeleton h-6 w-1/2" />
            <div className="skeleton mt-4 h-10 w-3/4" />
            <div className="skeleton mt-6 h-24 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !pkg) {
    return (
      <div className="container-page py-20">
        <EmptyState
          title="This package is no longer available"
          description="It may have been unpublished by the catering manager. Browse the full catalogue for something similar."
          icon={<Utensils className="h-5 w-5" />}
          action={
            <Link href="/packages" className="btn-clay">
              Back to all packages
            </Link>
          }
        />
      </div>
    );
  }

  const images = [pkg.image, ...(pkg.gallery ?? []).filter((image) => image !== pkg.image)].slice(0, 4);
  const estimate = pkg.pricePerPerson * (estimateGuests || pkg.minGuests);

  return (
    <div className="container-page py-10 lg:py-14">
      <nav className="flex items-center gap-1.5 text-xs text-ink-muted" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-clay-600">
          Home
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/packages" className="transition hover:text-clay-600">
          Packages
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link
          href={`/packages?category=${pkg.categorySlug}`}
          className="transition hover:text-clay-600"
        >
          {pkg.categoryName}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="truncate text-ink">{pkg.name}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.45fr_0.85fr] lg:gap-10">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-xl2 border border-ink/10 bg-cream-deep"
          >
            <SmartImage
              src={images[activeImage]}
              alt={pkg.name}
              wrapperClassName="aspect-[16/10]"
              priority
            />
          </motion.div>

          {images.length > 1 ? (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={`overflow-hidden rounded-xl border-2 transition ${
                    activeImage === index ? "border-clay-500" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                  aria-label={`View image ${index + 1}`}
                >
                  <SmartImage src={image} alt="" wrapperClassName="aspect-[4/3]" />
                </button>
              ))}
            </div>
          ) : null}

          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip border-clay-500/30 bg-clay-50 text-clay-600">
                {pkg.categoryName}
              </span>
              {pkg.isFeatured ? (
                <span className="chip border-saffron-300 bg-saffron-100 text-saffron-600">
                  Featured package
                </span>
              ) : null}
              <RatingStars value={pkg.ratingAverage} count={pkg.ratingCount} />
            </div>

            <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">{pkg.name}</h1>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-soft">{pkg.description}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-ink/10 bg-cream-card p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                  Price per person
                </p>
                <p className="mt-1 font-display text-xl">{formatPerPerson(pkg.pricePerPerson)}</p>
              </div>
              <div className="rounded-xl border border-ink/10 bg-cream-card p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                  Minimum guests
                </p>
                <p className="mt-1 font-display text-xl">{pkg.minGuests} guests</p>
              </div>
              <div className="rounded-xl border border-ink/10 bg-cream-card p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                  Menu items
                </p>
                <p className="mt-1 font-display text-xl">{pkg.menuItems.length} dishes</p>
              </div>
            </div>
          </div>

          <section className="mt-12">
            <div className="flex items-end justify-between">
              <h2 className="font-display text-2xl">The full menu</h2>
              <p className="text-xs text-ink-muted">Everything served with this package</p>
            </div>
            <div className="mt-5 space-y-8">
              {menuGroups.map(([category, items]) => (
                <div key={category}>
                  <div className="flex items-center gap-3">
                    <h3 className="font-display text-lg text-clay-600">{category}</h3>
                    <span className="h-px flex-1 bg-ink/10" />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                      {items.length} items
                    </span>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {items.map((item, index) => (
                      <div
                        key={`${item.name}-${index}`}
                        className="flex gap-3 rounded-xl border border-ink/10 bg-cream-card p-3"
                      >
                        {item.image ? (
                          <SmartImage
                            src={item.image}
                            alt={item.name}
                            wrapperClassName="h-16 w-16 shrink-0 rounded-lg"
                          />
                        ) : (
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-cream-deep text-clay-500">
                            <Utensils className="h-5 w-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{item.name}</p>
                          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {pkg.additionalInfo ? (
            <section className="mt-10 rounded-xl2 border border-ink/10 bg-cream-card p-5">
              <h2 className="font-display text-lg">Good to know</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{pkg.additionalInfo}</p>
            </section>
          ) : null}

          <section className="mt-10 rounded-xl2 border border-ink/10 bg-cream-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-cream">
                  <BadgeCheck className="h-5 w-5 text-saffron-500" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                    Catering partner
                  </p>
                  <p className="font-display text-lg">{pkg.managerBusinessName || pkg.managerName}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" /> Dhaka, Bangladesh
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-olive-500" /> Verified by CaterPro
                </span>
              </div>
            </div>
          </section>

          <section className="mt-12">
            <SectionHeading
              eyebrow="Verified reviews"
              title="What hosts said after the event"
              description="Only customers with a completed, paid booking can review a package."
            />
            <div className="mt-6 space-y-4">
              {reviews.length === 0 ? (
                <p className="rounded-xl2 border border-dashed border-ink/15 bg-cream-card px-5 py-8 text-center text-sm text-ink-muted">
                  No reviews for this package yet. Yours could be the first.
                </p>
              ) : (
                reviews.map((review) => (
                  <div key={review._id} className="rounded-xl2 border border-ink/10 bg-cream-card p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">{review.customerName}</p>
                        <p className="text-[11px] text-ink-muted">{formatDate(review.createdAt)}</p>
                      </div>
                      <RatingStars value={review.rating} />
                    </div>
                    {review.comment ? (
                      <p className="mt-3 text-sm leading-relaxed text-ink-soft">{review.comment}</p>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card-surface p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
              Fixed price per person
            </p>
            <p className="mt-1 font-display text-4xl">{formatBDT(pkg.pricePerPerson)}</p>
            <p className="mt-1 text-xs text-ink-muted">Minimum {pkg.minGuests} guests</p>

            <div className="my-5 rule-dashed h-px" />

            <label className="field-label" htmlFor="estimate-guests">
              Estimate your total
            </label>
            <div className="flex items-center gap-2">
              <input
                id="estimate-guests"
                type="number"
                min={pkg.minGuests}
                value={estimateGuests}
                onChange={(event) => setEstimateGuests(Number(event.target.value))}
                className="field-input"
              />
              <span className="text-xs text-ink-muted">guests</span>
            </div>

            <div className="mt-3 flex items-end justify-between rounded-xl bg-cream px-4 py-3">
              <span className="text-xs font-medium text-ink-muted">Estimated total</span>
              <span className="font-display text-2xl">{formatBDT(estimate)}</span>
            </div>

            <button type="button" className="btn-clay mt-5 w-full" onClick={() => setBookingOpen(true)}>
              Book this package
            </button>

            <ul className="mt-4 space-y-2 text-[11px] text-ink-muted">
              <li className="flex items-start gap-1.5">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-olive-500" />
                No advance payment. Manager confirms availability first.
              </li>
              <li className="flex items-start gap-1.5">
                <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay-500" />
                Final amount is recalculated by the backend, never from this page.
              </li>
            </ul>
          </div>

          <div className="mt-4 rounded-xl2 border border-ink/10 bg-cream-card p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Need help choosing?
            </p>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted">
              Ask the CaterPro Assistant in the corner — it reads live package data and suggests by
              budget and guest count.
            </p>
          </div>
        </aside>
      </div>

      {pkg.relatedPackages && pkg.relatedPackages.length > 0 ? (
        <section className="mt-20">
          <SectionHeading
            eyebrow="Similar menus"
            title="You may also like"
            description="More packages from the same catering category."
            action={
              <Link href={`/packages?category=${pkg.categorySlug}`} className="btn-outline">
                View category
              </Link>
            }
          />
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pkg.relatedPackages.map((related, index) => (
              <PackageCard key={related.id} pkg={related} index={index} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-10">
        <Link href="/packages" className="btn-quiet">
          <ArrowLeft className="h-4 w-4" /> Back to all packages
        </Link>
      </div>

      <BookingForm pkg={pkg} open={bookingOpen} onClose={() => setBookingOpen(false)} initialGuests={estimateGuests} />
    </div>
  );
}
