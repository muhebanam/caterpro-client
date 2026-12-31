"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { GripVertical, Loader2, Plus, Trash2 } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { MENU_CATEGORIES } from "@/lib/format";
import type { CateringPackage, Category, MenuItem } from "@/lib/types";
import { ImageUploader } from "@/components/dashboard/image-uploader";
import { Modal } from "@/components/ui";

type MenuDraft = MenuItem & { key: string };

const emptyMenu = (): MenuDraft => ({
  key: Math.random().toString(36).slice(2),
  name: "",
  description: "",
  category: "Main Course",
  image: "",
});

export function PackageForm({
  open,
  onClose,
  onSaved,
  editing,
  categories,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  editing?: CateringPackage | null;
  categories: Category[];
}) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    categoryId: "",
    image: "",
    pricePerPerson: "800",
    minGuests: "50",
    maxGuests: "5000",
    additionalInfo: "",
    isPublished: true,
    isFeatured: false,
  });
  const [menuItems, setMenuItems] = useState<MenuDraft[]>([emptyMenu()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    if (editing) {
      setForm({
        name: editing.name,
        description: editing.description,
        categoryId: editing.categoryId,
        image: editing.image,
        pricePerPerson: String(editing.pricePerPerson),
        minGuests: String(editing.minGuests),
        maxGuests: String(editing.maxGuests ?? 5000),
        additionalInfo: editing.additionalInfo ?? "",
        isPublished: editing.isPublished,
        isFeatured: editing.isFeatured,
      });
      setMenuItems(
        editing.menuItems.length
          ? editing.menuItems.map((item) => ({ ...item, key: Math.random().toString(36).slice(2) }))
          : [emptyMenu()],
      );
    } else {
      setForm({
        name: "",
        description: "",
        categoryId: categories[0]?.id ?? "",
        image: "",
        pricePerPerson: "800",
        minGuests: "50",
        maxGuests: "5000",
        additionalInfo: "",
        isPublished: true,
        isFeatured: false,
      });
      setMenuItems([emptyMenu()]);
    }
    setError("");
  }, [open, editing, categories]);

  function updateMenu(key: string, patch: Partial<MenuItem>) {
    setMenuItems((items) => items.map((item) => (item.key === key ? { ...item, ...patch } : item)));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    const cleanedMenu = menuItems
      .filter((item) => item.name.trim().length >= 2)
      .map((item) => ({
        name: item.name,
        description: item.description?.trim() ?? "",
        category: item.category,
        image: item.image ?? "",
      }));

    if (cleanedMenu.length === 0) {
      setError("Add at least one menu item with a name.");
      return;
    }
    if (!form.categoryId) {
      setError("Choose a catering category.");
      return;
    }
    if (!form.image) {
      setError("Add a package image.");
      return;
    }

    setSaving(true);
    try {
      const body = {
        name: form.name,
        description: form.description,
        categoryId: form.categoryId,
        image: form.image,
        pricePerPerson: Number(form.pricePerPerson),
        minGuests: Number(form.minGuests),
        maxGuests: Number(form.maxGuests),
        additionalInfo: form.additionalInfo,
        isPublished: form.isPublished,
        isFeatured: form.isFeatured,
        menuItems: cleanedMenu,
      };

      if (editing) {
        await apiFetch(`/api/packages/${editing.id}`, { method: "PATCH", body });
        toast.success("Package updated");
      } else {
        await apiFetch("/api/packages", { method: "POST", body });
        toast.success("Package created");
      }
      onSaved();
      onClose();
    } catch (requestError) {
      const message =
        requestError instanceof ApiError ? requestError.message : "Could not save the package.";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Edit catering package" : "Create catering package"}
      description="Package price is fixed per person. Customers cannot negotiate or change it."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-[1.3fr_1fr]">
          <div className="space-y-4">
            <div>
              <label htmlFor="pkg-name" className="field-label">
                Package name
              </label>
              <input
                id="pkg-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className="field-input"
                placeholder="Royal Wedding Feast"
                required
                minLength={3}
              />
            </div>

            <div>
              <label htmlFor="pkg-category" className="field-label">
                Catering category
              </label>
              <select
                id="pkg-category"
                value={form.categoryId}
                onChange={(event) => setForm({ ...form, categoryId: event.target.value })}
                className="field-input"
                required
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pkg-description" className="field-label">
                Description
              </label>
              <textarea
                id="pkg-description"
                rows={4}
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                className="field-input resize-none"
                placeholder="What makes this package special? Mention the style of service and key dishes."
                required
                minLength={20}
              />
            </div>
          </div>

          <ImageUploader
            value={form.image}
            onChange={(url) => setForm({ ...form, image: url })}
            label="Package image"
            aspect="aspect-[4/3]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="pkg-price" className="field-label">
              Price per person (BDT)
            </label>
            <input
              id="pkg-price"
              type="number"
              min={50}
              value={form.pricePerPerson}
              onChange={(event) => setForm({ ...form, pricePerPerson: event.target.value })}
              className="field-input"
              required
            />
          </div>
          <div>
            <label htmlFor="pkg-min" className="field-label">
              Minimum guests
            </label>
            <input
              id="pkg-min"
              type="number"
              min={1}
              value={form.minGuests}
              onChange={(event) => setForm({ ...form, minGuests: event.target.value })}
              className="field-input"
              required
            />
          </div>
          <div>
            <label htmlFor="pkg-max" className="field-label">
              Maximum guests
            </label>
            <input
              id="pkg-max"
              type="number"
              min={1}
              value={form.maxGuests}
              onChange={(event) => setForm({ ...form, maxGuests: event.target.value })}
              className="field-input"
            />
          </div>
        </div>

        <div>
          <label htmlFor="pkg-info" className="field-label">
            Additional information
          </label>
          <textarea
            id="pkg-info"
            rows={2}
            value={form.additionalInfo}
            onChange={(event) => setForm({ ...form, additionalInfo: event.target.value })}
            className="field-input resize-none"
            placeholder="Staff, setup, transport notes…"
          />
        </div>

        <div className="rounded-xl2 border border-ink/10 bg-cream p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Included menu items</p>
              <p className="text-[11px] text-ink-muted">
                {menuItems.length} item{menuItems.length === 1 ? "" : "s"} · saved with this package
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMenuItems((items) => [...items, emptyMenu()])}
              className="btn-quiet text-clay-600"
            >
              <Plus className="h-3.5 w-3.5" /> Add item
            </button>
          </div>

          <div className="mt-3 space-y-3">
            {menuItems.map((item, index) => (
              <div key={item.key} className="rounded-xl border border-ink/10 bg-cream-card p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                    <GripVertical className="h-3.5 w-3.5" /> Item {index + 1}
                  </div>
                  {menuItems.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setMenuItems((items) => items.filter((entry) => entry.key !== item.key))
                      }
                      className="rounded-lg p-1.5 text-clay-600 transition hover:bg-clay-50"
                      aria-label={`Remove item ${index + 1}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>

                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <input
                    value={item.name}
                    onChange={(event) => updateMenu(item.key, { name: event.target.value })}
                    placeholder="Dish name"
                    aria-label={`Dish ${index + 1} name`}
                    className="field-input"
                  />
                  <select
                    value={item.category}
                    onChange={(event) =>
                      updateMenu(item.key, { category: event.target.value as MenuItem["category"] })
                    }
                    aria-label={`Dish ${index + 1} category`}
                    className="field-input"
                  >
                    {MENU_CATEGORIES.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </div>
                <div className="mt-2 grid gap-2 sm:grid-cols-[1.6fr_1fr]">
                  <input
                    value={item.description}
                    onChange={(event) => updateMenu(item.key, { description: event.target.value })}
                    placeholder="Short description"
                    aria-label={`Dish ${index + 1} description`}
                    className="field-input"
                  />
                  <input
                    value={item.image}
                    onChange={(event) => updateMenu(item.key, { image: event.target.value })}
                    placeholder="Image URL (optional)"
                    aria-label={`Dish ${index + 1} image URL`}
                    className="field-input"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(event) => setForm({ ...form, isPublished: event.target.checked })}
              className="h-4 w-4 rounded border-ink/30 text-clay-500"
            />
            Publish to customers
          </label>
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(event) => setForm({ ...form, isFeatured: event.target.checked })}
              className="h-4 w-4 rounded border-ink/30 text-clay-500"
            />
            Feature on homepage
          </label>
        </div>

        {error ? (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">{error}</p>
        ) : null}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" className="btn-outline" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn-clay" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {editing ? "Save changes" : "Create package"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
