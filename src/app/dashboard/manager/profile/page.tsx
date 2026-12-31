"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Building2, Loader2, Save } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { useSession } from "@/lib/session";
import { DashboardPageHeader } from "@/components/dashboard/shell";
import { ImageUploader } from "@/components/dashboard/image-uploader";
import type { User } from "@/lib/types";

export default function ManagerProfilePage() {
  const { user, refresh } = useSession();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    image: "",
    businessName: "",
    businessDescription: "",
    businessLogo: "",
  });
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user || loaded) return;
    setForm({
      name: user.name ?? "",
      phone: user.phone ?? "",
      address: user.address ?? "",
      image: user.image ?? "",
      businessName: user.businessName ?? "",
      businessDescription: user.businessDescription ?? "",
      businessLogo: user.businessLogo ?? "",
    });
    setLoaded(true);
  }, [user, loaded]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await apiFetch<User>("/api/profile/me", { method: "PATCH", body: form });
      toast.success("Business profile updated");
      await refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not save profile");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <DashboardPageHeader
        title="Business profile"
        description="This information appears on every package you publish, so customers know who is cooking."
      />

      <form onSubmit={handleSubmit} className="grid gap-5 lg:grid-cols-[1fr_1.6fr]">
        <div className="space-y-5">
          <div className="card-surface p-5">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-clay-500" />
              <p className="text-sm font-semibold">Business logo</p>
            </div>
            <div className="mt-4">
              <ImageUploader
                value={form.businessLogo}
                onChange={(url) => setForm({ ...form, businessLogo: url })}
                label=""
                aspect="aspect-square"
              />
            </div>
          </div>

          <div className="card-surface p-5">
            <p className="text-sm font-semibold">Personal photo</p>
            <div className="mt-4">
              <ImageUploader
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
                label=""
                aspect="aspect-square"
              />
            </div>
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="manager-name" className="field-label">
                Your name
              </label>
              <input
                id="manager-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className="field-input"
                required
              />
            </div>
            <div>
              <label htmlFor="manager-phone" className="field-label">
                Contact number
              </label>
              <input
                id="manager-phone"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                className="field-input"
              />
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="manager-business" className="field-label">
              Business name
            </label>
            <input
              id="manager-business"
              value={form.businessName}
              onChange={(event) => setForm({ ...form, businessName: event.target.value })}
              className="field-input"
              placeholder="Nokshi Catering House"
            />
          </div>

          <div className="mt-4">
            <label htmlFor="manager-address" className="field-label">
              Business address
            </label>
            <input
              id="manager-address"
              value={form.address}
              onChange={(event) => setForm({ ...form, address: event.target.value })}
              className="field-input"
              placeholder="House, road, area, city"
            />
          </div>

          <div className="mt-4">
            <label htmlFor="manager-description" className="field-label">
              About the business
            </label>
            <textarea
              id="manager-description"
              rows={5}
              value={form.businessDescription}
              onChange={(event) => setForm({ ...form, businessDescription: event.target.value })}
              className="field-input resize-none"
              placeholder="Specialities, capacity, signature dishes…"
            />
          </div>

          <div className="mt-4 rounded-xl bg-cream p-4 text-xs text-ink-muted">
            Account email: <span className="font-semibold text-ink">{user?.email}</span>
          </div>

          <button type="submit" className="btn-clay mt-5" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save business profile
          </button>
        </div>
      </form>
    </div>
  );
}
