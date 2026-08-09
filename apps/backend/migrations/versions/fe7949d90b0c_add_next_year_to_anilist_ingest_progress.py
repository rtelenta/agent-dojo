"""add next_year to anilist ingest progress

Revision ID: fe7949d90b0c
Revises: bcc5ed265f8a
Create Date: 2026-08-09 02:41:37.594036

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "fe7949d90b0c"
down_revision: str | Sequence[str] | None = "bcc5ed265f8a"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

_MIN_SEASON_YEAR = 1940


def upgrade() -> None:
    op.add_column(
        "anilist_ingest_progress",
        sa.Column(
            "next_year", sa.Integer(), server_default=sa.text(str(_MIN_SEASON_YEAR)), nullable=False
        ),
    )
    # The old global page cursor has no meaning under per-year pagination;
    # reset it so existing checkpoints resume from the start of the year range.
    op.execute("UPDATE anilist_ingest_progress SET next_page = 1")


def downgrade() -> None:
    op.drop_column("anilist_ingest_progress", "next_year")
