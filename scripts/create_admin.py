"""CLI Utility to initialize an OPS_MANAGER administrator for DETRIX."""

import argparse
import sys
import uuid
from datetime import datetime, timezone
from pathlib import Path

# Add backend directory to sys.path
backend_path = Path(__file__).resolve().parent.parent / "backend"
if str(backend_path) not in sys.path:
    sys.path.insert(0, str(backend_path))

from app.core.deps import get_user_record_by_email, save_user_record
from app.core.security import UserRole, hash_password
from app.services.audit import get_audit_service


async def create_admin(email: str, password: str, full_name: str) -> None:
    print(f"[*] Checking if account {email} already exists...")
    existing = await get_user_record_by_email(email)
    if existing:
        print(f"[-] Account {email} already exists with role: {existing.get('role')}")
        return

    user_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc)
    hashed_pwd = hash_password(password)

    user_doc = {
        "_id": user_id,
        "email": email,
        "password_hash": hashed_pwd,
        "full_name": full_name,
        "role": UserRole.OPS_MANAGER.value,
        "is_verified": True,
        "is_active": True,
        "created_at": now,
        "updated_at": now,
    }
    await save_user_record(user_doc)

    audit = get_audit_service()
    await audit.record_event(
        actor_id=user_id,
        actor_email=email,
        actor_role=UserRole.OPS_MANAGER.value,
        action="ADMIN_INITIALIZED",
        after_state={"role": UserRole.OPS_MANAGER.value, "email": email},
        comment="Initial system bootstrap administrator creation",
    )

    print("=" * 60)
    print(f"[+] Successfully created Operations Manager: {email}")
    print(f"[+] Role: {UserRole.OPS_MANAGER.value}")
    print("=" * 60)


def main() -> None:
    import asyncio

    parser = argparse.ArgumentParser(description="Create DETRIX Operations Manager")
    parser.add_argument("--email", default="admin@detrix.ai", help="Admin email")
    parser.add_argument("--password", default="AdminPass123!", help="Admin password")
    parser.add_argument("--name", default="Operations Manager", help="Full name")
    args = parser.parse_args()

    asyncio.run(create_admin(args.email, args.password, args.name))


if __name__ == "__main__":
    main()
