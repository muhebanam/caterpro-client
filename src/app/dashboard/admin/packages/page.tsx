"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Eye, EyeOff, Pencil, Search, UtensilsCrossed } from "lucide-react";
import { apiFetch, ApiError, buildQuery } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatBDT } from "@/lib/format";
import type { CateringPackage, Category, PaginationMeta } from "@/lib/types";
import { DashboardPageHeader } from "@/components/dashboard/shell";
import { PackageForm } from "@/components/dashboard/package-form";
import { EmptyState, Modal, Pagination, Spinner } from "@/components/ui";

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [category, setCategory] = useState("");
  const [published, setPublished] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [viewing, setViewing] = useState<CateringPackage | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CateringPackage | null>(null);

  useEffect(() => {
    const handle = setTimeout(() => setDebounced(search), 400);
    return () => clearTimeout(handle);
  }, [search]);

  useEffect(() => {
    apiFetch<Category[]>("/api/categories?includeInactive=true", { auth: false })
      .then((response) => setCategories(response.data))
      .catch(() => undefined);
  }, []);

  const load = () => {
    setLoading(true);
    apiFetch<CateringPackage[]>(
      `/api/admin/packages${buildQuery({
        q: debounced,
        category,
        published,
        page,
        limit: 10,
      })}`,
    )
      .then((response) => {
        setPackages(response.data);
        setMeta(response.meta ?? null);
      })
      .catch(() => toast.error("Could not load packages"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced, category, published, page]);

  useEffect(() => {
    setPage(1);
  }, [debounced, category, published]);

  async function toggleVisibility(pkg: CateringPackage) {
    setBusyId(pkg.id);
    try {
      await apiFetch(`/api/admin/packages/${pkg.id}/visibility`, {
        method: "PATCH",
        body: { isPublished: !pkg.isPublished },
      });
      toast.success(pkg.isPublished ? "Package hidden" : "Package published");
      load();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not update package");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <DashboardPageHeader
        title="All catering packages"
        description="Review menus, hide misleading packages and keep the catalogue trustworthy."
      />

      <div className="card-surface mb-4 flex flex-col gap-3 p-4 lg:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search packages…"
            className="field-input pl-11"
            aria-label="Search packages"
          />
        </div>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="field-input lg:w-52"
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {categories.map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          value={published}
          onChange={(event) => setPublished(event.target.value)}
          className="field-input lg:w-44"
          aria-label="Filter by visibility"
        >
          <option value="">Any visibility</option>
          <option value="true">Published</option>
          <option value="false">Hidden</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="skeleton h-16 rounded-xl2" />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <EmptyState
          title="No packages match"
          description="Adjust the search or filters to review the rest of the catalogue."
          icon={<UtensilsCrossed className="h-5 w-5" />}
        />
      ) : (
        <>
          <div className="table-shell">
            <table>
              <thead>
                <tr>
                  <th>Package</th>
                  <th>Manager</th>
                  <th>Category</th>
                  <th>Price / person</th>
                  <th>Menu</th>
                  <th>Visibility</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {packages.map((pkg) => (
                  <tr key={pkg.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="h-10 w-12 overflow-hidden rounded bg-cream-deep">
                          {pkg.image ? (
                            <img src={pkg.image} alt="" className="h-full w-full object-cover" />
                          ) : null}
                        </div>
                        <div>
                          <p className="font-semibold text-ink">{pkg.name}</p>
                          <p className="text-[10px] uppercase tracking-wide text-ink-muted">
                            {pkg.isFeatured ? "Featured" : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="text-xs">
                      {pkg.managerBusinessName || pkg.managerName}
                    </td>
                    <td className="text-xs">{pkg.categoryName}</td>
                    <td className="font-semibold text-ink">{formatBDT(pkg.pricePerPerson)}</td>
                    <td className="text-xs">{pkg.menuItems.length} items</td>
                    <td>
                      <span
                        className={cn(
                          "chip",
                          pkg.isPublished
                            ? "border-olive-500/30 bg-olive-100 text-olive-700"
                            : "border-ink/10 bg-ink/5 text-ink-muted",
                        )}
                      >
                        {pkg.isPublished ? "Published" : "Hidden"}
                      </span>
                    </td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <button type="button" className="btn-quiet text-xs" onClick={() => setViewing(pkg)}>
                          View
                        </button>
                        <button
                          type="button"
                          className="btn-quiet text-xs"
                          onClick={() => {
                            setEditing(pkg);
                            setFormOpen(true);
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn-quiet text-xs"
                          onClick={() => void toggleVisibility(pkg)}
                          disabled={busyId === pkg.id}
                        >
                          {busyId === pkg.id ? (
                            <Spinner />
                          ) : pkg.isPublished ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                          {pkg.isPublished ? "Hide" : "Publish"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination page={meta?.page ?? 1} totalPages={meta?.totalPages ?? 1} onChange={setPage} />
        </>
      )}

      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.name ?? "Package details"}
        description={viewing ? `${viewing.categoryName} · ${formatBDT(viewing.pricePerPerson)} per person` : ""}
      >
        {viewing ? (
          <div className="space-y-4">
            {viewing.image ? (
              <img src={viewing.image} alt="" className="h-48 w-full rounded-xl object-cover" />
            ) : null}
            <p className="text-sm leading-relaxed text-ink-soft">{viewing.description}</p>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-cream p-3">
                <p className="text-ink-muted">Minimum guests</p>
                <p className="mt-0.5 font-semibold">{viewing.minGuests}</p>
              </div>
              <div className="rounded-lg bg-cream p-3">
                <p className="text-ink-muted">Manager</p>
                <p className="mt-0.5 font-semibold">{viewing.managerBusinessName || viewing.managerName}</p>
              </div>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Menu items
              </p>
              <ul className="mt-2 space-y-1 text-sm text-ink-soft">
                {viewing.menuItems.map((item) => (
                  <li key={item.name}>
                    · {item.name} <span className="text-xs text-ink-muted">({item.category})</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </Modal>

      <PackageForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={load}
        editing={editing}
        categories={categories}
      />
    </div>
  );
}
