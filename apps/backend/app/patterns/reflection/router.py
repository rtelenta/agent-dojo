import asyncio
from collections.abc import AsyncIterator

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.patterns.reflection.graph import run_reflection_loop, search_node
from app.patterns.reflection.schemas import ReflectionRunRequest

router = APIRouter(prefix="/patterns/reflection", tags=["reflection"])

_CHUNK_SIZE = 40


async def _stream_text(text: str) -> AsyncIterator[str]:
    for i in range(0, len(text), _CHUNK_SIZE):
        yield text[i : i + _CHUNK_SIZE]
        await asyncio.sleep(0)


@router.post("/run")
async def run(
    body: ReflectionRunRequest, session: AsyncSession = Depends(get_db)
) -> StreamingResponse:
    media = await search_node(session, body.title)
    if media is None:
        raise HTTPException(status_code=404, detail=f'no match found for "{body.title}"')

    final_draft, iterations = await run_reflection_loop(media)

    return StreamingResponse(
        _stream_text(final_draft),
        media_type="text/plain",
        headers={"X-Reflection-Iterations": str(iterations)},
    )
