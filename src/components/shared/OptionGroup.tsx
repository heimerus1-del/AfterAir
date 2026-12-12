import { Check } from "lucide-react";
import type { Option } from "@/types";
import { cn } from "@/lib/utils";

interface BaseProps {
  options: readonly Option[];
  labelledBy: string;
  columns?: 1 | 2;
}

type Props =
  | (BaseProps & { kind: "single"; value: string | null; onChange: (value: string | null) => void })
  | (BaseProps & { kind: "multi"; value: string[]; onChange: (value: string[]) => void });

/** Large tap targets for choosing one or several options; works by touch and keyboard. */
export function OptionGroup(props: Props) {
  const { options, labelledBy, columns = 2 } = props;
  const isChecked = (v: string) => (props.kind === "single" ? props.value === v : props.value.includes(v));

  const toggle = (v: string) => {
    if (props.kind === "single") props.onChange(props.value === v ? null : v);
    else props.onChange(props.value.includes(v) ? props.value.filter((x) => x !== v) : [...props.value, v]);
  };

  return (
    <div
      role={props.kind === "single" ? "radiogroup" : "group"}
      aria-labelledby={labelledBy}
      className={cn("grid gap-2", columns === 2 && "sm:grid-cols-2")}
    >
      {options.map((option) => {
        const checked = isChecked(option.value);
        return (
          <button
            key={option.value}
            type="button"
            role={props.kind === "single" ? "radio" : "checkbox"}
            aria-checked={checked}
            onClick={() => toggle(option.value)}
            className={cn(
              "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-lg border px-3.5 py-3 text-left text-sm transition-colors",
              checked
                ? "border-teal bg-teal-soft text-accent-foreground"
                : "border-input bg-card hover:border-teal/60 hover:bg-teal-soft/40",
            )}
          >
            <span
              className={cn(
                "flex size-4.5 shrink-0 items-center justify-center border transition-colors",
                props.kind === "single" ? "rounded-full" : "rounded-[5px]",
                checked ? "border-teal-ink bg-teal-ink text-primary-foreground" : "border-input bg-background",
              )}
              aria-hidden="true"
            >
              {checked ? <Check className="size-3" strokeWidth={3} /> : null}
            </span>
            <span className="min-w-0">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
