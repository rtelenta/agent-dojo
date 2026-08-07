"use client";

import { Fragment } from "react";
import { NodeConnector, PatternNode } from "@/components/PatternNode";
import { useReflectionCycle } from "../hooks/useReflectionCycle";

export function ReflectionDiagram() {
  const { steps, iteration } = useReflectionCycle();

  return (
    <div>
      <div className="font-mono mb-5 text-xs text-paper/55">
        Subject: Frieren: Beyond Journey&apos;s End · Pass {iteration} of 3
      </div>
      <div className="flex flex-wrap items-stretch gap-3.5">
        {steps.map((step, i) => (
          <Fragment key={step.label}>
            {i > 0 && <NodeConnector />}
            <PatternNode
              status={step.status}
              label={step.label}
              sub={step.sub}
            />
          </Fragment>
        ))}
      </div>
    </div>
  );
}
