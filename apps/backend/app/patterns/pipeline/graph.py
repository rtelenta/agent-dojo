from typing import TypedDict

from langgraph.graph import END, StateGraph
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.llm import get_chat_model
from app.db.models import Media
from app.media.repository import fetch_by_genre


class RankedTitle(TypedDict):
    title: str
    average_score: int


class PipelineState(TypedDict):
    genre: str
    fetched: list[Media]
    filtered: list[Media]
    ranked: list[RankedTitle]
    digest: str


async def fetch_node(state: PipelineState, session: AsyncSession) -> dict:
    fetched = await fetch_by_genre(session, state["genre"])
    return {"fetched": fetched}


def filter_node(state: PipelineState) -> dict:
    threshold = get_settings().pipeline_score_threshold
    filtered = [m for m in state["fetched"] if (m.average_score or 0) >= threshold]
    return {"filtered": filtered}


def rank_node(state: PipelineState) -> dict:
    top_n = get_settings().pipeline_top_n
    ranked = sorted(state["filtered"], key=lambda m: m.average_score or 0, reverse=True)[:top_n]
    return {"ranked": [{"title": m.title, "average_score": m.average_score or 0} for m in ranked]}


def build_digest_prompt(genre: str, ranked: list[RankedTitle]) -> str:
    titles = ", ".join(f"{r['title']} ({r['average_score']})" for r in ranked)
    return f"Write a digest for the top {genre} titles: {titles}"


async def summarize_node(state: PipelineState) -> dict:
    prompt = build_digest_prompt(state["genre"], state["ranked"])
    response = await get_chat_model().ainvoke(prompt)
    return {"digest": str(response.content)}


def build_pipeline_graph(session: AsyncSession):
    graph = StateGraph(PipelineState)
    graph.add_node("fetch", lambda state: fetch_node(state, session))
    graph.add_node("filter", filter_node)
    graph.add_node("rank", rank_node)
    graph.add_node("summarize", summarize_node)
    graph.set_entry_point("fetch")
    graph.add_edge("fetch", "filter")
    graph.add_edge("filter", "rank")
    graph.add_edge("rank", "summarize")
    graph.add_edge("summarize", END)
    return graph.compile()
