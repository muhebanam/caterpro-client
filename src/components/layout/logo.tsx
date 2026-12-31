import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({
  className,
  invert = false,
}: {
  className?: string;
  invert?: boolean;
}) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2.5", className)} aria-label="CaterPro home">
      <span
        className={cn(
          "relative flex h-10 w-10 items-center justify-center rounded-[14px] border transition group-hover:-rotate-3",
          invert
            ? "border-cream/30 bg-cream/10 text-cream"
            : "border-ink/15 bg-ink text-cream",
        )}
      >
        <span className="font-display text-xl leading-none">C</span>
        <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-saffron-500 ring-2 ring-cream" />
      </span>
      <span className="leading-tight">
        <span
          className={cn(
            "block font-display text-[19px] tracking-tight",
            invert ? "text-cream" : "text-ink",
          )}
        >
          CaterPro
        </span>
        <span
          className={cn(
            "block text-[9px] font-semibold uppercase tracking-[0.22em]",
            invert ? "text-cream/60" : "text-ink-muted",
          )}
        >
          Catering, considered
        </span>
      </span>
    </Link>
  );
}
