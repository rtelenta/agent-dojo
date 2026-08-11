from functools import lru_cache
from typing import Annotated

from pydantic import field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    database_url: str
    cors_origins: Annotated[list[str], NoDecode]
    ollama_base_url: str
    anilist_api_url: str = "https://graphql.anilist.co"
    anilist_min_season_year: int = 1940
    anilist_max_pages: int | None = None
    anilist_request_delay_seconds: float = 0.7

    ollama_chat_model: str = "qwen2.5:14b-instruct"
    ollama_embed_model: str = "nomic-embed-text"
    pipeline_score_threshold: int = 70
    pipeline_top_n: int = 5
    reflection_max_iterations: int = 2
    router_candidate_limit: int = 3

    @field_validator("cors_origins", mode="before")
    @classmethod
    def split_cors_origins(cls, value: str | list[str]) -> str | list[str]:
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value


@lru_cache
def get_settings() -> Settings:
    return Settings()
