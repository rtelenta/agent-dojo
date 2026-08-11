from typing import TypedDict

from langgraph.graph import END, StateGraph
from sqlalchemy import String, cast, select
from sqlalchemy.dialects.postgresql import ARRAY as PGArray
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.llm import get_chat_model, get_embeddings
from app.db.models import Media
from app.media.repository import search_by_title
from app.patterns.router.lanes import LANE_GENRES, classify_lane


async def search_node(session: AsyncSession, query: str) -> Media | None:
    return await search_by_title(session, query)


def classify_node(media: Media) -> str:
    return classify_lane(media.genres)


async def candidates_for_lane(
    session: AsyncSession, lane: str, exclude_id: int, query_embedding: list[float] | None
) -> list[Media]:
    limit = get_settings().router_candidate_limit
    lane_genres = LANE_GENRES.get(lane, [])

    if query_embedding is not None:
        stmt = (
            select(Media)
            .where(
                Media.id != exclude_id,
                Media.genres.op("&&")(cast(lane_genres, PGArray(String))),
                Media.embedding.is_not(None),
            )
            .order_by(Media.embedding.cosine_distance(query_embedding))
            .limit(limit)
        )
        result = await session.execute(stmt)
        candidates = list(result.scalars().all())
        if candidates:
            return candidates

    fallback_stmt = (
        select(Media)
        .where(Media.id != exclude_id, Media.genres.overlap(lane_genres))
        .order_by(Media.popularity.desc().nulls_last())
        .limit(limit)
    )
    result = await session.execute(fallback_stmt)
    return list(result.scalars().all())


async def embed_media(media: Media) -> list[float]:
    text = f"{media.title}. {media.description or ''}"
    return await get_embeddings().aembed_query(text)


def build_recommendation_prompt(title: str, lane: str, candidates: list[Media]) -> str:
    names = ", ".join(c.title for c in candidates)
    return (
        f'Recommend these titles similar to "{title}" for the {lane} agent: {names}. '
        "Write one short recommendation paragraph naming them."
    )


class RouterState(TypedDict):
    query: str
    media: Media
    lane: str
    recommendation: str


def build_router_graph(session: AsyncSession):
    """A LangGraph rendition of search -> classify -> agent[lane], used for
    non-streaming/testable invocation. The streaming HTTP endpoint
    (router.py) calls the same node functions directly so it can stream the
    final agent node's LLM output token-by-token instead of only getting the
    graph's final state."""

    async def _search(state: RouterState) -> dict:
        media = await search_node(session, state["query"])
        if media is None:
            raise ValueError(f'no match found for "{state["query"]}"')
        return {"media": media}

    def _classify(state: RouterState) -> dict:
        return {"lane": classify_node(state["media"])}

    def _route(state: RouterState) -> str:
        return state["lane"]

    async def _agent(state: RouterState) -> dict:
        media, lane = state["media"], state["lane"]
        embedding = await embed_media(media)
        candidates = await candidates_for_lane(session, lane, media.id, embedding)
        prompt = build_recommendation_prompt(media.title, lane, candidates)
        response = await get_chat_model().ainvoke(prompt)
        return {"recommendation": str(response.content)}

    graph = StateGraph(RouterState)
    graph.add_node("search", _search)
    graph.add_node("classify", _classify)
    for lane in LANE_GENRES:
        graph.add_node(f"{lane}_agent", _agent)
        graph.add_edge(f"{lane}_agent", END)
    graph.set_entry_point("search")
    graph.add_edge("search", "classify")
    graph.add_conditional_edges("classify", _route, {lane: f"{lane}_agent" for lane in LANE_GENRES})
    return graph.compile()
