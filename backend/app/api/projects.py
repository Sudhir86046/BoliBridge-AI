from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.organization import Organization, OrganizationMember
from app.models.project import Project
from app.models.user import User
from app.schemas.project import ProjectCreate, ProjectResponse

router = APIRouter(prefix="/v1/projects", tags=["projects"])


def _get_user_org(db: Session, user: User) -> Organization:
    member = db.scalar(
        select(OrganizationMember).where(OrganizationMember.user_id == user.id)
    )
    if member is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User has no organization",
        )
    org = db.get(Organization, member.organization_id)
    if org is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Organization missing"
        )
    return org


@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(
    payload: ProjectCreate,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
):
    org = _get_user_org(db, current)
    project = Project(
        organization_id=org.id, name=payload.name, description=payload.description
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


@router.get("", response_model=list[ProjectResponse])
def list_projects(
    db: Session = Depends(get_db), current: User = Depends(get_current_user)
):
    org = _get_user_org(db, current)
    rows = db.scalars(
        select(Project)
        .where(Project.organization_id == org.id)
        .order_by(Project.created_at.desc())
    ).all()
    return list(rows)
