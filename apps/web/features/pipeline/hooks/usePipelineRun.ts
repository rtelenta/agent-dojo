"use client";

import { useMutation } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";
import type { NodeStatus } from "@/components/PatternNode";
import { getMediaByGenre, runPattern } from "@/utils/backendApi";
import { useTraceLog } from "@/features/demo/context/TraceLogContext";

export const PIPELINE_GENRES = [
  "Action",
  "Adventure",
  "Comedy",
  "Drama",
  "Fantasy",
  "Horror",
  "Mystery",
  "Romance",
  "Sci-Fi",
  "Slice of Life",
  "Sports",
  "Supernatural",
  "Thriller",
];

export type PipelineStatus = {
  fetch: NodeStatus;
  filter: NodeStatus;
  rank: NodeStatus;
  summarize: NodeStatus;
};

const IDLE_STATUS: PipelineStatus = {
  fetch: "queued",
  filter: "queued",
  rank: "queued",
  summarize: "queued",
};

export function usePipelineRun() {
  const { addLog, updateLog } = useTraceLog();
  const [genre, setGenre] = useState(PIPELINE_GENRES[0]);
  const [status, setStatus] = useState<PipelineStatus>(IDLE_STATUS);
  const streamLogId = useRef<number | null>(null);

  const mutation = useMutation({
    mutationFn: async (selectedGenre: string) => {
      setStatus({ ...IDLE_STATUS, fetch: "running" });
      addLog("pipeline", `FETCH → querying sample data for genre "${selectedGenre}"`);
      const list = await getMediaByGenre(selectedGenre);
      addLog("pipeline", `FETCH → retrieved ${list.length} titles`);
      setStatus((s) => ({ ...s, fetch: "done", filter: "running" }));

      const filtered = list.filter((m) => (m.averageScore ?? 0) >= 70);
      addLog(
        "pipeline",
        `FILTER → ${filtered.length} titles with averageScore ≥ 70`,
      );
      setStatus((s) => ({ ...s, filter: "done", rank: "running" }));

      const { headers, textStream } = await runPattern("pipeline", { genre: selectedGenre });
      const rankedCount = headers.get("X-Pipeline-Ranked-Count") ?? "0";
      addLog("pipeline", `RANK → backend ranked top ${rankedCount} titles`);
      setStatus((s) => ({ ...s, rank: "done", summarize: "streaming" }));

      streamLogId.current = addLog("pipeline", "", { markdown: true });
      let digest = "";
      for await (const chunk of textStream) {
        digest += chunk;
        updateLog(streamLogId.current, digest);
      }
      streamLogId.current = null;
      setStatus((s) => ({ ...s, summarize: "done" }));
    },
    onError: (error) => {
      addLog(
        "pipeline",
        `ERROR → ${error instanceof Error ? error.message : String(error)}`,
      );
      setStatus(IDLE_STATUS);
    },
  });

  const run = useCallback(() => {
    if (mutation.isPending) return;
    mutation.mutate(genre);
  }, [genre, mutation]);

  return {
    genre,
    setGenre,
    status,
    run,
    running: mutation.isPending,
  };
}
