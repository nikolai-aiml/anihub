"""Store episode progress and the first completion date."""

import sqlalchemy as sa
from alembic import op

revision = "a6c194832ce0"
down_revision = "666969ff4951"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "library_entries",
        sa.Column("episodes_watched", sa.Integer(), server_default="0", nullable=False),
    )
    op.add_column(
        "library_entries",
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_check_constraint(
        "ck_library_episodes_watched", "library_entries", "episodes_watched >= 0"
    )
    op.execute(
        "UPDATE library_entries SET completed_at = updated_at WHERE status = 'COMPLETED'"
    )


def downgrade() -> None:
    op.drop_constraint("ck_library_episodes_watched", "library_entries", type_="check")
    op.drop_column("library_entries", "completed_at")
    op.drop_column("library_entries", "episodes_watched")
