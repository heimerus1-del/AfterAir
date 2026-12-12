import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Quiet inline note for medical-safety and "reported, not clinical" reminders. */
export function SafetyNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-start gap-2 rounded-md bg-teal-soft px-3 py-2.5 text-sm text-accent-foreground", className)}>
      <Info className="mt-0.5 size-4 shrink-0 text-teal-ink" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
