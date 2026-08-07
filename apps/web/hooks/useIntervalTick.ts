"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "./useReducedMotion";

/**
 * Drives a numeric tick on a fixed interval, for purely decorative
 * auto-cycling animations. Pauses (holds the last tick) when the visitor
 * prefers reduced motion.
 */
export function useIntervalTick(intervalMs: number): number {
  const [tick, setTick] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const id = setInterval(() => {
      setTick((t) => t + 1);
    }, intervalMs);

    return () => clearInterval(id);
  }, [intervalMs, reducedMotion]);

  return tick;
}
