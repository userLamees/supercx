"""FAQ entries imported from Excel wait for review: they are kept out of the assistant's
answers and the public FAQ until a staff member approves them.

Revision ID: 0008
Revises: 0007
Create Date: 2026-12-18 16:00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '0008'
down_revision: Union[str, Sequence[str], None] = '0007'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column('faq_items', sa.Column('pending_review', sa.Boolean(), nullable=False, server_default=sa.text('false')))


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column('faq_items', 'pending_review')
