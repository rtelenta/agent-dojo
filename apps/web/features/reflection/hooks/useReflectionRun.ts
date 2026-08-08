"use client";

import { useCompletion } from "@ai-sdk/react";
import { useMutation } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import type { NodeStatus } from "@/components/PatternNode";
import { useTraceLog } from "@/features/demo/context/TraceLogContext";
import { mockSearchMedia } from "@/utils/mockAniList";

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
      addLog("reflection", `FETCH → looking up "${searchTitle}" in sample data`);
      const media = await mockSearchMedia(searchTitle);
      addLog("reflection", `FETCH → synopsis retrieved for "${media.title}"`);
      setStatus((s) => ({ ...s, draft: "streaming" }));

      streamLogId.current = addLog("reflection", "");
      const draftText =
        (await complete(`Write a blurb for "${media.title}".`, {
          body: {
            kind: "reflection-draft",
            params: { title: media.title, description: media.description },
          },
        })) ?? "";
      streamLogId.current = null;
      setStatus((s) => ({ ...s, draft: "done", critique: "streaming" }));

      streamLogId.current = addLog("reflection", "");
      const critiqueText =
        (await complete(`Critique this blurb: "${draftText}"`, {
          body: { kind: "reflection-critique", params: { draft: draftText } },
        })) ?? "";
      streamLogId.current = null;
      setStatus((s) => ({ ...s, critique: "done", revise: "streaming" }));

      streamLogId.current = addLog("reflection", "");
      await complete(`Revise the blurb incorporating the critique.`, {
        body: {
          kind: "reflection-revise",
          params: { draft: draftText, critique: critiqueText },
        },
      });
      streamLogId.current = null;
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
