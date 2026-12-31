"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { useSession } from "@/lib/session";
import { DashboardPageHeader } from "@/components/dashboard/shell";
import { ImageUploader } from "@/components/dashboard/image-uploader";
import type { User } from "@/lib/types";

export default function CustomerProfilePage() {
  const { user, refresh } = useSession();
  const [form, setForm] = useState({ name: "", phone: "", address: "", image: "" });
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user || loaded) return;
    setForm({
      name: user.name ?? "",
      phone: user.phone ?? "",
      address: user.address ?? "",
      image: user.image ?? "",
    });
    setLoaded(true);
  }, [user, loaded]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await apiFetch<User>("/api/profile/me", {
        method: "PATCH",
        body: form,
      });
      toast.success("Profile updated");
      setForm({
        name: response.data.name,
        phone: response.data.phone ?? "",
        address: response.data.address ?? "",
        image: response.data.image ?? "",
      });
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
        title="Profile"
        description="Keep your contact details current so catering managers can reach you on event day."
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <div className="card-surface p-5">
          <ImageUploader
            value={form.image}
            onChange={(url) => setForm({ ...form, image: url })}
            label="Profile photo"
            aspect="aspect-square"
          />
          <div className="mt-5 rounded-xl bg-cream p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Account
            </p>
            <p className="mt-1 truncate text-sm font-semibold">{user?.email}</p>
            <p className="mt-1 text-xs capitalize text-ink-muted">Role: {user?.role}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card-surface p-5">
          <div className="space-y-4">
            <div>
              <label htmlFor="profile-name" className="field-label">
                Full name
              </label>
              <input
                id="profile-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className="field-input"
                required
                minLength={2}
              />
            </div>
            <div>
              <label htmlFor="profile-phone" className="field-label">
                Phone
              </label>
              <input
                id="profile-phone"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                className="field-input"
                placeholder="+880 1XXX XXXXXX"
              />
            </div>
            <div>
              <label htmlFor="profile-address" className="field-label">
                Address
              </label>
              <textarea
                id="profile-address"
                rows={3}
                value={form.address}
                onChange={(event) => setForm({ ...form, address: event.target.value })}
                className="field-input resize-none"
                placeholder="Area, city"
              />
            </div>
          </div>

          <button type="submit" className="btn-clay mt-5" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save changes
          </button>
        </form>
      </div>
    </div>
  );
}
