"use client";

import { useParams } from "next/navigation";
import { PackageDetail } from "@/components/packages/package-detail";

export default function PackageDetailPage() {
  const params = useParams<{ id: string }>();
  return <PackageDetail id={String(params.id)} />;
}
