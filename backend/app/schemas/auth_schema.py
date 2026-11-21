"""Authentication & User Pydantic Schemas for DETRIX."""

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field

from app.core.security import UserRole


class UserRegisterRequest(BaseModel):
    """Public registration request. Always assigned L1 role (Rule 7)."""

    email: EmailStr = Field(..., description="Corporate email address")
    password: str = Field(..., min_length=8, description="Password (minimum 8 characters)")
    full_name: str = Field(..., min_length=2, max_length=100, description="Analyst full name")


class UserLoginRequest(BaseModel):
    """User login request credentials."""

    email: EmailStr
    password: str


class UserResponse(BaseModel):
    """Public user identity and capability representation."""

    id: str
    email: str
    full_name: str
    role: str
    permissions: List[str]
    is_verified: bool
    is_active: bool
    created_at: datetime


class TokenResponse(BaseModel):
    """Authentication token response payload."""

    access_token: str
    token_type: str = "bearer"
    expires_in_minutes: int
    user: UserResponse


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(..., min_length=8)


class VerifyEmailRequest(BaseModel):
    token: str


class UpdateRoleRequest(BaseModel):
    role: UserRole = Field(..., description="New role to assign: FRAUD_ANALYST_L1, SENIOR_INVESTIGATOR_L2, OPS_MANAGER")
