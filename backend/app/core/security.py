"""DETRIX Authentication, Cryptographic Security & RBAC Permission Matrix.

Defines:
1. Roles: FRAUD_ANALYST_L1, SENIOR_INVESTIGATOR_L2, OPS_MANAGER
2. Authoritative Single-File RBAC Permission Matrix
3. Password hashing via bcrypt
4. JWT token generation, signature validation, and cookie handling
5. Pluggable email verification and password reset dispatchers
"""

import os
from datetime import datetime, timedelta, timezone
from enum import Enum
from typing import Any, Dict, List, Optional, Set
import bcrypt
import jwt

from app.core.config import get_settings
from app.core.logging import get_logger

logger = get_logger(__name__)


class UserRole(str, Enum):
    """Authoritative user roles."""

    FRAUD_ANALYST_L1 = "FRAUD_ANALYST_L1"
    SENIOR_INVESTIGATOR_L2 = "SENIOR_INVESTIGATOR_L2"
    OPS_MANAGER = "OPS_MANAGER"


# Single-file authoritative permission matrix (Rule 4)
ROLE_PERMISSIONS: Dict[str, Set[str]] = {
    UserRole.FRAUD_ANALYST_L1.value: {
        "case:read",
        "case:write",
        "case:approve",     # Can approve CLEAR_MONITOR or HOLD_REQUEST_DOCS
        "sar:prepare",
        "alerts:read",
    },
    UserRole.SENIOR_INVESTIGATOR_L2.value: {
        "case:read",
        "case:write",
        "case:assign",
        "case:approve",
        "case:override",    # Can override engine with mandatory comment
        "freeze:execute",   # Authorized to execute account freeze
        "sar:prepare",
        "weights:edit",     # Can propose evidence weight modifications
        "alerts:read",
    },
    UserRole.OPS_MANAGER.value: {
        "case:read",
        "case:write",
        "case:assign",
        "case:approve",
        "case:override",
        "freeze:execute",
        "sar:prepare",
        "weights:edit",
        "weights:approve",  # Can activate weight changes
        "users:manage",     # Can modify user roles
        "audit:read_global",# Can inspect and verify tamper-evident audit logs
        "alerts:read",
    },
}


def hash_password(password: str) -> str:
    """Hash plaintext password using bcrypt with salt."""
    salt = bcrypt.gensalt(rounds=12)
    hashed = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed.decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify plaintext password against bcrypt hash."""
    try:
        return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))
    except Exception:
        return False


def create_access_token(
    user_id: str,
    email: str,
    role: str,
    expires_delta: Optional[timedelta] = None,
) -> str:
    """Generate signed JWT access token containing role and permissions."""
    settings = get_settings()
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    permissions = list(ROLE_PERMISSIONS.get(role, set()))

    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "permissions": permissions,
        "exp": expire,
        "iat": datetime.now(timezone.utc),
        "type": "access",
    }
    return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def create_refresh_token(user_id: str, expires_delta: Optional[timedelta] = None) -> str:
    """Generate signed JWT refresh token."""
    settings = get_settings()
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    )
    payload = {
        "sub": user_id,
        "exp": expire,
        "iat": datetime.now(timezone.utc),
        "type": "refresh",
    }
    return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def decode_token(token: str) -> Dict[str, Any]:
    """Decode and cryptographically verify a JWT token."""
    settings = get_settings()
    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
        )
        return payload
    except jwt.ExpiredSignatureError:
        raise ValueError("Token has expired")
    except jwt.PyJWTError as exc:
        raise ValueError(f"Invalid token: {exc}")


class ConsoleMailer:
    """Pluggable development mailer outputting verification and reset links to log."""

    @staticmethod
    def send_verification_email(email: str, token: str) -> None:
        verification_link = f"http://localhost:8000/api/v1/auth/verify-email?token={token}"
        logger.info(
            f"[EMAIL DISPATCH] Verification email for {email}: {verification_link}",
            extra={"email": email, "token": token},
        )

    @staticmethod
    def send_password_reset_email(email: str, token: str) -> None:
        reset_link = f"http://localhost:8000/api/v1/auth/reset-password?token={token}"
        logger.info(
            f"[EMAIL DISPATCH] Password reset email for {email}: {reset_link}",
            extra={"email": email, "token": token},
        )


def get_mailer() -> ConsoleMailer:
    """Retrieve pluggable mailer instance."""
    return ConsoleMailer()
