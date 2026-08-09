import asyncio
from collections.abc import AsyncIterator
from typing import TypedDict

import httpx

from app.core.config import Settings

_QUERY = """
query ($page: Int, $perPage: Int) {
  Page(page: $page, perPage: $perPage) {
    pageInfo {
      hasNextPage
    }
    media(type: ANIME, sort: POPULARITY_DESC) {
      id
      title {
        romaji
      }
      genres
      averageScore
      popularity
      description
    }
  }
}
"""

_PER_PAGE = 50


class AniListMedia(TypedDict):
    id: int
    title: str
    genres: list[str]
    average_score: int | None
    popularity: int | None
    description: str | None


def _parse_media(raw: dict) -> AniListMedia:
    return AniListMedia(
        id=raw["id"],
        title=raw["title"]["romaji"],
        genres=raw["genres"] or [],
        average_score=raw["averageScore"],
        popularity=raw["popularity"],
        description=raw["description"],
    )


async def _post_with_retry(client: httpx.AsyncClient, url: str, variables: dict) -> dict:
    while True:
        response = await client.post(url, json={"query": _QUERY, "variables": variables})
        if response.status_code == 429:
            retry_after = float(response.headers.get("Retry-After", "60"))
            await asyncio.sleep(retry_after)
            continue
        response.raise_for_status()
        return response.json()["data"]


async def fetch_popular_anime(settings: Settings, limit: int) -> AsyncIterator[list[AniListMedia]]:
    """Yield pages of anime sorted by popularity, up to `limit` total records."""
    fetched = 0
    page = 1
    async with httpx.AsyncClient(timeout=30.0) as client:
        while fetched < limit:
            variables = {"page": page, "perPage": min(_PER_PAGE, limit - fetched)}
            data = await _post_with_retry(client, settings.anilist_api_url, variables)
            page_data = data["Page"]
            records = [_parse_media(raw) for raw in page_data["media"]]
            if not records:
                return
            yield records
            fetched += len(records)
            if not page_data["pageInfo"]["hasNextPage"]:
                return
            page += 1
            await asyncio.sleep(settings.anilist_request_delay_seconds)
