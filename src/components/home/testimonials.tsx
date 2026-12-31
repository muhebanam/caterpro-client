"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Quote, Star } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Review } from "@/lib/types";

export function Testimonials() {
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const response = await apiFetch<Review[]>("/api/reviews/featured", { auth: false });
        setReviews(response.data);
      } catch {
        setReviews([]);
      }
    })();
  }, []);

  if (reviews.length === 0) return null;

  return (
    <section className="bg-ink py-20 text-cream">
      <div className="container-page">
        <div className="max-w-2xl">
          <p className="eyebrow mb-3 text-saffron-500 before:bg-saffron-500">From the table</p>
          <h2 className="display-section text-cream">Hosts on how it actually went.</h2>
          <p className="mt-4 text-sm leading-relaxed text-cream/60">
            Reviews are only possible after a completed event and a verified payment — every quote
            here comes from a real booking.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reviews.slice(0, 3).map((review, index) => (
            <motion.figure
              key={review._id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              className="relative rounded-xl2 border border-cream/10 bg-cream/[0.04] p-6"
            >
              <Quote className="h-6 w-6 text-saffron-500/70" />
              <blockquote className="mt-4 text-sm leading-relaxed text-cream/85">
                {review.comment}
              </blockquote>
              <div className="mt-5 flex items-center justify-between border-t border-cream/10 pt-4">
                <figcaption>
                  <p className="text-sm font-semibold text-cream">{review.customerName}</p>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-cream/50">
                    Verified booking
                  </p>
                </figcaption>
                <div className="flex items-center gap-0.5 text-saffron-500">
                  {Array.from({ length: review.rating }).map((_, star) => (
                    <Star key={star} className="h-3.5 w-3.5 fill-saffron-500" />
                  ))}
                </div>
              </div>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
