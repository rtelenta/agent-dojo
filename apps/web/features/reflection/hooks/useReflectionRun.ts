"use client";

import { useMutation } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";
import type { NodeStatus } from "@/components/PatternNode";
import { useTraceLog } from "@/features/demo/context/TraceLogContext";
import { runPattern, searchMedia } from "@/utils/backendApi";

export type ReflectionStatus = {
  draft: NodeStatus;
  critique: NodeStatus;
  revise: NodeStatus;
};

const IDLE_STATUS: ReflectionStatus = {
  draft: "queued",
  critique: "queued",
  revise: "queued",
};

export function useReflectionRun() {
  const { addLog, updateLog } = useTraceLog();
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<ReflectionStatus>(IDLE_STATUS);
  const streamLogId = useRef<number | null>(null);

  const mutation = useMutation({
    mutationFn: async (searchTitle: string) => {
      setStatus(IDLE_STATUS);
      addLog("reflection", `FETCH → looking up "${searchTitle}" in sample data`);
      const media = await searchMedia(searchTitle);
      addLog("reflection", `FETCH → synopsis retrieved for "${media.title}"`);
      setStatus((s) => ({ ...s, draft: "running" }));

      // The backend runs the whole draft → critique → revise loop server-side
      // and streams back only the final draft, so DRAFT and CRITIQUE flip to
      // "done" together once the run starts rather than each streaming their
      // own text.
      const { headers, textStream } = await runPattern("reflection", { title: media.title });
      addLog("reflection", "DRAFT → language model wrote a first pass");
      addLog("reflection", "CRITIQUE → language model reviewed the draft");
      setStatus((s) => ({ ...s, draft: "done", critique: "done", revise: "streaming" }));

      const iterations = headers.get("X-Reflection-Iterations") ?? "1";
      streamLogId.current = addLog("reflection", "", { markdown: true });
      let text = "";
      for await (const chunk of textStream) {
        text += chunk;
        updateLog(streamLogId.current, text);
      }
      streamLogId.current = null;
      addLog("reflection", `REVISE → finalized after ${iterations} iteration(s)`);
      setStatus((s) => ({ ...s, revise: "done" }));
    },
    onError: (error) => {
      addLog(
        "reflection",
        `ERROR → ${error instanceof Error ? error.message : String(error)}`,
      );
      setStatus(IDLE_STATUS);
    },
  });

  const run = useCallback(() => {
    if (mutation.isPending || !title.trim()) return;
    mutation.mutate(title.trim());
  }, [mutation, title]);

  return { title, setTitle, status, run, running: mutation.isPending };
}
