"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/shell";
import { useSession } from "@/lib/session";

const ROLE_SEGMENTS: Record<string, string> = {
  customer: "customer",
  manager: "manager",
  admin: "admin",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    const segment = pathname.split("/")[2];
    if (segment && ROLE_SEGMENTS[user.role] !== segment) {
      router.replace("/unauthorized");
    }
  }, [loading, user, pathname, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <div className="flex flex-col items-center gap-3">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-ink/15 border-t-clay-500" />
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
            Loading your workspace
          </p>
        </div>
      </div>
    );
  }

  return <DashboardShell role={user.role}>{children}</DashboardShell>;
}
