"use client";

import { PatternNode } from "@/components/PatternNode";
import { useOrchestratorCycle } from "../hooks/useOrchestratorCycle";

export function OrchestratorDiagram() {
  const { hubStatus, workers } = useOrchestratorCycle();

  return (
    <div className="flex flex-col items-center">
      <PatternNode
        status={hubStatus}
        label="ORCHESTRATOR"
        sub="Chainsaw Man"
        align="center"
      />
      <div className="h-[26px] w-px bg-paper/30" />
      <div className="h-px w-[min(560px,100%)] bg-paper/30" />
      <div className="mt-[26px] flex flex-wrap justify-center gap-6">
        {workers.map((worker) => (
          <div key={worker.label} className="flex flex-col items-center">
            <div className="h-[18px] w-px bg-paper/30" />
            <PatternNode
              status={worker.status}
              label={worker.label}
              sub={worker.sub}
              size="sm"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
