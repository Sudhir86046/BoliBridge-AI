import uuid
from datetime import datetime

import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class UsageRecord(Base):
    __tablename__ = "usage_records"

    id: Mapped[uuid.UUID] = mapped_column(
        sa.Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    organization_id: Mapped[uuid.UUID] = mapped_column(
        sa.Uuid(as_uuid=True), sa.ForeignKey("organizations.id"),
        nullable=False, index=True
    )
    project_id: Mapped[uuid.UUID] = mapped_column(
        sa.Uuid(as_uuid=True), sa.ForeignKey("projects.id"),
        nullable=False, index=True
    )
    api_key_id: Mapped[uuid.UUID | None] = mapped_column(
        sa.Uuid(as_uuid=True), sa.ForeignKey("api_keys.id"), nullable=True
    )
    product_code: Mapped[str] = mapped_column(
        sa.String(50), nullable=False, index=True
    )
    units: Mapped[int] = mapped_column(sa.BigInteger, nullable=False)
    cost_units: Mapped[int] = mapped_column(sa.BigInteger, default=0, nullable=False)
    request_id: Mapped[str | None] = mapped_column(
        sa.String(100), nullable=True, index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
    )


class APIRequest(Base):
    __tablename__ = "api_requests"

    id: Mapped[uuid.UUID] = mapped_column(
        sa.Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    project_id: Mapped[uuid.UUID | None] = mapped_column(
        sa.Uuid(as_uuid=True), sa.ForeignKey("projects.id"), nullable=True
    )
    api_key_id: Mapped[uuid.UUID | None] = mapped_column(
        sa.Uuid(as_uuid=True), sa.ForeignKey("api_keys.id"), nullable=True
    )
    method: Mapped[str] = mapped_column(sa.String(10), nullable=False)
    path: Mapped[str] = mapped_column(sa.String(500), nullable=False)
    status_code: Mapped[int] = mapped_column(sa.Integer, nullable=False)
    duration_ms: Mapped[int] = mapped_column(sa.Integer, nullable=False)
    request_id: Mapped[str | None] = mapped_column(
        sa.String(100), nullable=True, index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
    )
