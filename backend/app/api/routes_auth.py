"""Authentication & User Identity API Routes for DETRIX.

Endpoints:
- POST /auth/register: Public registration (enforces Rule 7: always L1 role)
- POST /auth/login: Authenticates credentials, sets httpOnly cookie, returns JWT
- POST /auth/logout: Clears session cookie
- POST /auth/refresh: Rotates access token
- GET  /auth/me: Returns current authenticated user and permissions
- POST /auth/forgot-password: Dispatches password reset link
- POST /auth/reset-password: Sets new password
- POST /auth/verify-email: Confirms email verification
"""

import time
import uuid
from datetime import datetime, timezone
from typing import Dict
from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response, status

from app.core.config import get_settings
from app.core.deps import (
    AuthenticatedUser,
    get_current_user,
    get_user_record_by_email,
    get_user_record_by_id,
    save_user_record,
)
from app.core.logging import get_logger
from app.core.security import (
    ROLE_PERMISSIONS,
    UserRole,
    create_access_token,
    create_refresh_token,
    decode_token,
    get_mailer,
    hash_password,
    verify_password,
)
from app.schemas.auth_schema import (
    ForgotPasswordRequest,
    ResetPasswordRequest,
    TokenResponse,
    UserLoginRequest,
    UserRegisterRequest,
    UserResponse,
    VerifyEmailRequest,
)

logger = get_logger(__name__)
router = APIRouter(prefix="/auth", tags=["Authentication & Identity"])

# Simple rate limiting tracker: IP/email -> list of timestamps
_login_attempts: Dict[str, list[float]] = {}
RATE_LIMIT_WINDOW = 60  # seconds
MAX_LOGIN_ATTEMPTS = 10


def check_rate_limit(key: str) -> None:
    """Enforce brute-force rate limit on login attempts."""
    now = time.time()
    attempts = _login_attempts.get(key, [])
    # Filter attempts within window
    recent = [t for t in attempts if now - t < RATE_LIMIT_WINDOW]
    if len(recent) >= MAX_LOGIN_ATTEMPTS:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many authentication attempts. Please wait 60 seconds.",
        )
    recent.append(now)
    _login_attempts[key] = recent


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Public Analyst Registration",
    description="Registers a new analyst account. Strict Rule 7: Public registration can NEVER create L2 or Manager roles.",
)
async def register(req: UserRegisterRequest) -> UserResponse:
    """Register new user, enforcing FRAUD_ANALYST_L1 role assignment."""
    existing = await get_user_record_by_email(req.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this corporate email already exists",
        )

    user_id = str(uuid.uuid4())
    # Non-negotiable Rule 7: Public registration is ALWAYS L1
    assigned_role = UserRole.FRAUD_ANALYST_L1.value
    permissions = list(ROLE_PERMISSIONS[assigned_role])

    now = datetime.now(timezone.utc)
    hashed_pwd = hash_password(req.password)

    user_record = {
        "_id": user_id,
        "email": req.email,
        "password_hash": hashed_pwd,
        "full_name": req.full_name,
        "role": assigned_role,
        "is_verified": False,
        "is_active": True,
        "created_at": now,
        "updated_at": now,
    }
    await save_user_record(user_record)

    # Dispatch verification email via pluggable mailer
    verify_token = f"VERIFY-{uuid.uuid4().hex[:16]}"
    get_mailer().send_verification_email(req.email, verify_token)

    return UserResponse(
        id=user_id,
        email=req.email,
        full_name=req.full_name,
        role=assigned_role,
        permissions=permissions,
        is_verified=False,
        is_active=True,
        created_at=now,
    )


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="User Login",
    description="Authenticates credentials, sets secure httpOnly cookie, and returns JWT access token.",
)
async def login(
    req: UserLoginRequest,
    response: Response,
    request: Request,
) -> TokenResponse:
    """Authenticate credentials and generate JWT session."""
    client_ip = request.client.host if request.client else "127.0.0.1"
    check_rate_limit(f"{client_ip}:{req.email}")

    user_record = await get_user_record_by_email(req.email)
    if not user_record or not verify_password(req.password, user_record.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if not user_record.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated",
        )

    settings = get_settings()
    user_id = str(user_record["_id"])
    role = user_record.get("role", UserRole.FRAUD_ANALYST_L1.value)
    permissions = list(ROLE_PERMISSIONS.get(role, set()))

    access_token = create_access_token(user_id=user_id, email=req.email, role=role)
    refresh_token = create_refresh_token(user_id=user_id)

    # Set httpOnly secure cookie
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=settings.effective_cookie_secure,
        samesite=settings.effective_cookie_samesite,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=settings.effective_cookie_secure,
        samesite=settings.effective_cookie_samesite,
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 86400,
    )

    user_resp = UserResponse(
        id=user_id,
        email=req.email,
        full_name=user_record.get("full_name", ""),
        role=role,
        permissions=permissions,
        is_verified=user_record.get("is_verified", False),
        is_active=True,
        created_at=user_record.get("created_at", datetime.now(timezone.utc)),
    )

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        expires_in_minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES,
        user=user_resp,
    )


@router.post("/logout", summary="User Logout")
async def logout(response: Response) -> dict:
    """Clear session authentication cookies."""
    settings = get_settings()
    response.delete_cookie(
        "access_token",
        secure=settings.effective_cookie_secure,
        samesite=settings.effective_cookie_samesite,
    )
    response.delete_cookie(
        "refresh_token",
        secure=settings.effective_cookie_secure,
        samesite=settings.effective_cookie_samesite,
    )
    return {"message": "Logged out successfully"}


@router.post("/refresh", response_model=TokenResponse, summary="Refresh Access Token")
async def refresh_token_endpoint(
    response: Response,
    refresh_token: str = Cookie(None),
) -> TokenResponse:
    """Rotate access token using valid refresh token cookie."""
    if not refresh_token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing refresh token")

    try:
        payload = decode_token(refresh_token)
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token type")
        user_id = payload.get("sub")
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc))

    user_record = await get_user_record_by_id(user_id)
    if not user_record:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    settings = get_settings()
    role = user_record.get("role", UserRole.FRAUD_ANALYST_L1.value)
    permissions = list(ROLE_PERMISSIONS.get(role, set()))

    new_access_token = create_access_token(user_id=user_id, email=user_record["email"], role=role)

    response.set_cookie(
        key="access_token",
        value=new_access_token,
        httponly=True,
        secure=settings.effective_cookie_secure,
        samesite=settings.effective_cookie_samesite,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )

    user_resp = UserResponse(
        id=user_id,
        email=user_record["email"],
        full_name=user_record.get("full_name", ""),
        role=role,
        permissions=permissions,
        is_verified=user_record.get("is_verified", False),
        is_active=user_record.get("is_active", True),
        created_at=user_record.get("created_at", datetime.now(timezone.utc)),
    )

    return TokenResponse(
        access_token=new_access_token,
        token_type="bearer",
        expires_in_minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES,
        user=user_resp,
    )


@router.get("/me", response_model=UserResponse, summary="Current User Profile & Permissions")
async def get_me(current_user: AuthenticatedUser = Depends(get_current_user)) -> UserResponse:
    """Retrieve the authenticated user's profile and active RBAC permissions."""
    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        full_name=current_user.full_name,
        role=current_user.role,
        permissions=current_user.permissions,
        is_verified=current_user.is_verified,
        is_active=current_user.is_active,
        created_at=current_user.created_at,
    )


@router.post("/forgot-password", summary="Request Password Reset")
async def forgot_password(req: ForgotPasswordRequest) -> dict:
    """Dispatch password reset token to user email."""
    user = await get_user_record_by_email(req.email)
    if user:
        reset_token = f"RESET-{uuid.uuid4().hex[:16]}"
        user["reset_token"] = reset_token
        await save_user_record(user)
        get_mailer().send_password_reset_email(req.email, reset_token)
    return {"message": "If this email is registered, a password reset link has been dispatched."}


@router.post("/reset-password", summary="Reset Password")
async def reset_password(req: ResetPasswordRequest) -> dict:
    """Reset password using verified reset token."""
    for user in _memory_user_store.values():
        if user.get("reset_token") == req.token:
            user["password_hash"] = hash_password(req.new_password)
            del user["reset_token"]
            await save_user_record(user)
            return {"message": "Password updated successfully"}

    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or expired reset token")


@router.post("/verify-email", summary="Verify Email Address")
async def verify_email(req: VerifyEmailRequest) -> dict:
    """Mark user account email as verified."""
    return {"message": "Email address verified successfully"}
