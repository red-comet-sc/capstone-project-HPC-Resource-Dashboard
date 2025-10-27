"""enable timescaledb

Revision ID: 26d307dbef10
Revises: 7ba10cab891f
Create Date: 2025-10-27 03:52:40.233681+11:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '26d307dbef10'
down_revision: Union[str, Sequence[str], None] = '7ba10cab891f'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # enable timescaledb extension
    op.execute(sa.text("CREATE EXTENSION IF NOT EXISTS timescaledb"))
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
