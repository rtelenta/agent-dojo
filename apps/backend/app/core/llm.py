from functools import lru_cache

from langchain_ollama import ChatOllama, OllamaEmbeddings

from app.core.config import get_settings


@lru_cache
def get_chat_model() -> ChatOllama:
    settings = get_settings()
    return ChatOllama(base_url=settings.ollama_base_url, model=settings.ollama_chat_model)


@lru_cache
def get_embeddings() -> OllamaEmbeddings:
    settings = get_settings()
    return OllamaEmbeddings(base_url=settings.ollama_base_url, model=settings.ollama_embed_model)
