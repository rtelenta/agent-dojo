"use client";

import type { NodeStatus } from "@/components/PatternNode";
import { useIntervalTick } from "@/hooks/useIntervalTick";

const STEPS = [
  { label: "DRAFT", sub: "Write a blurb for the subject" },
  { label: "CRITIQUE", sub: "Check tone, spoilers, length" },
  { label: "REVISE", sub: "Incorporate the feedback" },
] as const;

const CYCLE_LENGTH = 5;
const INTERVAL_MS = 1300;

export type ReflectionCycleStep = {
  label: string;
  sub: string;
  status: NodeStatus;
};

/** Purely decorative auto-cycling phase for the landing page's Reflection diagram. */
export function useReflectionCycle(): {
  steps: ReflectionCycleStep[];
  iteration: number;
} {
  const tick = useIntervalTick(INTERVAL_MS);
  const phase = tick % CYCLE_LENGTH;
  const iteration = (Math.floor(tick / CYCLE_LENGTH) % 3) + 1;

  const steps = STEPS.map((step, i) => {
    const status: NodeStatus =
      phase >= 3 ? "done" : i === phase ? "running" : i < phase ? "done" : "queued";
    return { ...step, status };
  });

  return { steps, iteration };
}
