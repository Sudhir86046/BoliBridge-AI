"""Usage recording + wallet debit."""
import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.product import Product
from app.models.usage import UsageRecord
from app.models.wallet import Transaction, Wallet


class InsufficientBalance(Exception):
    pass


def get_product(db: Session, code: str) -> Product | None:
    return db.scalar(select(Product).where(Product.code == code, Product.is_active == True))


def get_wallet(db: Session, organization_id: uuid.UUID) -> Wallet | None:
    return db.scalar(select(Wallet).where(Wallet.organization_id == organization_id))


def record_usage(
    db: Session,
    organization_id: uuid.UUID,
    project_id: uuid.UUID,
    api_key_id: uuid.UUID | None,
    product_code: str,
    units: int,
    request_id: str | None = None,
) -> UsageRecord:
    """Record usage + debit wallet atomically."""
    product = get_product(db, product_code)
    if product is None:
        raise ValueError(f"Unknown product: {product_code}")

    cost = units * product.price_per_unit
    wallet = get_wallet(db, organization_id)
    if wallet is None:
        raise InsufficientBalance("No wallet found")

    if wallet.balance_units < cost:
        raise InsufficientBalance(
            f"Insufficient balance: need {cost}, have {wallet.balance_units}"
        )

    # Debit wallet
    wallet.balance_units -= cost

    # Append usage
    usage = UsageRecord(
        organization_id=organization_id,
        project_id=project_id,
        api_key_id=api_key_id,
        product_code=product_code,
        units=units,
        cost_units=cost,
        request_id=request_id,
    )
    db.add(usage)

    # Transaction ledger
    if cost > 0:
        tx = Transaction(
            wallet_id=wallet.id,
            amount_units=-cost,
            balance_after=wallet.balance_units,
            type="debit",
            reference=request_id,
            description=f"{product_code}: {units} units",
        )
        db.add(tx)

    db.commit()
    db.refresh(usage)
    return usage


def credit_wallet(
    db: Session, organization_id: uuid.UUID, amount_units: int, reference: str | None = None
) -> Wallet:
    wallet = get_wallet(db, organization_id)
    if wallet is None:
        raise ValueError("No wallet")
    wallet.balance_units += amount_units
    tx = Transaction(
        wallet_id=wallet.id,
        amount_units=amount_units,
        balance_after=wallet.balance_units,
        type="credit",
        reference=reference,
        description="Wallet top-up",
    )
    db.add(tx)
    db.commit()
    db.refresh(wallet)
    return wallet
