import Link from "next/link";
import { Logo } from "@/components/layout/logo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-6 text-center">
      <Logo />
      <p className="mt-16 font-display text-[7rem] leading-none text-clay-500/20">404</p>
      <h1 className="mt-2 font-display text-4xl">This table isn&apos;t set.</h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-muted">
        The page you were looking for has been moved, removed, or never existed. Let&apos;s get you back
        to something delicious.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="btn-clay">
          Back to home
        </Link>
        <Link href="/packages" className="btn-outline">
          Browse catering packages
        </Link>
      </div>
    </main>
  );
}
