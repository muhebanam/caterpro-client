"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, UtensilsCrossed } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { CateringPackage } from "@/lib/types";
import { EmptyState, SectionHeading } from "@/components/ui";
import { PackageCard } from "@/components/packages/package-card";

export function FeaturedPackages() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const response = await apiFetch<CateringPackage[]>(
          "/api/packages?featured=true&limit=6&sort=rating",
          { auth: false },
        );
        if (alive) setPackages(response.data);
      } catch {
        if (alive) setError("We could not load featured packages right now.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section className="container-page py-20" id="featured">
      <SectionHeading
        eyebrow="Handpicked"
        title="Featured catering packages"
        description="Real menus, fixed per-person prices and minimum guest counts — everything you need to judge a package before you ask about the date."
        action={
          <Link href="/packages" className="btn-outline shrink-0">
            All packages <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      <div className="mt-10">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="card-surface overflow-hidden p-4">
                <div className="skeleton aspect-[4/3] w-full" />
                <div className="skeleton mt-4 h-5 w-2/3" />
                <div className="skeleton mt-2 h-4 w-full" />
                <div className="skeleton mt-2 h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : error ? (
          <EmptyState
            title="Packages are resting"
            description={error}
            icon={<UtensilsCrossed className="h-5 w-5" />}
            action={
              <button type="button" className="btn-outline" onClick={() => window.location.reload()}>
                Try again
              </button>
            }
          />
        ) : packages.length === 0 ? (
          <EmptyState
            title="No packages published yet"
            description="Our catering partners are still setting up their menus. Check back soon or explore another category."
            icon={<UtensilsCrossed className="h-5 w-5" />}
            action={
              <Link href="/packages" className="btn-clay">
                Browse all packages
              </Link>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg, index) => (
              <PackageCard key={pkg.id} pkg={pkg} index={index} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
