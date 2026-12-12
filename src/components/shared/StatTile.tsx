import type { LucideIcon } from "lucide-react";

export function StatTile({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
}) {
  return (
    <div className="panel flex flex-col gap-3 p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="eyebrow text-muted-foreground">{label}</p>
        <Icon className="size-4 shrink-0 text-teal" aria-hidden="true" />
      </div>
      <p className="font-display text-4xl leading-none tracking-tight">{value}</p>
      <p className="text-sm text-muted-foreground">{detail}</p>
    </div>
  );
}
