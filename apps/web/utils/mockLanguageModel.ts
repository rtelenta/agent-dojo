import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import type { LanguageModelV4StreamPart } from "@ai-sdk/provider";

/**
 * Builds a fake "language model" for the Vercel AI SDK that streams
 * pre-authored text back in chunks instead of calling a real provider.
 * `streamText({ model: createMockLanguageModel(text) })` streams exactly
 * as it would against a real model — this is the typewriter effect.
 */
export function createMockLanguageModel(responseText: string) {
  const chunkSize = Math.max(1, Math.round(responseText.length / 40));
  const deltas: string[] = [];
  for (let i = 0; i < responseText.length; i += chunkSize) {
    deltas.push(responseText.slice(i, i + chunkSize));
  }

  const streamParts: LanguageModelV4StreamPart[] = [
    { type: "stream-start", warnings: [] },
    { type: "text-start", id: "0" },
    ...deltas.map(
      (delta): LanguageModelV4StreamPart => ({
        type: "text-delta",
        id: "0",
        delta,
      }),
    ),
    { type: "text-end", id: "0" },
    {
      type: "finish",
      finishReason: { unified: "stop", raw: undefined },
      usage: {
        inputTokens: {
          total: undefined,
          noCache: undefined,
          cacheRead: undefined,
          cacheWrite: undefined,
        },
        outputTokens: { total: undefined, text: undefined, reasoning: undefined },
      },
    },
  ];

  return new MockLanguageModelV4({
    doStream: async () => ({
      stream: simulateReadableStream({
        chunks: streamParts,
        initialDelayInMs: 50,
        chunkDelayInMs: 18,
      }),
    }),
  });
}
