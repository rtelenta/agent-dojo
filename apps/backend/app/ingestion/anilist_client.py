import asyncio
from collections.abc import AsyncIterator
from typing import TypedDict

import httpx

from app.core.config import Settings

_QUERY = """
query ($page: Int, $perPage: Int, $seasonYear: Int) {
  Page(page: $page, perPage: $perPage) {
    pageInfo {
      hasNextPage
    }
    media(type: ANIME, sort: POPULARITY_DESC, seasonYear: $seasonYear) {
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
_MAX_RETRIES = 5


class AniListMedia(TypedDict):
    id: int
    title: str
    genres: list[str]
    average_score: int | None
    popularity: int | None
    description: str | None


class AniListRateLimitExceeded(Exception):
    """Raised when a request keeps getting HTTP 429 past the retry budget."""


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
    backoff = 1.0
    for attempt in range(_MAX_RETRIES):
        response = await client.post(url, json={"query": _QUERY, "variables": variables})
        if response.status_code == 429:
            if attempt == _MAX_RETRIES - 1:
                break
            retry_after = float(response.headers.get("Retry-After", backoff))
            await asyncio.sleep(retry_after)
            backoff *= 2
            continue
        response.raise_for_status()
        return response.json()["data"]
    raise AniListRateLimitExceeded(
        f"AniList kept returning HTTP 429 for page {variables['page']} "
        f"of season year {variables['seasonYear']} after {_MAX_RETRIES} attempts"
    )


async def fetch_popular_anime(
    settings: Settings, season_year: int, start_page: int = 1, max_pages: int | None = None
) -> AsyncIterator[tuple[int, list[AniListMedia], bool]]:
    """Yield `(page_number, records, has_next_page)` for anime from
    `season_year` sorted by popularity, starting from `start_page`. Stops
    after `max_pages` pages (if set) or once AniList reports no further
    pages for that year.

    AniList caps pagination depth at 5,000 entries per query
    (`page * perPage <= 5000`), so results are partitioned by season year
    rather than fetched via one global page counter.
    """
    page = start_page
    pages_fetched = 0
    async with httpx.AsyncClient(timeout=30.0) as client:
        while max_pages is None or pages_fetched < max_pages:
            variables = {"page": page, "perPage": _PER_PAGE, "seasonYear": season_year}
            data = await _post_with_retry(client, settings.anilist_api_url, variables)
            page_data = data["Page"]
            records = [_parse_media(raw) for raw in page_data["media"]]
            pages_fetched += 1
            if not records:
                return
            has_next = page_data["pageInfo"]["hasNextPage"]
            yield page, records, has_next
            if not has_next:
                return
            page += 1
            await asyncio.sleep(settings.anilist_request_delay_seconds)
