"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useSession } from "@/lib/session";
import { Logo } from "@/components/layout/logo";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const { refresh } = useSession();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    password: "",
    confirm: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const passwordStrong = form.password.length >= 8;
  const passwordsMatch = form.password.length > 0 && form.password === form.confirm;

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    if (!passwordStrong) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (!passwordsMatch) {
      setError("Passwords do not match.");
      return;
    }
    if (!accepted) {
      setError("Please accept the terms to continue.");
      return;
    }

    setLoading(true);
    try {
      const result = await authClient.signUp.email({
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        address: form.city,
      } as never);

      if (result.error) {
        setError(result.error.message ?? "Could not create your account.");
        return;
      }

      await refresh();
      toast.success("Account created — welcome to CaterPro!");
      router.push(next ?? "/dashboard/customer");
      router.refresh();
    } catch {
      setError("Something went wrong while creating your account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-76px)] lg:grid-cols-[0.95fr_1.05fr]">
      <div className="order-2 relative hidden overflow-hidden lg:order-1 lg:block">
        <img
          src="https://images.pexels.com/photos/1109197/pexels-photo-1109197.jpeg?auto=compress&cs=tinysrgb&w=1400"
          alt="Celebration table with warm lighting"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-ink/90 via-ink/40 to-transparent" />
        <div className="relative flex h-full flex-col justify-between p-12 text-cream">
          <Logo invert />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-saffron-500">
              Join CaterPro
            </p>
            <h2 className="mt-4 max-w-md font-display text-4xl leading-tight">
              One account for every celebration you host.
            </h2>
            <ul className="mt-6 space-y-2.5 text-sm text-cream/75">
              {["Request bookings in minutes", "Track every status change", "Pay securely after the event"].map(
                (item) => (
                  <li key={item} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-saffron-500" /> {item}
                  </li>
                ),
              )}
            </ul>
          </div>
          <p className="text-xs text-cream/50">No subscription. No hidden charges.</p>
        </div>
      </div>

      <div className="order-1 flex items-center justify-center px-5 py-14 sm:px-10 lg:order-2">
        <div className="w-full max-w-md">
          <div className="lg:hidden">
            <Logo />
          </div>
          <h1 className="mt-8 font-display text-4xl lg:mt-0">Create your account</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Already with us?{" "}
            <Link href="/login" className="font-semibold text-clay-600 hover:underline">
              Sign in
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label htmlFor="name" className="field-label">
                Full name
              </label>
              <input
                id="name"
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
                placeholder="Ayesha Rahman"
                className="field-input"
                required
                minLength={2}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-email" className="field-label">
                  Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) => update("email", event.target.value)}
                  placeholder="you@example.com"
                  className="field-input"
                  required
                />
              </div>
              <div>
                <label htmlFor="reg-phone" className="field-label">
                  Phone
                </label>
                <input
                  id="reg-phone"
                  value={form.phone}
                  onChange={(event) => update("phone", event.target.value)}
                  placeholder="+880 1XXX XXXXXX"
                  className="field-input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-city" className="field-label">
                City / address <span className="normal-case tracking-normal">(optional)</span>
              </label>
              <input
                id="reg-city"
                value={form.city}
                onChange={(event) => update("city", event.target.value)}
                placeholder="Dhanmondi, Dhaka"
                className="field-input"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-password" className="field-label">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(event) => update("password", event.target.value)}
                    placeholder="Min 8 characters"
                    className="field-input pr-11"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-ink-muted hover:bg-cream-deep"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {form.password ? (
                  <p className={`mt-1 text-[11px] ${passwordStrong ? "text-olive-500" : "text-clay-600"}`}>
                    {passwordStrong ? "Strong enough" : "At least 8 characters"}
                  </p>
                ) : null}
              </div>
              <div>
                <label htmlFor="reg-confirm" className="field-label">
                  Confirm password
                </label>
                <input
                  id="reg-confirm"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={form.confirm}
                  onChange={(event) => update("confirm", event.target.value)}
                  placeholder="Repeat password"
                  className="field-input"
                  required
                />
                {form.confirm ? (
                  <p className={`mt-1 text-[11px] ${passwordsMatch ? "text-olive-500" : "text-clay-600"}`}>
                    {passwordsMatch ? "Passwords match" : "Passwords don't match"}
                  </p>
                ) : null}
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-muted">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(event) => setAccepted(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-ink/30 text-clay-500 focus:ring-clay-500"
              />
              I agree to CaterPro&apos;s terms and privacy policy, and I understand new accounts start as
              customers.
            </label>

            {error ? (
              <p className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">{error}</p>
            ) : null}

            <button type="submit" className="btn-clay w-full" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Create account
            </button>
          </form>

          <p className="mt-6 text-center text-[11px] text-ink-muted">
            Want to cater with us?{" "}
            <Link href="/become-a-partner" className="font-semibold text-clay-600 hover:underline">
              Apply as a catering partner
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="container-page py-20 text-sm text-ink-muted">Loading…</div>}>
      <RegisterForm />
    </Suspense>
  );
}
