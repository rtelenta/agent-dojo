"use client";

import { useMutation } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";
import type { NodeStatus } from "@/components/PatternNode";
import { useTraceLog } from "@/features/demo/context/TraceLogContext";
import { runPattern, searchMedia, type BackendMedia } from "@/utils/backendApi";

export type RouterStatus = {
  search: NodeStatus;
  classify: NodeStatus;
  agent: NodeStatus;
};

const IDLE_STATUS: RouterStatus = {
  search: "queued",
  classify: "queued",
  agent: "queued",
};

export function useRouterRun() {
  const { addLog, updateLog } = useTraceLog();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<RouterStatus>(IDLE_STATUS);
  const [media, setMedia] = useState<BackendMedia | null>(null);
  const [lane, setLane] = useState<string | null>(null);
  const streamLogId = useRef<number | null>(null);

  const mutation = useMutation({
    mutationFn: async (searchQuery: string) => {
      setStatus({ ...IDLE_STATUS, search: "running" });
      setMedia(null);
      setLane(null);
      addLog("router", `SEARCH → querying sample data for "${searchQuery}"`);

      const found = await searchMedia(searchQuery);
      addLog(
        "router",
        `SEARCH → found "${found.title}" · genres: ${found.genres.join(", ")}`,
      );
      setMedia(found);
      setStatus((s) => ({ ...s, search: "done", classify: "running" }));

      const { headers, textStream } = await runPattern("router", { query: searchQuery });
      const matchedLane = headers.get("X-Router-Lane") ?? "action";
      addLog("router", `CLASSIFY → routing to ${matchedLane.toUpperCase()} AGENT`);
      setLane(matchedLane);
      setStatus((s) => ({ ...s, classify: "done", agent: "streaming" }));

      streamLogId.current = addLog("router", "", { markdown: true });
      let text = "";
      for await (const chunk of textStream) {
        text += chunk;
        updateLog(streamLogId.current, text);
      }
      streamLogId.current = null;
      setStatus((s) => ({ ...s, agent: "done" }));
    },
    onError: (error) => {
      addLog(
        "router",
        `ERROR → ${error instanceof Error ? error.message : String(error)}`,
      );
      setStatus(IDLE_STATUS);
      setMedia(null);
      setLane(null);
    },
  });

  const run = useCallback(() => {
    if (mutation.isPending || !query.trim()) return;
    mutation.mutate(query.trim());
  }, [mutation, query]);

  return { query, setQuery, status, media, lane, run, running: mutation.isPending };
}
