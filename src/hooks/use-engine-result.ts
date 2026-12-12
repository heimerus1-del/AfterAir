import { useEffect, useState } from "react";
import { getEngine, type EngineInput, type EngineResult } from "@/services/exposure-engine";

/** Runs the registered exposure engine whenever the reported records change. */
export function useEngineResult(input: EngineInput): { result: EngineResult | null; failed: boolean } {
  const [result, setResult] = useState<EngineResult | null>(null);
  const [failed, setFailed] = useState(false);
  const { answers, journal, windowDays } = input;

  useEffect(() => {
    let cancelled = false;
    getEngine()
      .analyse({ answers, journal, windowDays })
      .then((next) => {
        if (cancelled) return;
        setResult(next);
        setFailed(false);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [answers, journal, windowDays]);

  return { result, failed };
}
