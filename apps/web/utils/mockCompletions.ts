/**
 * Canned response text for the mock language model (utils/mockLanguageModel.ts).
 * Stands in for what Claude would generate from the equivalent prompt in
 * design/Canvas.dc.html — plain text only, no markdown, per that file's
 * prompt instructions.
 */

const ROUTER_LANE_PICKS: Record<string, string> = {
  action: "Vinland Saga, Mob Psycho 100, and Jujutsu Kaisen",
  romance: "Weathering With You, A Silent Voice, and Toradora!",
  adventure: "Hunter x Hunter, Made in Abyss, and Fullmetal Alchemist: Brotherhood",
  thriller: "Monster, Erased, and The Promised Neverland",
};

export type CompletionParams = {
  "pipeline-digest": {
    genre: string;
    ranked: { title: string; averageScore: number }[];
  };
  "router-recommendation": { lane: string; title: string };
  "reflection-draft": { title: string; description: string };
  "reflection-critique": { draft: string };
  "reflection-revise": { draft: string; critique: string };
  "orchestrator-synopsis": { title: string; description: string };
};

export type CompletionKind = keyof CompletionParams;

function firstSentence(text: string): string {
  const match = text.match(/^[^.!?]+[.!?]/);
  return (match ? match[0] : text).trim();
}

export function resolveCompletionText<K extends CompletionKind>(
  kind: K,
  params: CompletionParams[K],
): string {
  switch (kind) {
    case "pipeline-digest": {
      const { genre, ranked } = params as CompletionParams["pipeline-digest"];
      const list = ranked
        .map((r) => `${r.title} (${r.averageScore})`)
        .join(", ");
      return `Today's top ${genre.toLowerCase()} picks by score: ${list}. These titles lead the ${genre.toLowerCase()} charts on both rating and popularity, making them a solid starting point for this week's watchlist.`;
    }
    case "router-recommendation": {
      const { lane, title } = params as CompletionParams["router-recommendation"];
      const picks = ROUTER_LANE_PICKS[lane] ?? "a few close genre matches";
      return `Based on "${title}", the ${lane} agent recommends ${picks} as similar picks.`;
    }
    case "reflection-draft": {
      const { title, description } =
        params as CompletionParams["reflection-draft"];
      return `${title} follows ${firstSentence(description).replace(/\.$/, "")}, unfolding as a tightly plotted watch for genre fans. It's a strong pick for anyone looking for a series with real narrative weight.`;
    }
    case "reflection-critique": {
      const { draft } = params as CompletionParams["reflection-critique"];
      const tooLong = draft.length > 180;
      return tooLong
        ? "The draft runs long and edges toward spoiler territory in the setup — trim it and keep the premise vaguer."
        : "The draft is a touch generic — it could name a more specific hook without giving away where the story goes.";
    }
    case "reflection-revise": {
      const { draft, critique } =
        params as CompletionParams["reflection-revise"];
      const trimmed = draft.replace(/\.$/, "");
      const note = critique.includes("spoiler")
        ? "without spoiling how it gets there"
        : "with a sharper, more specific hook";
      return `${trimmed}, ${note}. A must-watch for anyone drawn to character-first storytelling.`;
    }
    case "orchestrator-synopsis": {
      const { title, description } =
        params as CompletionParams["orchestrator-synopsis"];
      return `${title} centers on ${firstSentence(description).replace(/\.$/, "")}. A tightly paced hook that holds up across the full run.`;
    }
    default: {
      const exhaustiveCheck: never = kind;
      throw new Error(`Unknown completion kind: ${exhaustiveCheck}`);
    }
  }
}
