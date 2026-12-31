"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { FolderTree, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import type { Category } from "@/lib/types";
import { DashboardPageHeader } from "@/components/dashboard/shell";
import { ImageUploader } from "@/components/dashboard/image-uploader";
import { ConfirmDialog, EmptyState, Modal } from "@/components/ui";

const ICONS = ["heart", "briefcase", "cake", "sun", "users", "utensils"];

const EMPTY = {
  name: "",
  description: "",
  image: "",
  icon: "utensils",
  order: "0",
  isActive: true,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    apiFetch<Category[]>("/api/categories?includeInactive=true", { auth: false })
      .then((response) => setCategories(response.data))
      .catch(() => toast.error("Could not load categories"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  function startCreate() {
    setEditing(null);
    setForm(EMPTY);
    setError("");
    setOpen(true);
  }

  function startEdit(category: Category) {
    setEditing(category);
    setForm({
      name: category.name,
      description: category.description ?? "",
      image: category.image ?? "",
      icon: category.icon ?? "utensils",
      order: String(category.order ?? 0),
      isActive: category.isActive,
    });
    setError("");
    setOpen(true);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const body = {
        name: form.name,
        description: form.description,
        image: form.image,
        icon: form.icon,
        order: Number(form.order),
        isActive: form.isActive,
      };
      if (editing) {
        await apiFetch(`/api/categories/${editing.id}`, { method: "PATCH", body });
        toast.success("Category updated");
      } else {
        await apiFetch("/api/categories", { method: "POST", body });
        toast.success("Category created");
      }
      setOpen(false);
      load();
    } catch (requestError) {
      const message =
        requestError instanceof ApiError ? requestError.message : "Could not save category";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/categories/${deleteTarget.id}`, { method: "DELETE" });
      toast.success("Category deleted");
      setDeleteTarget(null);
      load();
    } catch (requestError) {
      toast.error(requestError instanceof ApiError ? requestError.message : "Could not delete category");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <DashboardPageHeader
        title="Catering categories"
        description="The categories customers browse by. Changes update package labels immediately."
        action={
          <button type="button" className="btn-clay" onClick={startCreate}>
            <Plus className="h-4 w-4" /> New category
          </button>
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="skeleton h-40 rounded-xl2" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          title="No categories yet"
          description="Create categories so managers can publish packages into them."
          icon={<FolderTree className="h-5 w-5" />}
          action={
            <button type="button" className="btn-clay" onClick={startCreate}>
              Create first category
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <div key={category.id} className="overflow-hidden rounded-xl2 border border-ink/10 bg-cream-card">
              {category.image ? (
                <img src={category.image} alt="" className="h-32 w-full object-cover" />
              ) : (
                <div className="flex h-32 items-center justify-center bg-cream-deep text-clay-500">
                  <FolderTree className="h-8 w-8" />
                </div>
              )}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-lg">{category.name}</h3>
                  <span
                    className={
                      category.isActive
                        ? "chip border-olive-500/30 bg-olive-100 text-olive-700"
                        : "chip"
                    }
                  >
                    {category.isActive ? "Active" : "Hidden"}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-ink-muted">{category.description}</p>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  {category.packageCount ?? 0} packages · order {category.order}
                </p>
                <div className="mt-3 flex gap-1.5">
                  <button type="button" className="btn-quiet text-xs" onClick={() => startEdit(category)}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn-quiet text-xs text-clay-600"
                    onClick={() => setDeleteTarget(category)}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit category" : "Create category"}
        description="Category names appear on package pages and filters."
      >
        <form onSubmit={save} className="space-y-4">
          <div>
            <label htmlFor="category-name" className="field-label">
              Name
            </label>
            <input
              id="category-name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              className="field-input"
              required
              minLength={2}
            />
          </div>

          <div>
            <label htmlFor="category-description" className="field-label">
              Description
            </label>
            <textarea
              id="category-description"
              rows={2}
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              className="field-input resize-none"
            />
          </div>

          <ImageUploader
            value={form.image}
            onChange={(url) => setForm({ ...form, image: url })}
            label="Category image"
            aspect="aspect-[16/9]"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="category-icon" className="field-label">
                Icon
              </label>
              <select
                id="category-icon"
                value={form.icon}
                onChange={(event) => setForm({ ...form, icon: event.target.value })}
                className="field-input"
              >
                {ICONS.map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="category-order" className="field-label">
                Display order
              </label>
              <input
                id="category-order"
                type="number"
                min={0}
                value={form.order}
                onChange={(event) => setForm({ ...form, order: event.target.value })}
                className="field-input"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
              className="h-4 w-4 rounded border-ink/30 text-clay-500"
            />
            Visible to customers
          </label>

          {error ? (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">{error}</p>
          ) : null}

          <div className="flex justify-end gap-2">
            <button type="button" className="btn-outline" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-clay" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Save category
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this category?"
        description="Categories in use by packages can't be deleted. Move those packages first."
        confirmLabel="Delete category"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void remove()}
      />
    </div>
  );
}
