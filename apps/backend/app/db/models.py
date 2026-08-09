from datetime import datetime

from pgvector.sqlalchemy import Vector
from sqlalchemy import ARRAY, DateTime, String, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Media(Base):
    """An anime (AniList `Media`), keyed by AniList's own numeric id."""

    __tablename__ = "media"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=False)
    title: Mapped[str]
    genres: Mapped[list[str]] = mapped_column(ARRAY(String))
    average_score: Mapped[int | None]
    popularity: Mapped[int | None]
    description: Mapped[str | None]
    embedding: Mapped[list[float] | None] = mapped_column(Vector(768))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class IngestProgress(Base):
    """Resumable pagination checkpoint for a seed script, one row per source
    (e.g. `anilist:anime`), so a rate-limited or interrupted run can pick up
    where it left off instead of restarting. The crawl is partitioned by
    `next_year` (AniList caps pagination depth at 5,000 entries per query),
    with `next_page` tracking the page within that year."""

    __tablename__ = "anilist_ingest_progress"

    source: Mapped[str] = mapped_column(primary_key=True)
    next_year: Mapped[int] = mapped_column(default=1940)
    next_page: Mapped[int] = mapped_column(default=1)
    completed: Mapped[bool] = mapped_column(default=False)
    total_ingested: Mapped[int] = mapped_column(default=0)
    last_error: Mapped[str | None]
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
