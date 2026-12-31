"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Eye, EyeOff, Pencil, Plus, Trash2, UtensilsCrossed } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { CateringPackage, Category } from "@/lib/types";
import { DashboardPageHeader } from "@/components/dashboard/shell";
import { PackageForm } from "@/components/dashboard/package-form";
import { ConfirmDialog, EmptyState } from "@/components/ui";

export default function ManagerPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CateringPackage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CateringPackage | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([
      apiFetch<CateringPackage[]>("/api/packages/mine"),
      apiFetch<Category[]>("/api/categories?includeInactive=true", { auth: false }),
    ])
      .then(([packageResponse, categoryResponse]) => {
        setPackages(packageResponse.data);
        setCategories(categoryResponse.data);
      })
      .catch(() => toast.error("Could not load your packages"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  async function togglePublished(pkg: CateringPackage) {
    try {
      await apiFetch(`/api/packages/${pkg.id}`, {
        method: "PATCH",
        body: { isPublished: !pkg.isPublished },
      });
      toast.success(pkg.isPublished ? "Package hidden from customers" : "Package published");
      load();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not update package");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/packages/${deleteTarget.id}`, { method: "DELETE" });
      toast.success("Package removed");
      setDeleteTarget(null);
      load();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not delete package");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <DashboardPageHeader
        title="My catering packages"
        description="Build packages with full menus, fixed per-person pricing and guest minimums."
        action={
          <button
            type="button"
            className="btn-clay"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> New package
          </button>
        }
      />

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="skeleton h-28 rounded-xl2" />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <EmptyState
          title="No packages yet"
          description="Create your first package with a menu, fixed price per person and minimum guest count."
          icon={<UtensilsCrossed className="h-5 w-5" />}
          action={
            <button
              type="button"
              className="btn-clay"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              Create a package
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="flex flex-col gap-4 rounded-xl2 border border-ink/10 bg-cream-card p-4 sm:flex-row sm:items-center"
            >
              <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-cream-deep sm:h-20 sm:w-28">
                {pkg.image ? (
                  <img src={pkg.image} alt="" className="h-full w-full object-cover" />
                ) : null}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-xl">{pkg.name}</h3>
                  <span className={pkg.isPublished ? "chip border-olive-500/30 bg-olive-100 text-olive-700" : "chip"}>
                    {pkg.isPublished ? "Published" : "Draft"}
                  </span>
                  {pkg.isFeatured ? <span className="chip border-saffron-300 bg-saffron-100 text-saffron-600">Featured</span> : null}
                </div>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {pkg.categoryName} · {pkg.menuItems.length} menu items · min {pkg.minGuests} guests
                </p>
                <p className="mt-1 font-display text-lg">{formatBDT(pkg.pricePerPerson)} <span className="font-sans text-xs text-ink-muted">/ person</span></p>
              </div>

              <div className="flex items-center gap-1.5 sm:flex-col sm:items-stretch">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(pkg);
                    setFormOpen(true);
                  }}
                  className="btn-quiet"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button type="button" onClick={() => void togglePublished(pkg)} className="btn-quiet">
                  {pkg.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {pkg.isPublished ? "Hide" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(pkg)}
                  className="btn-quiet text-clay-600"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <PackageForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={load}
        editing={editing}
        categories={categories}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove this package?"
        description="It will be hidden from customers. Packages with active bookings cannot be removed."
        confirmLabel="Remove package"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
