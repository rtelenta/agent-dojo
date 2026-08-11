from collections.abc import AsyncIterator

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.llm import get_chat_model
from app.db.session import get_db
from app.patterns.router.graph import (
    build_recommendation_prompt,
    candidates_for_lane,
    classify_node,
    embed_media,
    search_node,
)
from app.patterns.router.schemas import RouterRunRequest

router = APIRouter(prefix="/patterns/router", tags=["router"])


async def _stream_recommendation(prompt: str) -> AsyncIterator[str]:
    async for chunk in get_chat_model().astream(prompt):
        if chunk.content:
            yield str(chunk.content)


@router.post("/run")
async def run(body: RouterRunRequest, session: AsyncSession = Depends(get_db)) -> StreamingResponse:
    media = await search_node(session, body.query)
    if media is None:
        raise HTTPException(status_code=404, detail=f'no match found for "{body.query}"')

    lane = classify_node(media)
    embedding = await embed_media(media)
    candidates = await candidates_for_lane(session, lane, media.id, embedding)
    prompt = build_recommendation_prompt(media.title, lane, candidates)

    return StreamingResponse(
        _stream_recommendation(prompt),
        media_type="text/plain",
        headers={"X-Router-Lane": lane, "X-Router-Media-Id": str(media.id)},
    )
