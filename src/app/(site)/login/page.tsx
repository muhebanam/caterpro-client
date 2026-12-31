"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useSession } from "@/lib/session";
import { Logo } from "@/components/layout/logo";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.57 5.57 0 01-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0012 24z"
      />
      <path fill="#FBBC05" d="M5.27 14.29A7.2 7.2 0 014.9 12c0-.8.14-1.57.37-2.29V6.62H1.29A11.99 11.99 0 000 12c0 1.94.47 3.77 1.29 5.38l3.98-3.09z" />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
      />
    </svg>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const { refresh } = useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) {
        setError(result.error.message ?? "Invalid email or password.");
        return;
      }

      await refresh();
      toast.success("Welcome back to CaterPro");
      router.push(next ?? "/dashboard");
      router.refresh();
    } catch {
      setError("We couldn't sign you in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setSocialLoading(true);
    setError("");
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}${next ?? "/dashboard"}`,
      });
    } catch {
      setError("Google sign-in isn't configured yet. Use email and password for now.");
      setSocialLoading(false);
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-76px)] lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative hidden overflow-hidden lg:block">
        <img
          src="https://images.pexels.com/photos/262978/pexels-photo-262978.jpeg?auto=compress&cs=tinysrgb&w=1400"
          alt="Dining room prepared for an event"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-ink/90 via-ink/50 to-transparent" />
        <div className="relative flex h-full flex-col justify-between p-12 text-cream">
          <Logo invert />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-saffron-500">
              Welcome back
            </p>
            <h2 className="mt-4 max-w-md font-display text-4xl leading-tight">
              Your event, your table, your dashboard.
            </h2>
            <p className="mt-4 max-w-sm text-sm text-cream/70">
              Pick up where you left off — pending requests, confirmed events and payments all in one
              place.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-cream/60">
            <ShieldCheck className="h-4 w-4 text-saffron-500" />
            JWT sessions · HTTP-only cookies · role-based access
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-14 sm:px-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden">
            <Logo />
          </div>
          <h1 className="mt-8 font-display text-4xl lg:mt-0">Sign in</h1>
          <p className="mt-2 text-sm text-ink-muted">
            New to CaterPro?{" "}
            <Link href="/register" className="font-semibold text-clay-600 hover:underline">
              Create an account
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label htmlFor="email" className="field-label">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="field-input"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="field-label">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Your password"
                  className="field-input pr-12"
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
            </div>

            {error ? (
              <p className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">{error}</p>
            ) : null}

            <button type="submit" className="btn-clay w-full" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Sign in
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-ink-muted">
            <span className="h-px flex-1 bg-ink/10" /> or <span className="h-px flex-1 bg-ink/10" />
          </div>

          <button type="button" onClick={handleGoogle} className="btn-outline w-full" disabled={socialLoading}>
            {socialLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon />}
            Continue with Google
          </button>

          <div className="mt-6 rounded-xl2 border border-ink/10 bg-cream-card p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              <Sparkles className="h-3.5 w-3.5 text-saffron-500" /> Demo accounts (after seeding)
            </p>
            <div className="mt-2 space-y-1 text-xs text-ink-soft">
              <p>customer@caterpro.app · CaterPro@123</p>
              <p>manager@caterpro.app · CaterPro@123</p>
              <p>admin@caterpro.app · CaterPro@123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="container-page py-20 text-sm text-ink-muted">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}
