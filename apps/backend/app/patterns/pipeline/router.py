from collections.abc import AsyncIterator

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.llm import get_chat_model
from app.db.session import get_db
from app.patterns.pipeline.graph import build_digest_prompt, fetch_node, filter_node, rank_node
from app.patterns.pipeline.schemas import PipelineRunRequest

router = APIRouter(prefix="/patterns/pipeline", tags=["pipeline"])


async def _stream_digest(genre: str, ranked: list) -> AsyncIterator[str]:
    prompt = build_digest_prompt(genre, ranked)
    async for chunk in get_chat_model().astream(prompt):
        if chunk.content:
            yield str(chunk.content)


@router.post("/run")
async def run(
    body: PipelineRunRequest, session: AsyncSession = Depends(get_db)
) -> StreamingResponse:
    state = await fetch_node({"genre": body.genre}, session)
    state = {**state, "genre": body.genre, **filter_node(state)}
    state = {**state, **rank_node(state)}
    ranked = state["ranked"]

    return StreamingResponse(
        _stream_digest(body.genre, ranked),
        media_type="text/plain",
        headers={"X-Pipeline-Ranked-Count": str(len(ranked))},
    )
