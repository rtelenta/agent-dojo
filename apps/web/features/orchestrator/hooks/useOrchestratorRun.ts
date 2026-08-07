"use client";

import { useCompletion } from "@ai-sdk/react";
import { useMutation } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import type { NodeStatus } from "@/components/PatternNode";
import { useTraceLog } from "@/features/demo/context/TraceLogContext";
import { mockSearchMedia, type MockMedia } from "@/utils/mockAniList";
import { sleep } from "@/utils/sleep";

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
  const [media, setMedia] = useState<MockMedia | null>(null);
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
    mutationFn: async (searchTitle: string) => {
      setStatus(IDLE_STATUS);
      setMedia(null);
      addLog("orchestrator", `DISPATCH → fetching base record for "${searchTitle}"`);

      const found = await mockSearchMedia(searchTitle);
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

      const genreDone = sleep(500).then(() => {
        addLog("orchestrator", `GENRE WORKER → ${found.genres.join(", ")}`);
        setStatus((s) => ({ ...s, genre: "done" }));
      });
      const scoreDone = sleep(700).then(() => {
        addLog(
          "orchestrator",
          `SCORE WORKER → averageScore ${found.averageScore}, popularity ${found.popularity}`,
        );
        setStatus((s) => ({ ...s, score: "done" }));
      });

      streamLogId.current = addLog("orchestrator", "");
      const synopsisText =
        (await complete(`Summarize "${found.title}" in 2 sentences.`, {
          body: {
            kind: "orchestrator-synopsis",
            params: { title: found.title, description: found.description },
          },
        })) ?? "";
      streamLogId.current = null;
      setStatus((s) => ({ ...s, synopsis: "done" }));

      await Promise.all([genreDone, scoreDone]);

      await sleep(400);
      setStatus((s) => ({ ...s, compile: "running" }));
      addLog("orchestrator", "COMPILE → merging worker outputs into final report");
      await sleep(400);
      addLog(
        "orchestrator",
        `COMPILE → ${found.title} — ${found.genres.join("/")} · score ${found.averageScore}. ${synopsisText}`,
      );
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
