import { OptionGroup } from "@/components/shared/OptionGroup";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { AnswerValue, Question } from "@/types";

/** Renders one assessment question from its definition. Holds no state of its own. */
export function QuestionField({
  question,
  value,
  onChange,
}: {
  question: Question;
  value: AnswerValue | undefined;
  onChange: (value: AnswerValue | null) => void;
}) {
  const labelId = `q-${question.id}-label`;
  const inputId = `q-${question.id}`;
  const isChoice = question.kind === "single" || question.kind === "multi";
  const optional = question.optional ? (
    <span className="ml-2 text-sm font-normal text-muted-foreground">Optional</span>
  ) : null;

  return (
    <div className="flex flex-col gap-3">
      <div>
        {isChoice ? (
          <p id={labelId} className="font-medium">
            {question.label}
            {optional}
          </p>
        ) : (
          <label id={labelId} htmlFor={inputId} className="font-medium">
            {question.label}
            {optional}
          </label>
        )}
        {question.help ? <p className="mt-1 text-sm text-muted-foreground">{question.help}</p> : null}
      </div>

      {question.kind === "single" ? (
        <OptionGroup
          kind="single"
          options={question.options ?? []}
          labelledBy={labelId}
          value={typeof value === "string" ? value : null}
          onChange={onChange}
        />
      ) : null}

      {question.kind === "multi" ? (
        <OptionGroup
          kind="multi"
          options={question.options ?? []}
          labelledBy={labelId}
          value={Array.isArray(value) ? value : []}
          onChange={onChange}
        />
      ) : null}

      {question.kind === "number" ? (
        <div className="flex items-center gap-2">
          <Input
            id={inputId}
            type="number"
            inputMode="numeric"
            min={0}
            max={question.max}
            className="h-11 w-28 bg-card"
            value={typeof value === "number" ? value : ""}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === "") return onChange(null);
              const n = Number(raw);
              if (!Number.isFinite(n) || n < 0) return;
              onChange(Math.min(Math.round(n), question.max ?? n));
            }}
          />
          {question.unit ? <span className="text-sm text-muted-foreground">{question.unit}</span> : null}
        </div>
      ) : null}

      {question.kind === "text" ? (
        <Textarea
          id={inputId}
          rows={2}
          maxLength={400}
          className="bg-card"
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : null}
    </div>
  );
}
