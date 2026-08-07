export const DEMO_PATTERNS = [
  { id: "pipeline", kanji: "順" },
  { id: "router", kanji: "分" },
  { id: "reflection", kanji: "省" },
  { id: "orchestrator", kanji: "統" },
] as const;

export type DemoTab = (typeof DEMO_PATTERNS)[number]["id"];

export const DEMO_TABS: readonly DemoTab[] = DEMO_PATTERNS.map((p) => p.id);
