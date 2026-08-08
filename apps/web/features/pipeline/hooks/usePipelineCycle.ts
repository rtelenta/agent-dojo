"use client";

import type { NodeStatus } from "@/components/PatternNode";
import { useIntervalTick } from "@/hooks/useIntervalTick";

const STEPS = [
  { label: "FETCH", sub: "Query sample data: seasonal anime, 2026" },
  { label: "FILTER", sub: "meanScore ≥ 75, status: FINISHED" },
  { label: "RANK", sub: "sort by popularity, desc" },
  { label: "SUMMARIZE", sub: "generate a 5-title digest" },
] as const;

const CYCLE_LENGTH = 6;
const INTERVAL_MS = 900;

export type PipelineCycleStep = {
  label: string;
  sub: string;
  status: NodeStatus;
};

/** Purely decorative auto-cycling phase for the landing page's Pipeline diagram. */
export function usePipelineCycle(): PipelineCycleStep[] {
  const tick = useIntervalTick(INTERVAL_MS);
  const phase = tick % CYCLE_LENGTH;

  return STEPS.map((step, i) => {
    const status: NodeStatus =
      phase >= 4 ? "done" : i === phase ? "running" : i < phase ? "done" : "queued";
    return { ...step, status };
  });
}
