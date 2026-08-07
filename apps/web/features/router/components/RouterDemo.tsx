"use client";

import { PatternNode, patternNodeClassName } from "@/components/PatternNode";
import {
  ROUTER_LANES,
  ROUTER_TITLES,
  useRouterDemo,
} from "../hooks/useRouterDemo";

const PHASE_TEXT: Record<string, string> = {
  idle: "Select a title to route.",
  classifying: "Classifying genre…",
  routing: "Routing to specialist agent…",
  done: "Routed. Output below.",
};

export function RouterDemo() {
  const { phase, selectedId, matchedLane, select } = useRouterDemo();

  return (
    <div>
      <div className="font-mono mb-5 min-h-[18px] text-xs text-teal/90">
        {PHASE_TEXT[phase]}
      </div>

      <div className="font-mono mb-2 text-[10px] tracking-[0.08em] text-paper/45">
        SELECT A TITLE
      </div>
      <div className="mb-7 flex flex-wrap gap-3">
        {ROUTER_TITLES.map((title) => {
          const isSelected = selectedId === title.id && phase !== "idle";
          return (
            <button
              key={title.id}
              type="button"
              onClick={() => select(title.id)}
              className={patternNodeClassName(
                isSelected ? "running" : "queued",
                "cursor-pointer text-left",
              )}
            >
              <div className="font-display text-[17px] tracking-[0.03em]">
                {title.title}
              </div>
              <div className="mt-1 text-[11px] text-ink/60">
                {title.genre}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mb-6 flex justify-center">
        <PatternNode
          status={
            phase === "classifying" || phase === "routing"
              ? "running"
              : "queued"
          }
          label="GENRE CLASSIFIER"
          align="center"
          size="sm"
        />
      </div>

      <div className="font-mono mb-2 text-[10px] tracking-[0.08em] text-paper/45">
        SPECIALIST AGENTS
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
        {ROUTER_LANES.map((lane) => {
          const isMatch = lane.id === matchedLane;
          const status =
            isMatch && phase === "routing"
              ? "running"
              : isMatch && phase === "done"
                ? "done"
                : "queued";
          return (
            <PatternNode
              key={lane.id}
              status={status}
              label={lane.label}
              sub={status === "done" ? lane.output : undefined}
              size="sm"
            />
          );
        })}
      </div>
    </div>
  );
}
