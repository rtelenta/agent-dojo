/**
 * Thin client for the FastAPI backend (`apps/backend`) that powers the
 * `/demo` canvas's 4 agent patterns. Replaces the old mock data/completion
 * plumbing (`mockAniList.ts`, `mockCompletions.ts`, `mockLanguageModel.ts`,
 * `/api/mock-completion`) with real HTTP calls.
 */

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:8000";

export type BackendMedia = {
  id: number;
  title: string;
  genres: string[];
  averageScore: number | null;
  popularity: number | null;
  description: string | null;
};

async function resolveErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { detail?: unknown };
    if (typeof body.detail === "string") return body.detail;
  } catch {
    // response wasn't JSON (or empty) — fall through to the generic message
  }
  return `backend request failed with status ${response.status}`;
}

async function getJson<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = new URL(path, BACKEND_URL);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(await resolveErrorMessage(response));
  }
  return response.json() as Promise<T>;
}

/** Wraps `GET /media?genre=&limit=` — the Pipeline pattern's FETCH step. */
export function getMediaByGenre(genre: string, limit = 15): Promise<BackendMedia[]> {
  return getJson<BackendMedia[]>("/media", { genre, limit: String(limit) });
}

/** Wraps `GET /media/search?q=` — used by Router/Reflection/Orchestrator's lookup step. */
export function searchMedia(query: string): Promise<BackendMedia> {
  return getJson<BackendMedia>("/media/search", { q: query });
}

export type PatternName = "pipeline" | "router" | "reflection" | "orchestrator";

export type PatternRun = {
  /** Response headers, available as soon as the request resolves (before the body finishes streaming). */
  headers: Headers;
  /** Decoded text chunks from the streamed `text/plain` response body. */
  textStream: AsyncIterable<string>;
};

async function* decodeTextStream(body: ReadableStream<Uint8Array>): AsyncIterable<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return;
      if (value) yield decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

/** Wraps `POST /patterns/{pattern}/run` — streams the pattern's AI-generated output. */
export async function runPattern(
  pattern: PatternName,
  body: Record<string, string>,
): Promise<PatternRun> {
  const url = new URL(`/patterns/${pattern}/run`, BACKEND_URL);
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok || !response.body) {
    throw new Error(await resolveErrorMessage(response));
  }

  return { headers: response.headers, textStream: decodeTextStream(response.body) };
}
