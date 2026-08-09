.PHONY: help install up down migrate dev seed

help: ## Show available commands
	@grep -E '^[a-zA-Z0-9_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2}'

install: ## Install Python dependencies (uv sync)
	uv sync

up: ## Start Postgres + Ollama (pulls required models on first run)
	docker compose up -d

down: ## Stop and remove containers
	docker compose down

migrate: ## Apply database migrations (alembic upgrade head)
	uv run alembic upgrade head

dev: ## Run the API with hot reload
	uv run uvicorn app.main:app --reload

seed: ## Seed the media table with anime data from AniList (one-time/on-demand)
	uv run python -m app.ingestion.seed_anilist
