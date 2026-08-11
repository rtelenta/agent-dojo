from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.media import repository
from app.media.schemas import MediaOut

router = APIRouter(prefix="/media", tags=["media"])


@router.get("", response_model=list[MediaOut])
async def list_by_genre(
    genre: str, limit: int = 15, session: AsyncSession = Depends(get_db)
) -> list[MediaOut]:
    media = await repository.fetch_by_genre(session, genre, limit)
    return [MediaOut.model_validate(m) for m in media]


@router.get("/search", response_model=MediaOut)
async def search(q: str, session: AsyncSession = Depends(get_db)) -> MediaOut:
    media = await repository.search_by_title(session, q)
    if media is None:
        raise HTTPException(status_code=404, detail=f'no match found for "{q}"')
    return MediaOut.model_validate(media)
