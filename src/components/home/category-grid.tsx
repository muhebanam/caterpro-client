"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Briefcase, Cake, Heart, Sun, Users, Utensils } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { SmartImage } from "@/components/ui";
import type { Category } from "@/lib/types";

const iconMap: Record<string, React.ReactNode> = {
  heart: <Heart className="h-4 w-4" />,
  briefcase: <Briefcase className="h-4 w-4" />,
  cake: <Cake className="h-4 w-4" />,
  sun: <Sun className="h-4 w-4" />,
  users: <Users className="h-4 w-4" />,
  utensils: <Utensils className="h-4 w-4" />,
};

export function CategoryGrid() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const response = await apiFetch<Category[]>("/api/categories", { auth: false });
        setCategories(response.data);
      } catch {
        setCategories([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (!loading && categories.length === 0) return null;

  return (
    <section className="bg-cream-deep/60 py-20">
      <div className="container-page">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow mb-3">Find your occasion</p>
            <h2 className="display-section max-w-xl">Popular catering categories</h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-ink-muted">
            Every category is curated by real catering houses — from 300-guest weddings to a 40-person
            board lunch.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="skeleton h-56 rounded-xl2" />
              ))
            : categories.map((category, index) => (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  className={index === 0 ? "sm:col-span-2 lg:col-span-1" : ""}
                >
                  <Link
                    href={`/packages?category=${category.slug}`}
                    className="group relative flex h-56 flex-col justify-end overflow-hidden rounded-xl2 border border-ink/10 shadow-soft"
                  >
                    <SmartImage
                      src={category.image}
                      alt={category.name}
                      wrapperClassName="absolute inset-0"
                      className="transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-ink/5" />
                    <div className="relative p-5 text-cream">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] backdrop-blur">
                        {iconMap[category.icon] ?? iconMap.utensils}
                        {category.packageCount ?? 0} packages
                      </span>
                      <div className="mt-3 flex items-end justify-between gap-3">
                        <h3 className="font-display text-2xl text-cream">{category.name}</h3>
                        <ArrowUpRight className="h-4 w-4 shrink-0 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </div>
                      <p className="mt-1 line-clamp-1 text-xs text-cream/70">{category.description}</p>
                    </div>
                  </Link>
                </motion.div>
              ))}
        </div>
      </div>
    </section>
  );
}
