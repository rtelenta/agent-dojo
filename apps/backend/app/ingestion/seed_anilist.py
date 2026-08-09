"""Resumable seed script: crawls AniList's anime catalog season year by
season year, skips titles already stored, embeds new ones via Ollama, and
upserts them into `media`. Safe to interrupt and rerun — progress is
checkpointed in `anilist_ingest_progress`.

AniList caps pagination depth at 5,000 entries per query, so a single
global page counter can't reach the full catalog — the crawl is
partitioned by season year instead (no single year comes close to 5,000
anime).

Usage:
  uv run python -m app.ingestion.seed_anilist
  uv run python -m app.ingestion.seed_anilist --force   # restart the crawl from the first year
"""

import argparse
import asyncio
import html
import os
import re
import sys
from datetime import UTC, datetime

import httpx
from langchain_ollama import OllamaEmbeddings
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.db.models import IngestProgress, Media
from app.db.session import async_session_factory
from app.ingestion.anilist_client import (
    AniListMedia,
    AniListRateLimitExceeded,
    fetch_popular_anime,
)

_EMBED_MODEL = "nomic-embed-text"
_SOURCE = "anilist:anime"
_YEAR_LOOKAHEAD = 2


def _strip_html(text: str | None) -> str | None:
    if text is None:
        return None
    return html.unescape(re.sub(r"<[^>]+>", "", text)).strip()


async def _check_ollama_ready(settings: Settings) -> None:
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(f"{settings.ollama_base_url}/api/tags")
            response.raise_for_status()
    except httpx.HTTPError as exc:
        sys.exit(
            f"Ollama is not reachable at {settings.ollama_base_url}: {exc}\n"
            "Start it with `make up` and try again."
        )

    models = {model["name"].split(":")[0] for model in response.json().get("models", [])}
    if _EMBED_MODEL not in models:
        sys.exit(
            f"Model '{_EMBED_MODEL}' is not pulled. Run `ollama pull {_EMBED_MODEL}` and try again."
        )


async def _get_or_create_progress(
    session: AsyncSession, settings: Settings, force: bool
) -> IngestProgress:
    progress = await session.get(IngestProgress, _SOURCE)
    if progress is None:
        progress = IngestProgress(source=_SOURCE, next_year=settings.anilist_min_season_year)
        session.add(progress)
    elif force:
        progress.next_year = settings.anilist_min_season_year
        progress.next_page = 1
        progress.completed = False
        progress.last_error = None
    await session.commit()
    return progress


async def _existing_ids(session: AsyncSession, ids: list[int]) -> set[int]:
    result = await session.execute(select(Media.id).where(Media.id.in_(ids)))
    return set(result.scalars())


async def _insert_new(
    session: AsyncSession, records: list[AniListMedia], embeddings: list[list[float]]
) -> None:
    rows = [
        {
            "id": record["id"],
            "title": record["title"],
            "genres": record["genres"],
            "average_score": record["average_score"],
            "popularity": record["popularity"],
            "description": _strip_html(record["description"]),
            "embedding": embedding,
        }
        for record, embedding in zip(records, embeddings, strict=True)
    ]
    stmt = insert(Media).values(rows).on_conflict_do_nothing(index_elements=["id"])
    await session.execute(stmt)


async def seed(force: bool) -> None:
    settings = get_settings()

    async with async_session_factory() as session:
        progress = await _get_or_create_progress(session, settings, force)

        if progress.completed:
            print(f"'{_SOURCE}' is already fully seeded (use --force to re-crawl).")
            return

        await _check_ollama_ready(settings)
        embedder = OllamaEmbeddings(model=_EMBED_MODEL, base_url=settings.ollama_base_url)

        max_year = datetime.now(UTC).year + _YEAR_LOOKAHEAD
        print(
            f"Crawling season years {progress.next_year}..{max_year} "
            f"(resuming at year {progress.next_year}, page {progress.next_page})"
        )

        try:
            while progress.next_year <= max_year:
                year = progress.next_year
                year_has_next = False

                async for page, records, has_next in fetch_popular_anime(
                    settings,
                    season_year=year,
                    start_page=progress.next_page,
                    max_pages=settings.anilist_max_pages,
                ):
                    existing = await _existing_ids(session, [record["id"] for record in records])
                    new_records = [record for record in records if record["id"] not in existing]

                    if new_records:
                        texts = [
                            f"{record['title']}\n\n{_strip_html(record['description']) or ''}"
                            for record in new_records
                        ]
                        embeddings = await embedder.aembed_documents(texts)
                        await _insert_new(session, new_records, embeddings)

                    progress.next_page = page + 1
                    progress.total_ingested += len(new_records)
                    year_has_next = has_next
                    await session.commit()

                    print(
                        f"Year {year}, page {page}: {len(new_records)} new / "
                        f"{len(records)} fetched (total ingested: {progress.total_ingested})"
                    )

                if year_has_next:
                    # anilist_max_pages capped this year short of hasNextPage: false.
                    print(
                        f"Stopped at year {year}, page {progress.next_page - 1} "
                        "(anilist_max_pages reached). Run `make seed` again to continue."
                    )
                    return

                progress.next_year = year + 1
                progress.next_page = 1
                await session.commit()

            progress.completed = True
            await session.commit()
        except AniListRateLimitExceeded as exc:
            progress.last_error = str(exc)
            await session.commit()
            sys.exit(
                f"{exc}\nProgress saved at year {progress.next_year}, page {progress.next_page}. "
                "Run `make seed` again later to resume."
            )

        print(f"Done. '{_SOURCE}' fully seeded ({progress.total_ingested} total ingested).")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--force", action="store_true", help="Restart the crawl from the first year"
    )
    args = parser.parse_args()
    force = args.force or os.getenv("ANILIST_FORCE_RESEED") == "1"
    asyncio.run(seed(force))


if __name__ == "__main__":
    main()
