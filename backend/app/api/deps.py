
import uuid
from dataclasses import dataclass

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordBearer, HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.core.security import decode_access_token
from app.db.session import get_db
from app.models.api_key import APIKey
from app.models.project import Project
from app.models.user import User
from app.services.api_keys import verify_key

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/auth/login",
    auto_error=False,
)

api_key_scheme = HTTPBearer(
    scheme_name="API Key",
    description="Enter your sk_test_... or sk_live_... API key",
    auto_error=False,
)


def get_current_user(
    token: str | None = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    credentials_exc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if not token:
        raise credentials_exc
    payload = decode_access_token(token)
    if not payload:
        raise credentials_exc
    sub = payload.get("sub")
    if not sub:
        raise credentials_exc
    try:
        user_id = uuid.UUID(sub)
    except ValueError:
        raise credentials_exc
    user = db.get(User, user_id)
    if user is None or not user.is_active:
        raise credentials_exc
    return user


@dataclass
class APIKeyContext:
    api_key: APIKey
    project: Project


def require_api_key(
    credentials: HTTPAuthorizationCredentials | None = Depends(api_key_scheme),
    db: Session = Depends(get_db),
) -> APIKeyContext:
    """Validates Bearer sk_... and returns context."""

    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Bearer token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    full_key = credentials.credentials.strip()

    if not (
        full_key.startswith("sk_test_")
        or full_key.startswith("sk_live_")
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not an API key",
        )

    api_key = verify_key(db, full_key)

    if api_key is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or revoked API key",
        )

    project = db.get(Project, api_key.project_id)

    if project is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Orphan API key",
        )

    return APIKeyContext(api_key=api_key, project=project)
