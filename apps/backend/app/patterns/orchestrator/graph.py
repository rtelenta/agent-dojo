from typing import TypedDict

from langgraph.graph import END, StateGraph
from langgraph.types import Send
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.llm import get_chat_model
from app.db.models import Media
from app.media.repository import search_by_title


class OrchestratorState(TypedDict):
    title: str
    media: Media
    genre_text: str
    score_text: str
    synopsis_text: str
    report: str


async def dispatch_node(session: AsyncSession, title: str) -> Media | None:
    return await search_by_title(session, title)


def genre_worker(media: Media) -> str:
    return ", ".join(media.genres)


def score_worker(media: Media) -> str:
    return f"averageScore {media.average_score}, popularity {media.popularity}"


def build_synopsis_prompt(media: Media) -> str:
    return f'Summarize "{media.title}" in 2 sentences: {media.description or ""}'


async def synopsis_worker(media: Media) -> str:
    response = await get_chat_model().ainvoke(build_synopsis_prompt(media))
    return str(response.content)


def build_compile_prompt(media: Media, genre_text: str, score_text: str, synopsis_text: str) -> str:
    return (
        f'Compile a final report for "{media.title}" merging these worker outputs:\n'
        f"Genres: {genre_text}\nScore: {score_text}\nSynopsis: {synopsis_text}"
    )


def build_orchestrator_graph(session: AsyncSession):
    """A LangGraph rendition of dispatch -> [3 parallel workers] -> compile,
    using the `Send` API to fan out. Used for non-streaming/testable
    invocation. The streaming HTTP endpoint (router.py) runs the workers
    directly via `asyncio.gather` so it can stream the compile node's LLM
    output token-by-token instead of only getting the graph's final state."""

    async def _dispatch(state: OrchestratorState) -> dict:
        media = await dispatch_node(session, state["title"])
        if media is None:
            raise ValueError(f'no match found for "{state["title"]}"')
        return {"media": media}

    def _fan_out(state: OrchestratorState) -> list[Send]:
        return [
            Send("genre_worker", state),
            Send("score_worker", state),
            Send("synopsis_worker", state),
        ]

    def _genre_worker(state: OrchestratorState) -> dict:
        return {"genre_text": genre_worker(state["media"])}

    def _score_worker(state: OrchestratorState) -> dict:
        return {"score_text": score_worker(state["media"])}

    async def _synopsis_worker(state: OrchestratorState) -> dict:
        return {"synopsis_text": await synopsis_worker(state["media"])}

    async def _compile(state: OrchestratorState) -> dict:
        prompt = build_compile_prompt(
            state["media"], state["genre_text"], state["score_text"], state["synopsis_text"]
        )
        response = await get_chat_model().ainvoke(prompt)
        return {"report": str(response.content)}

    graph = StateGraph(OrchestratorState)
    graph.add_node("dispatch", _dispatch)
    graph.add_node("genre_worker", _genre_worker)
    graph.add_node("score_worker", _score_worker)
    graph.add_node("synopsis_worker", _synopsis_worker)
    graph.add_node("compile", _compile)
    graph.set_entry_point("dispatch")
    worker_names = ["genre_worker", "score_worker", "synopsis_worker"]
    graph.add_conditional_edges("dispatch", _fan_out, worker_names)
    graph.add_edge("genre_worker", "compile")
    graph.add_edge("score_worker", "compile")
    graph.add_edge("synopsis_worker", "compile")
    graph.add_edge("compile", END)
    return graph.compile()
