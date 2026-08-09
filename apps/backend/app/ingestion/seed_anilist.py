"""One-time seed script: fetches popular anime from AniList, embeds them via
Ollama, and upserts them into the `media` table.

Usage: uv run python -m app.ingestion.seed_anilist
"""

import asyncio
import html
import re
import sys

import httpx
from langchain_ollama import OllamaEmbeddings
from sqlalchemy import func
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.db.models import Media
from app.db.session import async_session_factory
from app.ingestion.anilist_client import AniListMedia, fetch_popular_anime

_EMBED_MODEL = "nomic-embed-text"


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


async def _upsert_page(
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
    stmt = insert(Media).values(rows)
    stmt = stmt.on_conflict_do_update(
        index_elements=["id"],
        set_={
            "title": stmt.excluded.title,
            "genres": stmt.excluded.genres,
            "average_score": stmt.excluded.average_score,
            "popularity": stmt.excluded.popularity,
            "description": stmt.excluded.description,
            "embedding": stmt.excluded.embedding,
            "updated_at": func.now(),
        },
    )
    await session.execute(stmt)
    await session.commit()


async def seed() -> None:
    settings = get_settings()
    await _check_ollama_ready(settings)

    embedder = OllamaEmbeddings(model=_EMBED_MODEL, base_url=settings.ollama_base_url)
    total = 0
    async with async_session_factory() as session:
        async for page in fetch_popular_anime(settings, settings.anilist_seed_size):
            texts = [
                f"{record['title']}\n\n{_strip_html(record['description']) or ''}"
                for record in page
            ]
            embeddings = await embedder.aembed_documents(texts)
            await _upsert_page(session, page, embeddings)
            total += len(page)
            print(f"Seeded {total}/{settings.anilist_seed_size} anime...")

    print(f"Done. Seeded {total} anime into 'media'.")


def main() -> None:
    asyncio.run(seed())


if __name__ == "__main__":
    main()
