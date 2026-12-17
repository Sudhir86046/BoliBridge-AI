"""API key generation + verification."""
import hashlib
import secrets
import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.api_key import APIKey

TEST_PREFIX = "sk_test_"
LIVE_PREFIX = "sk_live_"


def generate_key(is_live: bool = False) -> tuple[str, str, str]:
    """Returns (full_key, prefix, key_hash). Show full_key to user ONCE."""
    prefix = LIVE_PREFIX if is_live else TEST_PREFIX
    random_part = secrets.token_urlsafe(32)
    full_key = f"{prefix}{random_part}"
    key_hash = hashlib.sha256(full_key.encode()).hexdigest()
    return full_key, prefix, key_hash


def verify_key(db: Session, full_key: str) -> APIKey | None:
    """Look up active API key by hash."""
    key_hash = hashlib.sha256(full_key.encode()).hexdigest()
    return db.scalar(
        select(APIKey).where(APIKey.key_hash == key_hash, APIKey.is_active == True)
    )


def create_key_record(
    db: Session, project_id: uuid.UUID, name: str, is_live: bool = False
) -> tuple[APIKey, str]:
    """Create API key record. Returns (record, full_key_to_show_user)."""
    full_key, prefix, key_hash = generate_key(is_live=is_live)
    record = APIKey(
        project_id=project_id,
        name=name,
        prefix=prefix,
        key_hash=key_hash,
        is_active=True,
        scopes={},
        rate_limit_per_min=60,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record, full_key
