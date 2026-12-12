import { cn } from "@/lib/utils";

/** AfterAir mark: a ring that fades open around a point that stays. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-8", className)} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-navy" />
      <circle
        cx="32"
        cy="32"
        r="17"
        fill="none"
        strokeWidth="5"
        strokeDasharray="72 35"
        strokeLinecap="round"
        transform="rotate(-50 32 32)"
        className="stroke-teal"
      />
      <circle cx="32" cy="32" r="6" className="fill-amber" />
    </svg>
  );
}

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className={tone === "light" ? "rounded-[9px] ring-1 ring-navy-line" : undefined} />
      <span
        className={cn(
          "font-display text-xl font-medium tracking-tight",
          tone === "light" ? "text-sidebar-foreground" : "text-foreground",
        )}
      >
        AfterAir
      </span>
    </span>
  );
}
