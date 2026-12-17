"""Remove the WhatsApp assistant: drop its conversations table.

The chat_events.channel column stays (every event is "web" now) so existing history is kept.

Revision ID: 0004
Revises: 0003
Create Date: 2026-12-15 10:00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel  # noqa: F401 (AutoString in the downgrade)


# revision identifiers, used by Alembic.
revision: str = '0004'
down_revision: Union[str, Sequence[str], None] = '0003'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    with op.batch_alter_table('whatsapp_conversations', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_whatsapp_conversations_updated_at'))
    op.drop_table('whatsapp_conversations')


def downgrade() -> None:
    """Downgrade schema."""
    op.create_table('whatsapp_conversations',
    sa.Column('id', sqlmodel.sql.sqltypes.AutoString(), nullable=False),
    sa.Column('updated_at', sqlmodel.sql.sqltypes.UTCDateTime(), nullable=False),
    sa.Column('lang', sqlmodel.sql.sqltypes.AutoString(), nullable=False),
    sa.Column('history', sqlmodel.sql.sqltypes.AutoString(), nullable=False),
    sa.Column('pending', sqlmodel.sql.sqltypes.AutoString(), nullable=True),
    sa.Column('demo', sa.Boolean(), nullable=False),
    sa.PrimaryKeyConstraint('id')
    )
    with op.batch_alter_table('whatsapp_conversations', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_whatsapp_conversations_updated_at'), ['updated_at'], unique=False)
