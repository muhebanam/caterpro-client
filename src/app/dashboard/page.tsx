"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/session";

const HOME: Record<string, string> = {
  customer: "/dashboard/customer",
  manager: "/dashboard/manager",
  admin: "/dashboard/admin",
};

export default function DashboardIndexPage() {
  const { user, loading } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace(HOME[user.role] ?? "/dashboard/customer");
    }
  }, [loading, user, router]);

  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <p className="text-sm text-ink-muted">Opening your dashboard…</p>
    </div>
  );
}
