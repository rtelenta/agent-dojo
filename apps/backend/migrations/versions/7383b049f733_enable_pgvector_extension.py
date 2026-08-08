"""enable pgvector extension

Revision ID: 7383b049f733
Revises:
Create Date: 2026-08-07 20:36:59.530543

"""

from collections.abc import Sequence

from alembic import op

revision: str = "7383b049f733"
down_revision: str | Sequence[str] | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS vector")


def downgrade() -> None:
    op.execute("DROP EXTENSION IF EXISTS vector")
