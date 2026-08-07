"use client";

import { Fragment } from "react";
import { NodeConnector, PatternNode } from "@/components/PatternNode";
import { usePipelineCycle } from "../hooks/usePipelineCycle";

export function PipelineDiagram() {
  const steps = usePipelineCycle();

  return (
    <div className="flex flex-wrap items-stretch gap-3.5">
      {steps.map((step, i) => (
        <Fragment key={step.label}>
          {i > 0 && <NodeConnector />}
          <PatternNode status={step.status} label={step.label} sub={step.sub} />
        </Fragment>
      ))}
    </div>
  );
}
