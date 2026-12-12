import { BadgeCheck, CircleHelp, Hourglass } from "lucide-react";
import type { VerificationStatus } from "@/types";
import { cn } from "@/lib/utils";

export const STATUS_LABELS: Record<VerificationStatus, string> = {
  verified: "Verified",
  pending: "Pending verification",
  unverifiable: "Could not be verified",
};

const STYLES: Record<VerificationStatus, string> = {
  verified: "bg-teal-soft text-teal-ink border-teal/40",
  pending: "bg-amber-soft text-amber-ink border-amber/50",
  unverifiable: "bg-muted text-muted-foreground border-input",
};

const ICONS = { verified: BadgeCheck, pending: Hourglass, unverifiable: CircleHelp };

export function StatusBadge({ status, className }: { status: VerificationStatus; className?: string }) {
  const Icon = ICONS[status];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        STYLES[status],
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  );
}
