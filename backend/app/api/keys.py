import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.api.projects import _get_user_org
from app.db.session import get_db
from app.models.api_key import APIKey
from app.models.project import Project
from app.models.user import User
from app.services.api_keys import create_key_record

router = APIRouter(prefix="/v1/keys", tags=["keys"])


class CreateKeyRequest(BaseModel):
    project_id: uuid.UUID
    name: str = Field(min_length=1, max_length=100)
    is_live: bool = False


class KeyResponse(BaseModel):
    id: uuid.UUID
    project_id: uuid.UUID
    name: str
    prefix: str
    is_active: bool
    created_at: datetime


class KeyCreatedResponse(KeyResponse):
    full_key: str  # shown ONCE


@router.post("", response_model=KeyCreatedResponse, status_code=status.HTTP_201_CREATED)
def create_key(
    payload: CreateKeyRequest,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
):
    org = _get_user_org(db, current)
    project = db.get(Project, payload.project_id)
    if project is None or project.organization_id != org.id:
        raise HTTPException(status_code=404, detail="Project not found in your org")

    record, full_key = create_key_record(
        db, project.id, payload.name, is_live=payload.is_live
    )
    return KeyCreatedResponse(
        id=record.id,
        project_id=record.project_id,
        name=record.name,
        prefix=record.prefix,
        is_active=record.is_active,
        created_at=record.created_at,
        full_key=full_key,
    )


@router.get("", response_model=list[KeyResponse])
def list_keys(
    db: Session = Depends(get_db), current: User = Depends(get_current_user)
):
    org = _get_user_org(db, current)
    project_ids = [
        p.id for p in db.scalars(select(Project).where(Project.organization_id == org.id))
    ]
    if not project_ids:
        return []
    return list(
        db.scalars(
            select(APIKey)
            .where(APIKey.project_id.in_(project_ids))
            .order_by(APIKey.created_at.desc())
        )
    )


@router.delete("/{key_id}", status_code=status.HTTP_204_NO_CONTENT)
def revoke_key(
    key_id: uuid.UUID,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
):
    org = _get_user_org(db, current)
    key = db.get(APIKey, key_id)
    if key is None:
        raise HTTPException(404, "Key not found")
    project = db.get(Project, key.project_id)
    if project is None or project.organization_id != org.id:
        raise HTTPException(404, "Key not found")
    key.is_active = False
    key.revoked_at = datetime.utcnow()
    db.commit()
    return None
