"use client";

import { useTranslations } from "next-intl";
import { Fragment } from "react";
import { AgentAvatar } from "@/components/AgentAvatar";
import { NodeConnector, PatternNode } from "@/components/PatternNode";
import { StreamedMarkdown } from "@/components/StreamedMarkdown";
import { useTraceLog } from "@/features/demo/context/TraceLogContext";
import { PIPELINE_GENRES, usePipelineRun } from "../hooks/usePipelineRun";

export function PipelineTab() {
  const t = useTranslations("demo");
  const tPipeline = useTranslations("demo.pipeline");
  const { log } = useTraceLog();
  const { genre, setGenre, status, run, running } = usePipelineRun();

  const steps = [
    { key: "fetch", label: "FETCH", sub: "Query sample data by genre" },
    { key: "filter", label: "FILTER", sub: "averageScore ≥ 70" },
    { key: "rank", label: "RANK", sub: "sort by score, desc" },
    { key: "summarize", label: "SUMMARIZE", sub: "language model writes the digest" },
  ] as const;

  const pipelineLog = log.filter((entry) => entry.tag === "pipeline").slice(-10);

  return (
    <div>
      <div className="font-mono mb-2.5 text-xs tracking-[0.12em] text-paper/50">
        {tPipeline("eyebrow")}
      </div>
      <div className="mb-4 flex items-center gap-5">
        <AgentAvatar agent="eris" alt={tPipeline("avatarAlt")} />
        <h2 className="font-display text-[clamp(40px,6vw,80px)] tracking-[0.01em]">
          {tPipeline("title")}
        </h2>
      </div>
      <p className="font-sans mb-8 max-w-[640px] text-[15px] leading-[1.65] text-paper/75">
        {tPipeline("intro")}
      </p>

      <div className="mb-8 flex flex-wrap items-center gap-3">
        <select
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
          className="border border-paper/30 bg-paper px-[14px] py-3 text-sm text-ink"
        >
          {PIPELINE_GENRES.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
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
          {running ? tPipeline("runningLabel") : tPipeline("runLabel")}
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
            {pipelineLog.map((entry) => (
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
