"use client";

import { useTranslations } from "next-intl";
import { AgentAvatar } from "@/components/AgentAvatar";
import { PatternNode, type NodeStatus } from "@/components/PatternNode";
import { StreamedMarkdown } from "@/components/StreamedMarkdown";
import { useTraceLog } from "@/features/demo/context/TraceLogContext";
import { useOrchestratorRun } from "../hooks/useOrchestratorRun";

export function OrchestratorTab() {
  const t = useTranslations("demo");
  const tOrchestrator = useTranslations("demo.orchestrator");
  const { log } = useTraceLog();
  const { title, setTitle, status, media, run, running } = useOrchestratorRun();

  const hubStatus: NodeStatus =
    status.compile === "done"
      ? "done"
      : status.compile === "running"
        ? "running"
        : status.genre !== "queued"
          ? "running"
          : "queued";

  const workers = [
    { key: "genre", label: "GENRE WORKER" },
    { key: "score", label: "SCORE WORKER" },
    { key: "synopsis", label: "SYNOPSIS WORKER" },
  ] as const;

  const orchestratorLog = log
    .filter((entry) => entry.tag === "orchestrator")
    .slice(-14);

  return (
    <div>
      <div className="font-mono mb-2.5 text-xs tracking-[0.12em] text-paper/50">
        {tOrchestrator("eyebrow")}
      </div>
      <div className="mb-4 flex items-center gap-5">
        <AgentAvatar agent="nina" alt={tOrchestrator("avatarAlt")} />
        <h2 className="font-display text-[clamp(36px,6vw,72px)] tracking-[0.01em]">
          {tOrchestrator("title")}
        </h2>
      </div>
      <p className="font-sans mb-8 max-w-[640px] text-[15px] leading-[1.65] text-paper/75">
        {tOrchestrator("intro")}
      </p>

      <div className="mb-8 flex flex-wrap items-center gap-3">
        <input
          type="text"
          placeholder={tOrchestrator("placeholder")}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && run()}
          className="min-w-[240px] border border-paper/30 bg-paper px-[14px] py-3 text-sm text-ink"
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
          {running ? tOrchestrator("runningLabel") : tOrchestrator("runLabel")}
        </button>
      </div>

      <div className="border border-paper/16 p-10">
        <div className="flex flex-col items-center">
          <PatternNode
            status={hubStatus}
            label="ORCHESTRATOR"
            sub={media?.title}
            align="center"
            showStatusLabel
          />
          <div className="h-[26px] w-px bg-paper/30" />
          <div className="h-px w-[min(560px,100%)] bg-paper/30" />
          <div className="mt-[26px] flex flex-wrap justify-center gap-6">
            {workers.map((worker) => (
              <div key={worker.key} className="flex flex-col items-center">
                <div className="h-[18px] w-px bg-paper/30" />
                <PatternNode
                  status={status[worker.key]}
                  label={worker.label}
                  size="sm"
                  showStatusLabel
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-7 border-t border-paper/16 pt-4">
          <div className="font-mono mb-2 text-[10px] tracking-[0.1em] text-paper/40">
            {t("traceLog")}
          </div>
          <div className="font-mono max-h-[220px] overflow-y-auto text-xs leading-[1.7] text-teal">
            {orchestratorLog.map((entry) => (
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
