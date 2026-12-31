import { notFound } from "next/navigation";
import { PackageDetail } from "@/components/packages/package-detail";

const API_URL = (
  process.env.API_PROXY_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:5000"
).replace(/\/$/, "");

export const dynamic = "force-dynamic";

export default async function PackageDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let missing = false;
  try {
    const response = await fetch(`${API_URL}/api/packages/${encodeURIComponent(id)}`, {
      cache: "no-store",
    });
    missing = response.status === 404;
  } catch {
    // If the API is unreachable the client component renders its own error state.
  }

  if (missing) notFound();

  return <PackageDetail id={id} />;
}
