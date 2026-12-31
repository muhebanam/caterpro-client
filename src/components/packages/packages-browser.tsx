"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Filter, RotateCcw, Search, SlidersHorizontal, UtensilsCrossed } from "lucide-react";
import { apiFetch, buildQuery } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { CateringPackage, Category, PaginationMeta } from "@/lib/types";
import { EmptyState, Pagination, SectionHeading } from "@/components/ui";
import { PackageCard } from "@/components/packages/package-card";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

const PRICE_PRESETS = [
  { label: "Under ৳700", min: "", max: "700" },
  { label: "৳700 – ৳1,000", min: "700", max: "1000" },
  { label: "৳1,000 – ৳1,300", min: "1000", max: "1300" },
  { label: "Above ৳1,300", min: "1300", max: "" },
];

export function PackagesBrowser() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") ?? "";

  const [categories, setCategories] = useState<Category[]>([]);
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const handle = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(handle);
  }, [search]);

  useEffect(() => {
    (async () => {
      try {
        const response = await apiFetch<Category[]>("/api/categories", { auth: false });
        setCategories(response.data);
      } catch {
        setCategories([]);
      }
    })();
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");

    const query = buildQuery({
      q: debouncedSearch,
      category,
      minPrice,
      maxPrice,
      sort,
      page,
      limit: 9,
    });

    apiFetch<CateringPackage[]>(`/api/packages${query}`, { auth: false })
      .then((response) => {
        if (!alive) return;
        setPackages(response.data);
        setMeta(response.meta ?? null);
      })
      .catch(() => {
        if (!alive) return;
        setError("We could not load packages. Check your connection and try again.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [debouncedSearch, category, minPrice, maxPrice, sort, page]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, category, minPrice, maxPrice, sort]);

  const activeFilters = useMemo(
    () =>
      [
        debouncedSearch && `“${debouncedSearch}”`,
        category && categories.find((item) => item.slug === category)?.name,
        (minPrice || maxPrice) &&
          `৳${minPrice || 0} – ${maxPrice ? `৳${maxPrice}` : "any"}`,
      ].filter(Boolean) as string[],
    [debouncedSearch, category, minPrice, maxPrice, categories],
  );

  const reset = () => {
    setSearch("");
    setDebouncedSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  };

  return (
    <section className="container-page py-12 lg:py-16">
      <SectionHeading
        eyebrow="Catering services"
        title="Every package, every menu, up front."
        description="Search by name, filter by occasion and price, then open a package to read the full menu before requesting your date."
      />

      <div className="mt-8 rounded-xl2 border border-ink/10 bg-cream-card p-4 shadow-soft sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search packages by name…"
              aria-label="Search packages"
              className="field-input pl-11"
            />
          </div>

          <div className="flex gap-3">
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              aria-label="Sort packages"
              className="field-input w-full min-w-[170px]"
            >
              {SORTS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setShowFilters((open) => !open)}
              className={cn("btn-outline shrink-0 lg:hidden", showFilters && "bg-ink text-cream")}
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>
          </div>
        </div>

        <div className={cn("mt-4 space-y-4 border-t border-ink/10 pt-4", !showFilters && "hidden lg:block")}>
          <div>
            <p className="field-label">Catering category</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCategory("")}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                  category === ""
                    ? "border-ink bg-ink text-cream"
                    : "border-ink/15 text-ink-soft hover:border-ink/40",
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
                    category === item.slug
                      ? "border-ink bg-ink text-cream"
                      : "border-ink/15 text-ink-soft hover:border-ink/40",
                  )}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <p className="field-label">Price range (per person)</p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  min={0}
                  value={minPrice}
                  onChange={(event) => setMinPrice(event.target.value)}
                  placeholder="Min ৳"
                  aria-label="Minimum price per person"
                  className="field-input w-28"
                />
                <span className="text-ink-muted">–</span>
                <input
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                  placeholder="Max ৳"
                  aria-label="Maximum price per person"
                  className="field-input w-28"
                />
                <div className="ml-1 flex flex-wrap gap-2">
                  {PRICE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setMinPrice(preset.min);
                        setMaxPrice(preset.max);
                      }}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-[11px] font-medium transition",
                        minPrice === preset.min && maxPrice === preset.max
                          ? "border-clay-500 bg-clay-50 text-clay-600"
                          : "border-ink/15 text-ink-muted hover:border-ink/40",
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={reset}
              className="btn-quiet justify-self-start text-clay-600"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Clear filters
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-muted">
          <span className="font-semibold text-ink">{meta?.total ?? 0}</span> packages available
          {activeFilters.length ? <span> · filtered by {activeFilters.join(", ")}</span> : null}
        </p>
        {meta && meta.totalPages > 1 ? (
          <p className="text-xs text-ink-muted">
            Page {meta.page} of {meta.totalPages}
          </p>
        ) : null}
      </div>

      <div className="mt-5">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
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
            title="Packages didn't load"
            description={error}
            icon={<Filter className="h-5 w-5" />}
            action={
              <button type="button" className="btn-outline" onClick={() => window.location.reload()}>
                Try again
              </button>
            }
          />
        ) : packages.length === 0 ? (
          <EmptyState
            title="No packages match those filters"
            description="Try widening the price range, choosing another category, or clearing the search."
            icon={<UtensilsCrossed className="h-5 w-5" />}
            action={
              <button type="button" className="btn-clay" onClick={reset}>
                Clear all filters
              </button>
            }
          />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg, index) => (
                <PackageCard key={pkg.id} pkg={pkg} index={index} />
              ))}
            </div>
            <Pagination
              page={meta?.page ?? 1}
              totalPages={meta?.totalPages ?? 1}
              onChange={(next) => {
                setPage(next);
                window.scrollTo({ top: 220, behavior: "smooth" });
              }}
            />
          </>
        )}
      </div>
    </section>
  );
}
