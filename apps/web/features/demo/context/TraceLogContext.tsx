"use client";

import { createContext, useCallback, useContext, useState } from "react";

export type TraceTag = "pipeline" | "router" | "reflection" | "orchestrator";

export type TraceEntry = {
  id: number;
  tag: TraceTag;
  time: string;
  message: string;
  /** True for the single AI-streamed entry per run, whose message is Markdown. */
  markdown?: boolean;
};

type TraceLogContextValue = {
  log: TraceEntry[];
  addLog: (tag: TraceTag, message: string, options?: { markdown?: boolean }) => number;
  updateLog: (id: number, message: string) => void;
};

const TraceLogContext = createContext<TraceLogContextValue | null>(null);

let nextEntryId = 0;

export function TraceLogProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [log, setLog] = useState<TraceEntry[]>([]);

  const addLog = useCallback(
    (tag: TraceTag, message: string, options?: { markdown?: boolean }) => {
      const id = ++nextEntryId;
      const time = new Date().toLocaleTimeString([], { hour12: false });
      setLog((prev) =>
        [...prev, { id, tag, time, message, markdown: options?.markdown }].slice(-300),
      );
      return id;
    },
    [],
  );

  const updateLog = useCallback((id: number, message: string) => {
    setLog((prev) =>
      prev.map((entry) => (entry.id === id ? { ...entry, message } : entry)),
    );
  }, []);

  return (
    <TraceLogContext.Provider value={{ log, addLog, updateLog }}>
      {children}
    </TraceLogContext.Provider>
  );
}

export function useTraceLog() {
  const ctx = useContext(TraceLogContext);
  if (!ctx) {
    throw new Error("useTraceLog must be used within a TraceLogProvider");
  }
  return ctx;
}
