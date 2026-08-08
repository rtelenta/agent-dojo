"use client";

import { useCompletion } from "@ai-sdk/react";
import { useMutation } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import type { NodeStatus } from "@/components/PatternNode";
import { useTraceLog } from "@/features/demo/context/TraceLogContext";
import { mockSearchMedia, type MockMedia } from "@/utils/mockAniList";
import { sleep } from "@/utils/sleep";

const GENRE_LANE_MAP: Record<string, string> = {
  Action: "action",
  "Sci-Fi": "action",
  Sports: "action",
  Adventure: "adventure",
  Comedy: "adventure",
  Fantasy: "adventure",
  Romance: "romance",
  Drama: "romance",
  "Slice of Life": "romance",
  Mystery: "thriller",
  Psychological: "thriller",
  Thriller: "thriller",
  Horror: "thriller",
  Supernatural: "thriller",
};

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
  const [media, setMedia] = useState<MockMedia | null>(null);
  const [lane, setLane] = useState<string | null>(null);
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
    mutationFn: async (searchQuery: string) => {
      setStatus({ ...IDLE_STATUS, search: "running" });
      setMedia(null);
      setLane(null);
      addLog("router", `SEARCH → querying sample data for "${searchQuery}"`);

      const found = await mockSearchMedia(searchQuery);
      addLog(
        "router",
        `SEARCH → found "${found.title}" · genres: ${found.genres.join(", ")}`,
      );
      setMedia(found);
      setStatus((s) => ({ ...s, search: "done", classify: "running" }));

      await sleep(500);
      const matchedLane =
        found.genres.map((g) => GENRE_LANE_MAP[g]).find(Boolean) ?? "action";
      addLog("router", `CLASSIFY → routing to ${matchedLane.toUpperCase()} AGENT`);
      setLane(matchedLane);
      setStatus((s) => ({ ...s, classify: "done", agent: "streaming" }));

      streamLogId.current = addLog("router", "");
      await complete(
        `Recommend 3 titles similar to "${found.title}" for the ${matchedLane} agent.`,
        {
          body: {
            kind: "router-recommendation",
            params: { lane: matchedLane, title: found.title },
          },
        },
      );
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
