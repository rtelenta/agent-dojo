"use client";

import { useEffect, useRef, useState } from "react";

export const ROUTER_TITLES = [
  { id: "aot", title: "Attack on Titan", genre: "Action", lane: "action" },
  { id: "yourname", title: "Your Name.", genre: "Romance", lane: "romance" },
  { id: "onepiece", title: "One Piece", genre: "Adventure", lane: "adventure" },
  { id: "deathnote", title: "Death Note", genre: "Thriller", lane: "thriller" },
] as const;

export const ROUTER_LANES = [
  {
    id: "action",
    label: "ACTION AGENT",
    output: "Similar picks: Vinland Saga, Mob Psycho 100, Jujutsu Kaisen.",
  },
  {
    id: "romance",
    label: "ROMANCE AGENT",
    output: "Similar picks: Weathering With You, A Silent Voice, Toradora!.",
  },
  {
    id: "adventure",
    label: "ADVENTURE AGENT",
    output:
      "Similar picks: Hunter x Hunter, Made in Abyss, Fullmetal Alchemist.",
  },
  {
    id: "thriller",
    label: "THRILLER AGENT",
    output: "Similar picks: Monster, Erased, The Promised Neverland.",
  },
] as const;

export type RouterDemoPhase = "idle" | "classifying" | "routing" | "done";

/**
 * Landing-page Router teaser: a click-to-select state machine over the
 * static sample titles/lanes, timed with setTimeout (no fetch, no AI) —
 * ported from the prototype's `selectRouterTitle`.
 */
export function useRouterDemo() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [phase, setPhase] = useState<RouterDemoPhase>("idle");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    return () => {
      timers.current.forEach(clearTimeout);
    };
  }, []);

  function select(id: string) {
    timers.current.forEach(clearTimeout);
    timers.current = [
      setTimeout(() => setPhase("routing"), 500),
      setTimeout(() => setPhase("done"), 1300),
    ];
    setSelectedId(id);
    setPhase("classifying");
  }

  const selectedTitle = ROUTER_TITLES.find((t) => t.id === selectedId);
  const matchedLane = selectedTitle?.lane ?? null;

  return { phase, selectedId, matchedLane, select };
}
