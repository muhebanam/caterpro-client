"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { BadgeCheck, Building2, Clock, Loader2, Send, TrendingUp } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { useSession } from "@/lib/session";
import { formatDate } from "@/lib/format";
import type { ManagerApplication } from "@/lib/types";
import { SectionHeading, SmartImage } from "@/components/ui";

const steps = [
  {
    title: "Apply with your business details",
    description:
      "Tell us about your kitchen, your specialty and the events you handle best. Ten minutes, not ten calls.",
  },
  {
    title: "Admin review",
    description:
      "Our team verifies your business information. Approved partners get the manager role and a business profile.",
  },
  {
    title: "Publish packages & start booking",
    description:
      "Add packages with fixed per-person pricing and full menus. Requests land in your dashboard instantly.",
  },
];

export default function BecomePartnerPage() {
  const { user, loading: sessionLoading, refresh } = useSession();
  const [application, setApplication] = useState<ManagerApplication | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    businessName: "",
    contactNumber: "",
    address: "",
    description: "",
    experienceYears: "1",
  });

  useEffect(() => {
    if (!user) return;
    setLoadingStatus(true);
    apiFetch<ManagerApplication | null>("/api/profile/manager-application")
      .then((response) => setApplication(response.data))
      .catch(() => setApplication(null))
      .finally(() => setLoadingStatus(false));
  }, [user]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await apiFetch<ManagerApplication>("/api/profile/manager-application", {
        method: "POST",
        body: { ...form, experienceYears: Number(form.experienceYears) },
      });
      setApplication(response.data);
      await refresh();
      toast.success(response.message ?? "Application submitted");
    } catch (submissionError) {
      const message =
        submissionError instanceof ApiError ? submissionError.message : "Could not submit application.";
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  const isManager = user?.role === "manager";
  const pending = application?.status === "pending";

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="container-page grid gap-10 py-16 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow">Catering partners</p>
            <h1 className="display-hero mt-5">
              Your kitchen, on every
              <span className="italic text-clay-600"> celebration table</span> in the city.
            </h1>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ink-soft">
              CaterPro gives catering houses a calm, organised way to publish menus, receive requests and
              get paid. We handle the discovery and the paperwork; you handle the food.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-ink/10 pt-6">
              {[
                { value: "Fixed", label: "Package pricing" },
                { value: "1 queue", label: "All requests" },
                { value: "After", label: "Service payment" },
              ].map((item) => (
                <div key={item.label}>
                  <p className="font-display text-2xl">{item.value}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.1em] text-ink-muted">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <SmartImage
              src="https://images.pexels.com/photos/941861/pexels-photo-941861.jpeg?auto=compress&cs=tinysrgb&w=1400"
              alt="Chef preparing dishes for an event"
              wrapperClassName="arch aspect-[4/3] border border-ink/10 shadow-lift"
            />
            <div className="ticket absolute -bottom-6 left-4 w-56 p-4 shadow-lift sm:left-8">
              <div className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-olive-500" />
                <p className="text-xs font-semibold">Verified partner badge</p>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-ink-muted">
                Approved by the CaterPro team after a business review.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-cream-deep/60 py-16">
        <div className="container-page">
          <SectionHeading
            eyebrow="How partnership works"
            title="Three steps, one dashboard."
            description="We only work with catering businesses that can commit to published menus and fixed pricing."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step.title} className="card-surface p-6">
                <p className="font-display text-3xl text-clay-500/40">0{index + 1}</p>
                <h3 className="mt-3 font-display text-xl">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionHeading
              eyebrow="Apply now"
              title="Tell us about your catering business"
              description="Applications are reviewed by the CaterPro admin team. You'll keep your customer account — we'll upgrade it to a manager role once approved."
            />

            <div className="mt-8 space-y-4">
              {[
                {
                  icon: <Building2 className="h-4 w-4" />,
                  title: "Business profile",
                  text: "Business name, address and a short description customers will see on every package.",
                },
                {
                  icon: <Clock className="h-4 w-4" />,
                  title: "Review timeline",
                  text: "Most applications are reviewed within 48 hours. You can track the status here.",
                },
                {
                  icon: <TrendingUp className="h-4 w-4" />,
                  title: "Revenue clarity",
                  text: "See paid revenue, awaiting payments and successful transactions in your dashboard.",
                },
              ].map((item) => (
                <div key={item.title} className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream-deep text-clay-600">
                    {item.icon}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface p-6 sm:p-8">
            {sessionLoading || loadingStatus ? (
              <div className="space-y-3">
                <div className="skeleton h-7 w-1/2" />
                <div className="skeleton h-4 w-3/4" />
                <div className="skeleton h-24 w-full" />
              </div>
            ) : !user ? (
              <div className="text-center">
                <h3 className="font-display text-2xl">Sign in to apply</h3>
                <p className="mt-2 text-sm text-ink-muted">
                  Partner applications are tied to your CaterPro account so you can track approval.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <Link href="/login?next=/become-a-partner" className="btn-clay">
                    Sign in
                  </Link>
                  <Link href="/register?next=/become-a-partner" className="btn-outline">
                    Create account
                  </Link>
                </div>
              </div>
            ) : isManager ? (
              <div className="text-center">
                <BadgeCheck className="mx-auto h-10 w-10 text-olive-500" />
                <h3 className="mt-3 font-display text-2xl">You&apos;re already a partner</h3>
                <p className="mt-2 text-sm text-ink-muted">
                  Manage packages, requests and payments from your manager dashboard.
                </p>
                <Link href="/dashboard/manager" className="btn-clay mt-6">
                  Open manager dashboard
                </Link>
              </div>
            ) : pending ? (
              <div>
                <span className="chip border-saffron-300 bg-saffron-100 text-saffron-600">
                  Pending review
                </span>
                <h3 className="mt-4 font-display text-2xl">Application received</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  We&apos;re reviewing <strong>{application?.businessName}</strong>. Submitted on{" "}
                  {formatDate(application?.createdAt)}. You&apos;ll receive the manager role once approved.
                </p>
                <div className="mt-5 rounded-xl bg-cream p-4 text-xs leading-relaxed text-ink-muted">
                  While you wait, prepare your package menus and per-person pricing. You&apos;ll need at
                  least one menu item per package.
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {application?.status === "rejected" ? (
                  <div className="rounded-xl bg-red-50 px-4 py-3 text-xs text-red-700">
                    Your previous application was rejected
                    {application.reviewNote ? `: ${application.reviewNote}` : "."} You can apply again with
                    updated details.
                  </div>
                ) : null}

                <div>
                  <label htmlFor="businessName" className="field-label">
                    Business name
                  </label>
                  <input
                    id="businessName"
                    value={form.businessName}
                    onChange={(event) => setForm({ ...form, businessName: event.target.value })}
                    className="field-input"
                    placeholder="Nokshi Catering House"
                    required
                    minLength={2}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contactNumber" className="field-label">
                      Contact number
                    </label>
                    <input
                      id="contactNumber"
                      value={form.contactNumber}
                      onChange={(event) => setForm({ ...form, contactNumber: event.target.value })}
                      className="field-input"
                      placeholder="+880 1XXX XXXXXX"
                      required
                      minLength={6}
                    />
                  </div>
                  <div>
                    <label htmlFor="experience" className="field-label">
                      Years of experience
                    </label>
                    <input
                      id="experience"
                      type="number"
                      min={0}
                      max={80}
                      value={form.experienceYears}
                      onChange={(event) => setForm({ ...form, experienceYears: event.target.value })}
                      className="field-input"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="address" className="field-label">
                    Business address
                  </label>
                  <input
                    id="address"
                    value={form.address}
                    onChange={(event) => setForm({ ...form, address: event.target.value })}
                    className="field-input"
                    placeholder="House, road, area, city"
                    required
                    minLength={5}
                  />
                </div>

                <div>
                  <label htmlFor="description" className="field-label">
                    About your business
                  </label>
                  <textarea
                    id="description"
                    rows={4}
                    value={form.description}
                    onChange={(event) => setForm({ ...form, description: event.target.value })}
                    className="field-input resize-none"
                    placeholder="Your specialty, typical events, kitchen capacity…"
                    required
                    minLength={30}
                  />
                  <p className="mt-1 text-[11px] text-ink-muted">
                    {form.description.length}/30 characters minimum
                  </p>
                </div>

                {error ? (
                  <p className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">{error}</p>
                ) : null}

                <button type="submit" className="btn-clay w-full" disabled={submitting}>
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  Submit application
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
