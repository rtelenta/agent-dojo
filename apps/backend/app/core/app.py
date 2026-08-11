from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.media.router import router as media_router
from app.patterns.orchestrator.router import router as orchestrator_router
from app.patterns.pipeline.router import router as pipeline_router
from app.patterns.reflection.router import router as reflection_router
from app.patterns.router.router import router as router_pattern_router


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title="Agent Dojo Backend")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/health")
    async def health() -> dict[str, str]:
        return {"status": "ok"}

    app.include_router(media_router)
    app.include_router(pipeline_router)
    app.include_router(router_pattern_router)
    app.include_router(reflection_router)
    app.include_router(orchestrator_router)

    return app
