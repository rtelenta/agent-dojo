from typing import TypedDict

from langgraph.graph import END, StateGraph
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.llm import get_chat_model
from app.db.models import Media
from app.media.repository import search_by_title


class Critique(BaseModel):
    critique: str
    needs_revision: bool


class ReflectionState(TypedDict):
    title: str
    media: Media
    draft: str
    critique: str
    needs_revision: bool
    iterations: int


async def search_node(session: AsyncSession, title: str) -> Media | None:
    return await search_by_title(session, title)


def build_draft_prompt(media: Media) -> str:
    return f'Write a short blurb for "{media.title}": {media.description or ""}'


async def draft_node(media: Media) -> str:
    response = await get_chat_model().ainvoke(build_draft_prompt(media))
    return str(response.content)


def build_critique_prompt(draft: str) -> str:
    return f'Critique this blurb and say whether it needs revision: "{draft}"'


async def critique_node(draft: str) -> Critique:
    model = get_chat_model().with_structured_output(Critique)
    return await model.ainvoke(build_critique_prompt(draft))


def build_revise_prompt(draft: str, critique: str) -> str:
    return f'Revise this blurb: "{draft}"\nIncorporating this critique: "{critique}"'


async def revise_node(draft: str, critique: str) -> str:
    response = await get_chat_model().ainvoke(build_revise_prompt(draft, critique))
    return str(response.content)


async def run_reflection_loop(media: Media) -> tuple[str, int]:
    """Runs draft -> critique -> (revise -> critique)* until approved or the
    iteration cap is hit. Returns (final_draft, iterations_performed)."""
    max_iterations = get_settings().reflection_max_iterations
    draft = await draft_node(media)
    critique = await critique_node(draft)
    iterations = 0
    while critique.needs_revision and iterations < max_iterations:
        draft = await revise_node(draft, critique.critique)
        iterations += 1
        critique = await critique_node(draft)
    return draft, iterations


def build_reflection_graph(session: AsyncSession):
    """A LangGraph rendition of the draft/critique/revise loop, used for
    non-streaming/testable invocation. The streaming HTTP endpoint
    (router.py) runs `run_reflection_loop` directly since the final draft's
    position in the loop isn't known until the loop terminates."""

    async def _search(state: ReflectionState) -> dict:
        media = await search_node(session, state["title"])
        if media is None:
            raise ValueError(f'no match found for "{state["title"]}"')
        return {"media": media}

    async def _draft(state: ReflectionState) -> dict:
        return {"draft": await draft_node(state["media"]), "iterations": 0}

    async def _critique(state: ReflectionState) -> dict:
        result = await critique_node(state["draft"])
        return {"critique": result.critique, "needs_revision": result.needs_revision}

    async def _revise(state: ReflectionState) -> dict:
        draft = await revise_node(state["draft"], state["critique"])
        return {"draft": draft, "iterations": state["iterations"] + 1}

    def _route(state: ReflectionState) -> str:
        max_iterations = get_settings().reflection_max_iterations
        if state["needs_revision"] and state["iterations"] < max_iterations:
            return "revise"
        return END

    graph = StateGraph(ReflectionState)
    graph.add_node("search", _search)
    graph.add_node("draft", _draft)
    graph.add_node("critique", _critique)
    graph.add_node("revise", _revise)
    graph.set_entry_point("search")
    graph.add_edge("search", "draft")
    graph.add_edge("draft", "critique")
    graph.add_conditional_edges("critique", _route, {"revise": "revise", END: END})
    graph.add_edge("revise", "critique")
    return graph.compile()
