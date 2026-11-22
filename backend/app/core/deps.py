"""FastAPI Dependencies for Authentication, Session Resolution & RBAC Enforcement.

Enforces Non-negotiable Rule 4:
"Backend is the source of truth for authorization. Every protected route
 enforces role + permission via FastAPI dependencies."
"""

from datetime import datetime, timezone
from typing import Any, Callable, Dict, List, Optional
from fastapi import Cookie, Depends, Header, HTTPException, Request, status
from pydantic import BaseModel

from app.core.config import get_settings
from app.core.logging import get_logger
from app.core.security import ROLE_PERMISSIONS, UserRole, decode_token
from app.db.mongo_client import get_mongo_db

logger = get_logger(__name__)

# In-memory user cache for tests & demo mode: user_id -> dict
_memory_user_store: Dict[str, Dict[str, Any]] = {
    "usr_analyst_001": {
        "_id": "usr_analyst_001",
        "email": "analyst@detrix.ai",
        "password_hash": "$2b$12$dkDsv.WEDCDHXxqQrTNywOq9HpcQLDicRZH0vjKfuvZBkXbM9AeRi",
        "full_name": "Alex Mercer",
        "role": UserRole.FRAUD_ANALYST_L1.value,
        "is_verified": True,
        "is_active": True,
        "created_at": datetime(2026, 1, 15, 8, 30, tzinfo=timezone.utc),
    },
    "usr_investigator_002": {
        "_id": "usr_investigator_002",
        "email": "investigator@detrix.ai",
        "password_hash": "$2b$12$dkDsv.WEDCDHXxqQrTNywOq9HpcQLDicRZH0vjKfuvZBkXbM9AeRi",
        "full_name": "Marcus Vance",
        "role": UserRole.SENIOR_INVESTIGATOR_L2.value,
        "is_verified": True,
        "is_active": True,
        "created_at": datetime(2025, 11, 20, 10, 15, tzinfo=timezone.utc),
    },
    "usr_manager_003": {
        "_id": "usr_manager_003",
        "email": "manager@detrix.ai",
        "password_hash": "$2b$12$dkDsv.WEDCDHXxqQrTNywOq9HpcQLDicRZH0vjKfuvZBkXbM9AeRi",
        "full_name": "Elena Rostova",
        "role": UserRole.OPS_MANAGER.value,
        "is_verified": True,
        "is_active": True,
        "created_at": datetime(2025, 8, 1, 9, 0, tzinfo=timezone.utc),
    },
}


class AuthenticatedUser(BaseModel):
    """Authenticated user context object."""

    id: str
    email: str
    full_name: str
    role: str
    permissions: List[str]
    is_verified: bool
    is_active: bool
    created_at: datetime


async def get_user_record_by_id(user_id: str) -> Optional[Dict[str, Any]]:
    """Retrieve user record from memory or MongoDB."""
    if user_id in _memory_user_store:
        return _memory_user_store[user_id]

    try:
        db = get_mongo_db()
        doc = await db.users.find_one({"_id": user_id})
        if doc:
            _memory_user_store[user_id] = doc
            return doc
    except Exception:
        pass
    return None


async def get_user_record_by_email(email: str) -> Optional[Dict[str, Any]]:
    """Retrieve user record by email."""
    for u in _memory_user_store.values():
        if u.get("email") == email:
            return u

    try:
        db = get_mongo_db()
        doc = await db.users.find_one({"email": email})
        if doc:
            _memory_user_store[str(doc["_id"])] = doc
            return doc
    except Exception:
        pass
    return None


async def save_user_record(user_dict: Dict[str, Any]) -> None:
    """Save or update user record in memory and MongoDB."""
    user_id = str(user_dict["_id"])
    _memory_user_store[user_id] = user_dict

    try:
        db = get_mongo_db()
        await db.users.replace_one({"_id": user_id}, user_dict, upsert=True)
    except Exception as exc:
        logger.warning(f"Could not persist user to Mongo: {exc}")


async def get_current_user(
    request: Request,
    authorization: Optional[str] = Header(None),
    access_token: Optional[str] = Cookie(None),
) -> AuthenticatedUser:
    """Resolve and authenticate user via httpOnly cookie or Authorization Bearer header."""
    token: Optional[str] = None

    # Priority 1: Bearer token header
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
    # Priority 2: httpOnly secure cookie
    elif access_token:
        token = access_token

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        payload = decode_token(token)
        if payload.get("type") != "access":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token type; expected access token",
            )
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token subject",
            )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(exc),
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_record = await get_user_record_by_id(user_id)
    if not user_record:
        # Construct fallback authenticated user from valid token payload in test/demo
        role = payload.get("role", UserRole.FRAUD_ANALYST_L1.value)
        permissions = list(ROLE_PERMISSIONS.get(role, set()))
        return AuthenticatedUser(
            id=user_id,
            email=payload.get("email", "unknown@detrix.ai"),
            full_name=payload.get("name", "Fraud Investigator"),
            role=role,
            permissions=permissions,
            is_verified=True,
            is_active=True,
            created_at=datetime.now(timezone.utc),
        )

    if not user_record.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is deactivated",
        )

    role = user_record.get("role", UserRole.FRAUD_ANALYST_L1.value)
    permissions = list(ROLE_PERMISSIONS.get(role, set()))

    return AuthenticatedUser(
        id=str(user_record["_id"]),
        email=user_record["email"],
        full_name=user_record.get("full_name", ""),
        role=role,
        permissions=permissions,
        is_verified=user_record.get("is_verified", False),
        is_active=user_record.get("is_active", True),
        created_at=user_record.get("created_at", datetime.now(timezone.utc)),
    )


def require_permission(required_perm: str) -> Callable:
    """Dependency factory checking that the authenticated user holds required_perm."""
    async def permission_checker(
        current_user: AuthenticatedUser = Depends(get_current_user),
    ) -> AuthenticatedUser:
        if required_perm not in current_user.permissions:
            logger.warning(
                f"Access denied for user {current_user.email} (role: {current_user.role}): "
                f"Missing permission '{required_perm}'"
            )
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Forbidden: Action requires permission '{required_perm}'",
            )
        return current_user

    return permission_checker


def require_role(allowed_roles: List[str]) -> Callable:
    """Dependency factory checking that the user role is among allowed_roles."""
    async def role_checker(
        current_user: AuthenticatedUser = Depends(get_current_user),
    ) -> AuthenticatedUser:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Forbidden: Action requires one of roles: {allowed_roles}",
            )
        return current_user

    return role_checker
