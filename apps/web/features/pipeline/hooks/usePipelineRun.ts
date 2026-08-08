"use client";

import { useCompletion } from "@ai-sdk/react";
import { useMutation } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import type { NodeStatus } from "@/components/PatternNode";
import { useTraceLog } from "@/features/demo/context/TraceLogContext";
import { mockFetchByGenre } from "@/utils/mockAniList";
import { sleep } from "@/utils/sleep";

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

  const { complete, completion } = useCompletion({
    api: "/api/mock-completion",
    streamProtocol: "text",
  });

  useEffect(() => {
    if (streamLogId.current != null) {
      updateLog(streamLogId.current, completion);
    }
  }, [completion, updateLog]);

  const mutation = useMutation({
    mutationFn: async (selectedGenre: string) => {
      setStatus({ ...IDLE_STATUS, fetch: "running" });
      addLog("pipeline", `FETCH → querying sample data for genre "${selectedGenre}"`);
      const list = await mockFetchByGenre(selectedGenre);
      addLog("pipeline", `FETCH → retrieved ${list.length} titles`);
      setStatus((s) => ({ ...s, fetch: "done", filter: "running" }));

      await sleep(400);
      const filtered = list.filter((m) => m.averageScore >= 70);
      addLog(
        "pipeline",
        `FILTER → ${filtered.length} titles with averageScore ≥ 70`,
      );
      setStatus((s) => ({ ...s, filter: "done", rank: "running" }));

      await sleep(400);
      const ranked = [...filtered]
        .sort((a, b) => b.averageScore - a.averageScore)
        .slice(0, 5)
        .map((m) => ({ title: m.title, averageScore: m.averageScore }));
      addLog(
        "pipeline",
        `RANK → top ${ranked.length}: ${ranked
          .map((r) => `${r.title} (${r.averageScore})`)
          .join(", ")}`,
      );
      setStatus((s) => ({ ...s, rank: "done", summarize: "streaming" }));

      streamLogId.current = addLog("pipeline", "");
      await complete(
        `Write a digest for the top ${selectedGenre} titles: ${ranked
          .map((r) => r.title)
          .join(", ")}`,
        { body: { kind: "pipeline-digest", params: { genre: selectedGenre, ranked } } },
      );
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
