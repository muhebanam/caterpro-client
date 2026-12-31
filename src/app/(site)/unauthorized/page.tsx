import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export const metadata = { title: "Access restricted" };

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-6">
      <div className="card-surface w-full max-w-lg p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-clay-50 text-clay-600">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="mt-6 font-display text-3xl">You can&apos;t open this door</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          Your account role doesn&apos;t include access to this area. If you believe this is a mistake,
          contact the CaterPro team and we&apos;ll sort it out.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/" className="btn-clay">
            Return home
          </Link>
          <Link href="/dashboard" className="btn-outline">
            Go to my dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
