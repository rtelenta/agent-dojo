"use client";

import { useTranslations } from "next-intl";
import { Fragment } from "react";
import { AgentAvatar } from "@/components/AgentAvatar";
import { NodeConnector, PatternNode } from "@/components/PatternNode";
import { StreamedMarkdown } from "@/components/StreamedMarkdown";
import { useTraceLog } from "@/features/demo/context/TraceLogContext";
import { useReflectionRun } from "../hooks/useReflectionRun";

export function ReflectionTab() {
  const t = useTranslations("demo");
  const tReflection = useTranslations("demo.reflection");
  const { log } = useTraceLog();
  const { title, setTitle, status, run, running } = useReflectionRun();

  const steps = [
    { key: "draft", label: "DRAFT", sub: "Language model writes first pass" },
    { key: "critique", label: "CRITIQUE", sub: "Language model reviews the draft" },
    { key: "revise", label: "REVISE", sub: "Language model finalizes it" },
  ] as const;

  const reflectionLog = log
    .filter((entry) => entry.tag === "reflection")
    .slice(-14);

  return (
    <div>
      <div className="font-mono mb-2.5 text-xs tracking-[0.12em] text-paper/50">
        {tReflection("eyebrow")}
      </div>
      <div className="mb-4 flex items-center gap-5">
        <AgentAvatar agent="eris" alt={tReflection("avatarAlt")} />
        <h2 className="font-display text-[clamp(40px,6vw,80px)] tracking-[0.01em]">
          {tReflection("title")}
        </h2>
      </div>
      <p className="font-sans mb-8 max-w-[640px] text-[15px] leading-[1.65] text-paper/75">
        {tReflection("intro")}
      </p>

      <div className="mb-8 flex flex-wrap items-center gap-3">
        <input
          type="text"
          placeholder={tReflection("placeholder")}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && run()}
          className="min-w-[280px] border border-paper/30 bg-paper px-[14px] py-3 text-sm text-ink"
        />
        <button
          type="button"
          onClick={run}
          disabled={running}
          className={`font-mono border px-[22px] py-3 text-xs tracking-[0.1em] ${
            running
              ? "cursor-default border-paper/25 text-paper/40"
              : "cursor-pointer border-teal text-teal"
          }`}
        >
          {running ? tReflection("runningLabel") : tReflection("runLabel")}
        </button>
      </div>

      <div className="border border-paper/16 p-10">
        <div className="flex flex-wrap items-stretch gap-4">
          {steps.map((step, i) => (
            <Fragment key={step.key}>
              {i > 0 && <NodeConnector />}
              <PatternNode
                status={status[step.key]}
                label={step.label}
                sub={step.sub}
                showStatusLabel
              />
            </Fragment>
          ))}
        </div>

        <div className="mt-7 border-t border-paper/16 pt-4">
          <div className="font-mono mb-2 text-[10px] tracking-[0.1em] text-paper/40">
            {t("traceLog")}
          </div>
          <div className="font-mono max-h-[220px] overflow-y-auto text-xs leading-[1.7] text-teal">
            {reflectionLog.map((entry) => (
              <div key={entry.id}>
                {entry.time} —{" "}
                {entry.markdown ? <StreamedMarkdown text={entry.message} /> : entry.message}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
