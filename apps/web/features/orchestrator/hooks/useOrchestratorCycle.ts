"use client";

import type { NodeStatus } from "@/components/PatternNode";
import { useIntervalTick } from "@/hooks/useIntervalTick";

const WORKERS = [
  { label: "GENRE WORKER", sub: "Action, Dark Fantasy" },
  { label: "SCORE WORKER", sub: "meanScore 86 / 100" },
  { label: "SYNOPSIS WORKER", sub: "2-sentence summary" },
] as const;

const CYCLE_LENGTH = 5;
const INTERVAL_MS = 1100;

export type OrchestratorCycleWorker = {
  label: string;
  sub: string;
  status: NodeStatus;
};

/** Purely decorative auto-cycling phase for the landing page's Orchestrator diagram. */
export function useOrchestratorCycle(): {
  hubStatus: NodeStatus;
  workers: OrchestratorCycleWorker[];
} {
  const tick = useIntervalTick(INTERVAL_MS);
  const phase = tick % CYCLE_LENGTH;

  const hubStatus: NodeStatus =
    phase === 0 || phase === 2 ? "running" : phase >= 3 ? "done" : "queued";
  const workerStatus: NodeStatus =
    phase === 1 ? "running" : phase >= 3 ? "done" : "queued";

  return {
    hubStatus,
    workers: WORKERS.map((worker) => ({ ...worker, status: workerStatus })),
  };
}
