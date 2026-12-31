import { Suspense } from "react";
import type { Metadata } from "next";
import { PackagesBrowser } from "@/components/packages/packages-browser";
import { PageSkeleton } from "@/components/ui";

export const metadata: Metadata = {
  title: "All catering packages",
  description:
    "Search, filter and sort catering packages by category, price per person and guest count. Every menu item listed.",
};

export default function PackagesPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-16">
          <PageSkeleton rows={6} />
        </div>
      }
    >
      <PackagesBrowser />
    </Suspense>
  );
}
