import uuid
from datetime import datetime

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.api.projects import _get_user_org
from app.db.session import get_db
from app.models.usage import UsageRecord
from app.models.user import User
from app.models.wallet import Transaction, Wallet
from app.services.usage import credit_wallet, get_wallet

router = APIRouter(tags=["wallet"])


class WalletResponse(BaseModel):
    balance_units: int
    currency: str


class TopupRequest(BaseModel):
    amount_units: int = Field(gt=0)
    idempotency_key: str | None = None


class UsageItem(BaseModel):
    id: uuid.UUID
    product_code: str
    units: int
    cost_units: int
    created_at: datetime


@router.get("/v1/wallet", response_model=WalletResponse)
def wallet_info(
    db: Session = Depends(get_db), current: User = Depends(get_current_user)
):
    org = _get_user_org(db, current)
    w = get_wallet(db, org.id)
    if w is None:
        return WalletResponse(balance_units=0, currency="INR")
    return WalletResponse(balance_units=w.balance_units, currency=w.currency)


@router.post("/v1/billing/topup", response_model=WalletResponse)
def topup(
    payload: TopupRequest,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
):
    """Mock top-up — production me payment gateway verify karega."""
    org = _get_user_org(db, current)
    w = credit_wallet(db, org.id, payload.amount_units, payload.idempotency_key)
    return WalletResponse(balance_units=w.balance_units, currency=w.currency)


@router.get("/v1/usage", response_model=dict)
def usage_list(
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
    limit: int = 50,
):
    org = _get_user_org(db, current)
    rows = db.scalars(
        select(UsageRecord)
        .where(UsageRecord.organization_id == org.id)
        .order_by(UsageRecord.created_at.desc())
        .limit(limit)
    ).all()
    total_units = db.scalar(
        select(func.coalesce(func.sum(UsageRecord.units), 0)).where(
            UsageRecord.organization_id == org.id
        )
    )
    return {
        "total_units": int(total_units or 0),
        "count": len(rows),
        "items": [
            UsageItem(
                id=r.id,
                product_code=r.product_code,
                units=r.units,
                cost_units=r.cost_units,
                created_at=r.created_at,
            ).model_dump()
            for r in rows
        ],
    }

@router.get("/v1/transactions", response_model=list[dict])
def transactions_list(
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
    limit: int = 20,
):
    org = _get_user_org(db, current)
    w = get_wallet(db, org.id)
    if w is None:
        return []
    rows = db.scalars(
        select(Transaction)
        .where(Transaction.wallet_id == w.id)
        .order_by(Transaction.created_at.desc())
        .limit(limit)
    ).all()
    return [
        {
            "id": str(r.id),
            "amount_units": r.amount_units,
            "balance_after": r.balance_after,
            "type": r.type,
            "description": r.description,
            "created_at": r.created_at.isoformat(),
        }
        for r in rows
    ]
