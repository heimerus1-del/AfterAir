import { FlaskConical, UserRound } from "lucide-react";
import { useWorkspace } from "@/hooks/use-app-state";
import { actions } from "@/services/app-store";
import { cn } from "@/lib/utils";

/** Switches between the worker's own records and the synthetic demonstration records. */
export function WorkspaceSwitch() {
  const { mode } = useWorkspace();
  const options = [
    { id: "personal" as const, label: "My records", icon: UserRound },
    { id: "demo" as const, label: "Demo data", icon: FlaskConical },
  ];
  return (
    <div>
      <p className="eyebrow mb-2 text-sidebar-foreground/60">Viewing</p>
      <div role="radiogroup" aria-label="Records to view" className="grid grid-cols-2 gap-1 rounded-lg bg-sidebar-accent/60 p-1">
        {options.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={mode === id}
            onClick={() => actions.setMode(id)}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors",
              mode === id
                ? id === "demo"
                  ? "bg-amber text-navy-deep"
                  : "bg-sidebar-foreground text-navy-deep"
                : "text-sidebar-foreground/75 hover:text-sidebar-foreground",
            )}
          >
            <Icon className="size-3.5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
