import { streamText } from "ai";
import {
  resolveCompletionText,
  type CompletionKind,
  type CompletionParams,
} from "@/utils/mockCompletions";
import { createMockLanguageModel } from "@/utils/mockLanguageModel";

type RequestBody<K extends CompletionKind = CompletionKind> = {
  prompt: string;
  kind: K;
  params: CompletionParams[K];
};

export async function POST(request: Request) {
  const { prompt, kind, params } = (await request.json()) as RequestBody;
  const responseText = resolveCompletionText(kind, params);
  const result = streamText({
    model: createMockLanguageModel(responseText),
    prompt,
  });

  return result.toTextStreamResponse();
}
