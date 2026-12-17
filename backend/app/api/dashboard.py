from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.api.projects import _get_user_org
from app.db.session import get_db
from app.models.project import Project
from app.models.usage import UsageRecord
from app.models.user import User
from app.models.wallet import Wallet

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/summary")
def summary(db: Session = Depends(get_db), current: User = Depends(get_current_user)):
    org = _get_user_org(db, current)
    wallet = db.scalar(select(Wallet).where(Wallet.organization_id == org.id))
    project_count = db.scalar(
        select(func.count(Project.id)).where(Project.organization_id == org.id)
    )
    usage_count = db.scalar(
        select(func.count(UsageRecord.id)).where(
            UsageRecord.organization_id == org.id
        )
    )
    usage_total_units = db.scalar(
        select(func.coalesce(func.sum(UsageRecord.units), 0)).where(
            UsageRecord.organization_id == org.id
        )
    )
    return {
        "user": {
            "id": str(current.id),
            "email": current.email,
            "full_name": current.full_name,
        },
        "organization": {"id": str(org.id), "name": org.name, "slug": org.slug},
        "wallet": {
            "balance_units": wallet.balance_units if wallet else 0,
            "currency": wallet.currency if wallet else "INR",
        },
        "counts": {
            "projects": project_count or 0,
            "usage_records": usage_count or 0,
            "usage_units": int(usage_total_units or 0),
        },
    }
