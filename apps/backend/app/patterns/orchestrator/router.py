import asyncio
from collections.abc import AsyncIterator

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.llm import get_chat_model
from app.db.session import get_db
from app.patterns.orchestrator.graph import (
    build_compile_prompt,
    dispatch_node,
    genre_worker,
    score_worker,
    synopsis_worker,
)
from app.patterns.orchestrator.schemas import OrchestratorRunRequest

router = APIRouter(prefix="/patterns/orchestrator", tags=["orchestrator"])


async def _stream_report(prompt: str) -> AsyncIterator[str]:
    async for chunk in get_chat_model().astream(prompt):
        if chunk.content:
            yield str(chunk.content)


@router.post("/run")
async def run(
    body: OrchestratorRunRequest, session: AsyncSession = Depends(get_db)
) -> StreamingResponse:
    media = await dispatch_node(session, body.title)
    if media is None:
        raise HTTPException(status_code=404, detail=f'no match found for "{body.title}"')

    async def _genre() -> str:
        return genre_worker(media)

    async def _score() -> str:
        return score_worker(media)

    genre_text, score_text, synopsis_text = await asyncio.gather(
        _genre(), _score(), synopsis_worker(media)
    )
    prompt = build_compile_prompt(media, genre_text, score_text, synopsis_text)

    return StreamingResponse(
        _stream_report(prompt),
        media_type="text/plain",
        headers={
            "X-Orchestrator-Genres": ",".join(media.genres),
            "X-Orchestrator-Average-Score": str(media.average_score),
            "X-Orchestrator-Popularity": str(media.popularity),
        },
    )
