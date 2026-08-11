"use client";

import { useMutation } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";
import type { NodeStatus } from "@/components/PatternNode";
import { useTraceLog } from "@/features/demo/context/TraceLogContext";
import { runPattern, searchMedia, type BackendMedia } from "@/utils/backendApi";

export type OrchestratorStatus = {
  genre: NodeStatus;
  score: NodeStatus;
  synopsis: NodeStatus;
  compile: NodeStatus;
};

const IDLE_STATUS: OrchestratorStatus = {
  genre: "queued",
  score: "queued",
  synopsis: "queued",
  compile: "queued",
};

export function useOrchestratorRun() {
  const { addLog, updateLog } = useTraceLog();
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<OrchestratorStatus>(IDLE_STATUS);
  const [media, setMedia] = useState<BackendMedia | null>(null);
  const streamLogId = useRef<number | null>(null);

  const mutation = useMutation({
    mutationFn: async (searchTitle: string) => {
      setStatus(IDLE_STATUS);
      setMedia(null);
      addLog("orchestrator", `DISPATCH → fetching base record for "${searchTitle}"`);

      const found = await searchMedia(searchTitle);
      setMedia(found);
      setStatus({
        genre: "running",
        score: "running",
        synopsis: "running",
        compile: "queued",
      });
      addLog(
        "orchestrator",
        `DISPATCH → "${found.title}" — running 3 workers in parallel`,
      );

      // The backend runs the genre/score/synopsis workers server-side and
      // only surfaces the genre/score results via response headers, so
      // those two nodes flip to "done" together once the run starts rather
      // than on their own separately-timed schedule.
      const { headers, textStream } = await runPattern("orchestrator", { title: found.title });

      const genres = headers.get("X-Orchestrator-Genres") ?? found.genres.join(", ");
      addLog("orchestrator", `GENRE WORKER → ${genres}`);
      setStatus((s) => ({ ...s, genre: "done" }));

      const averageScore = headers.get("X-Orchestrator-Average-Score") ?? String(found.averageScore ?? "n/a");
      const popularity = headers.get("X-Orchestrator-Popularity") ?? String(found.popularity ?? "n/a");
      addLog(
        "orchestrator",
        `SCORE WORKER → averageScore ${averageScore}, popularity ${popularity}`,
      );
      setStatus((s) => ({ ...s, score: "done" }));

      streamLogId.current = addLog("orchestrator", "", { markdown: true });
      let report = "";
      for await (const chunk of textStream) {
        report += chunk;
        updateLog(streamLogId.current, report);
      }
      streamLogId.current = null;
      setStatus((s) => ({ ...s, synopsis: "done", compile: "running" }));

      addLog("orchestrator", "COMPILE → merging worker outputs into final report");
      setStatus((s) => ({ ...s, compile: "done" }));
    },
    onError: (error) => {
      addLog(
        "orchestrator",
        `ERROR → ${error instanceof Error ? error.message : String(error)}`,
      );
      setStatus(IDLE_STATUS);
      setMedia(null);
    },
  });

  const run = useCallback(() => {
    if (mutation.isPending || !title.trim()) return;
    mutation.mutate(title.trim());
  }, [mutation, title]);

  return { title, setTitle, status, media, run, running: mutation.isPending };
}
