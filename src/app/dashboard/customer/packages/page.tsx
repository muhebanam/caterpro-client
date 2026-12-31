"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, UtensilsCrossed } from "lucide-react";
import { apiFetch, buildQuery } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { CateringPackage, Category, PaginationMeta } from "@/lib/types";
import { DashboardPageHeader } from "@/components/dashboard/shell";
import { PackageCard } from "@/components/packages/package-card";
import { EmptyState, Pagination } from "@/components/ui";

export default function CustomerPackagesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const handle = setTimeout(() => setDebounced(search), 400);
    return () => clearTimeout(handle);
  }, [search]);

  useEffect(() => {
    apiFetch<Category[]>("/api/categories", { auth: false })
      .then((response) => setCategories(response.data))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const query = buildQuery({ q: debounced, category, sort, page, limit: 9 });

    apiFetch<CateringPackage[]>(`/api/packages${query}`, { auth: false })
      .then((response) => {
        if (!alive) return;
        setPackages(response.data);
        setMeta(response.meta ?? null);
      })
      .catch(() => undefined)
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [debounced, category, sort, page]);

  useEffect(() => {
    setPage(1);
  }, [debounced, category, sort]);

  const activeCategory = useMemo(
    () => categories.find((item) => item.slug === category)?.name,
    [categories, category],
  );

  return (
    <div>
      <DashboardPageHeader
        title="Explore catering packages"
        description="Browse the live catalogue, open a package to read the full menu, then send a booking request."
      />

      <div className="card-surface flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by package name…"
            aria-label="Search packages"
            className="field-input pl-11"
          />
        </div>
        <select
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          className="field-input lg:w-56"
          aria-label="Sort packages"
        >
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="rating">Top rated</option>
        </select>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory("")}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
            category === "" ? "border-ink bg-ink text-cream" : "border-ink/15 hover:border-ink/40",
          )}
        >
          All categories
        </button>
        {categories.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setCategory(item.slug)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
              category === item.slug ? "border-ink bg-ink text-cream" : "border-ink/15 hover:border-ink/40",
            )}
          >
            {item.name}
          </button>
        ))}
      </div>

      <p className="mt-5 text-sm text-ink-muted">
        <span className="font-semibold text-ink">{meta?.total ?? 0}</span> packages
        {activeCategory ? ` in ${activeCategory}` : ""}
      </p>

      <div className="mt-4">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="card-surface p-4">
                <div className="skeleton aspect-[4/3] w-full" />
                <div className="skeleton mt-4 h-5 w-2/3" />
                <div className="skeleton mt-2 h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : packages.length === 0 ? (
          <EmptyState
            title="Nothing matches that search"
            description="Try a different category or clear the search to see every published package."
            icon={<UtensilsCrossed className="h-5 w-5" />}
            action={
              <button
                type="button"
                className="btn-clay"
                onClick={() => {
                  setSearch("");
                  setDebounced("");
                  setCategory("");
                }}
              >
                Clear filters
              </button>
            }
          />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {packages.map((pkg, index) => (
                <PackageCard key={pkg.id} pkg={pkg} index={index} />
              ))}
            </div>
            <Pagination page={meta?.page ?? 1} totalPages={meta?.totalPages ?? 1} onChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
