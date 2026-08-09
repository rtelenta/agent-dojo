"""create anilist ingest progress table

Revision ID: bcc5ed265f8a
Revises: df555082a430
Create Date: 2026-08-09 02:10:33.323824

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "bcc5ed265f8a"
down_revision: str | Sequence[str] | None = "df555082a430"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "anilist_ingest_progress",
        sa.Column("source", sa.String(), nullable=False),
        sa.Column("next_page", sa.Integer(), nullable=False),
        sa.Column("completed", sa.Boolean(), nullable=False),
        sa.Column("total_ingested", sa.Integer(), nullable=False),
        sa.Column("last_error", sa.String(), nullable=True),
        sa.Column(
            "started_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("source"),
    )


def downgrade() -> None:
    op.drop_table("anilist_ingest_progress")
