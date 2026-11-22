"""Unit & Integration Tests for Auth, Token Lifecycle & RBAC Matrix."""

import uuid
import pytest
from httpx import AsyncClient

from app.core.security import (
    ROLE_PERMISSIONS,
    UserRole,
    create_access_token,
    hash_password,
    verify_password,
)

UNIQUE_TEST_EMAIL = f"analyst_{uuid.uuid4().hex[:8]}@detrix.ai"


def test_password_hashing():
    """Verify bcrypt salt and verification."""
    pwd = "SecurePassword123!"
    hashed = hash_password(pwd)
    assert hashed != pwd
    assert verify_password(pwd, hashed) is True
    assert verify_password("WrongPassword", hashed) is False


@pytest.mark.asyncio
async def test_public_registration_rule_7_enforces_l1_role(async_client: AsyncClient):
    """Rule 7: Public registration can NEVER create L2 or Manager roles."""
    reg_payload = {
        "email": UNIQUE_TEST_EMAIL,
        "password": "Password123!",
        "full_name": "Junior Analyst",
    }
    res = await async_client.post("/api/v1/auth/register", json=reg_payload)
    assert res.status_code == 201
    data = res.json()

    assert data["role"] == UserRole.FRAUD_ANALYST_L1.value
    assert "case:read" in data["permissions"]
    # Verify no elevated permissions assigned
    assert "freeze:execute" not in data["permissions"]
    assert "users:manage" not in data["permissions"]


@pytest.mark.asyncio
async def test_auth_login_sets_cookie_and_returns_token(async_client: AsyncClient):
    """Verify login authenticates credentials, sets cookie, and returns JWT."""
    login_payload = {
        "email": UNIQUE_TEST_EMAIL,
        "password": "Password123!",
    }
    res = await async_client.post("/api/v1/auth/login", json=login_payload)
    assert res.status_code == 200
    data = res.json()

    assert "access_token" in data
    assert data["user"]["email"] == UNIQUE_TEST_EMAIL
    assert "access_token" in res.cookies


@pytest.mark.asyncio
async def test_rbac_permission_matrix_enforcement_rule_4(async_client: AsyncClient):
    """Rule 4: Backend is the source of truth for authorization."""
    # 1. Analyst L1 token
    token_l1 = create_access_token(
        user_id="user_l1",
        email="l1@detrix.ai",
        role=UserRole.FRAUD_ANALYST_L1.value,
    )
    headers_l1 = {"Authorization": f"Bearer {token_l1}"}

    # 2. Senior Investigator L2 token
    token_l2 = create_access_token(
        user_id="user_l2",
        email="l2@detrix.ai",
        role=UserRole.SENIOR_INVESTIGATOR_L2.value,
    )
    headers_l2 = {"Authorization": f"Bearer {token_l2}"}

    # 3. Operations Manager token
    token_mgr = create_access_token(
        user_id="user_mgr",
        email="mgr@detrix.ai",
        role=UserRole.OPS_MANAGER.value,
    )
    headers_mgr = {"Authorization": f"Bearer {token_mgr}"}

    # Test A: L1 cannot manage users -> 403
    res_l1_admin = await async_client.get("/api/v1/admin/users", headers=headers_l1)
    assert res_l1_admin.status_code == 403

    # Test B: L2 cannot manage users -> 403
    res_l2_admin = await async_client.get("/api/v1/admin/users", headers=headers_l2)
    assert res_l2_admin.status_code == 403

    # Test C: Manager CAN access users -> 200
    res_mgr_admin = await async_client.get("/api/v1/admin/users", headers=headers_mgr)
    assert res_mgr_admin.status_code == 200
