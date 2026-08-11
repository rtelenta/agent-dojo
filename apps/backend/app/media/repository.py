from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import Media


async def fetch_by_genre(session: AsyncSession, genre: str, limit: int = 15) -> list[Media]:
    stmt = (
        select(Media)
        .where(Media.genres.any(genre))
        .order_by(Media.popularity.desc().nulls_last())
        .limit(limit)
    )
    result = await session.execute(stmt)
    return list(result.scalars().all())


async def search_by_title(session: AsyncSession, q: str) -> Media | None:
    stmt = select(Media).where(Media.title.ilike(f"%{q}%")).limit(1)
    result = await session.execute(stmt)
    return result.scalar_one_or_none()
