"use client";

import { useTranslations } from "next-intl";
import { AgentAvatar } from "@/components/AgentAvatar";
import { PatternNode } from "@/components/PatternNode";
import { StreamedMarkdown } from "@/components/StreamedMarkdown";
import { useTraceLog } from "@/features/demo/context/TraceLogContext";
import { ROUTER_LANES } from "../hooks/useRouterDemo";
import { useRouterRun } from "../hooks/useRouterRun";

export function RouterTab() {
  const t = useTranslations("demo");
  const tRouter = useTranslations("demo.router");
  const { log } = useTraceLog();
  const { query, setQuery, status, media, lane, run, running } = useRouterRun();

  const routerLog = log.filter((entry) => entry.tag === "router").slice(-10);

  return (
    <div>
      <div className="font-mono mb-2.5 text-xs tracking-[0.12em] text-paper/50">
        {tRouter("eyebrow")}
      </div>
      <div className="mb-4 flex items-center gap-5">
        <AgentAvatar agent="nina" alt={tRouter("avatarAlt")} />
        <h2 className="font-display text-[clamp(40px,6vw,80px)] tracking-[0.01em]">
          {tRouter("title")}
        </h2>
      </div>
      <p className="font-sans mb-8 max-w-[640px] text-[15px] leading-[1.65] text-paper/75">
        {tRouter("intro")}
      </p>

      <div className="mb-8 flex flex-wrap items-center gap-3">
        <input
          type="text"
          placeholder={tRouter("placeholder")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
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
          {running ? tRouter("runningLabel") : tRouter("runLabel")}
        </button>
      </div>

      <div className="border border-paper/16 p-10">
        {media && (
          <div className="font-mono mb-6 text-xs text-paper/60">
            &quot;{media.title}&quot; · genres: {media.genres.join(", ")} ·
            score {media.averageScore}
          </div>
        )}
        <div className="mb-7 flex justify-center">
          <PatternNode
            status={status.classify}
            label="GENRE CLASSIFIER"
            align="center"
            size="sm"
            showStatusLabel
          />
        </div>

        <div className="font-mono mb-2 text-[10px] tracking-[0.08em] text-paper/45">
          SPECIALIST AGENTS
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          {ROUTER_LANES.map((agent) => {
            const isMatch = agent.id === lane;
            const nodeStatus = isMatch ? status.agent : "queued";
            return (
              <PatternNode
                key={agent.id}
                status={nodeStatus}
                label={agent.label}
                size="sm"
                showStatusLabel
              />
            );
          })}
        </div>

        <div className="mt-7 border-t border-paper/16 pt-4">
          <div className="font-mono mb-2 text-[10px] tracking-[0.1em] text-paper/40">
            {t("traceLog")}
          </div>
          <div className="font-mono max-h-[220px] overflow-y-auto text-xs leading-[1.7] text-teal">
            {routerLog.map((entry) => (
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
