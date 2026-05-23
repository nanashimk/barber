"""BarberPro backend API tests.

Covers: public, auth, profile, orders, videos, Stripe checkout, admin.
"""
import os
import time
import uuid

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://ae698b62-caf5-4e18-af94-81da93f48a32.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"
SUPABASE_URL = "https://jsrxwwiqkgeipnzffqhs.supabase.co"
SUPABASE_PUBLISHABLE_KEY = "sb_publishable_YkveariHZKaYCxSA-duTtg_g7LJ9cWs"
ADMIN_CODE = "9376"
EXISTING_EMAIL = "daryl.barber@gmail.com"
EXISTING_PASSWORD = "TestPass123!"


@pytest.fixture(scope="session")
def s():
    sess = requests.Session()
    sess.headers["Content-Type"] = "application/json"
    return sess


@pytest.fixture(scope="session")
def user_access_token():
    """Sign in the seeded user via Supabase Auth to get an ES256 token."""
    r = requests.post(
        f"{SUPABASE_URL}/auth/v1/token?grant_type=password",
        headers={"apikey": SUPABASE_PUBLISHABLE_KEY, "Content-Type": "application/json"},
        json={"email": EXISTING_EMAIL, "password": EXISTING_PASSWORD},
        timeout=15,
    )
    if r.status_code != 200:
        pytest.skip(f"Supabase login failed: {r.status_code} {r.text[:200]}")
    return r.json()["access_token"]


@pytest.fixture(scope="session")
def auth_headers(user_access_token):
    return {"Authorization": f"Bearer {user_access_token}", "Content-Type": "application/json"}


# ---------- Public ----------
class TestPublic:
    def test_root(self, s):
        r = s.get(f"{API}/")
        assert r.status_code == 200
        data = r.json()
        assert data.get("status") == "ok"

    def test_packs(self, s):
        r = s.get(f"{API}/packs")
        assert r.status_code == 200
        packs = r.json()
        assert isinstance(packs, list) and len(packs) == 3
        by_key = {p["key"]: p for p in packs}
        assert by_key["STARTER"]["price"] == 149.0
        assert by_key["PLUS"]["price"] == 249.0
        assert by_key["ELITE"]["price"] == 399.0


# ---------- Signup ----------
class TestSignup:
    def test_signup_creates_user(self, s):
        email = f"test_{uuid.uuid4().hex[:10]}@barberpro-test.com"
        r = s.post(f"{API}/auth/signup", json={"email": email, "password": "TestPass123!", "full_name": "Test User"})
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["ok"] is True
        assert data["email"] == email
        assert "user_id" in data

    def test_signup_conflict(self, s):
        r = s.post(f"{API}/auth/signup", json={"email": EXISTING_EMAIL, "password": "TestPass123!"})
        assert r.status_code == 409, r.text


# ---------- Supabase login → /user/me ----------
class TestUserMe:
    def test_login_returns_token(self, user_access_token):
        assert isinstance(user_access_token, str) and len(user_access_token) > 20

    def test_me_with_valid_token(self, s, auth_headers):
        r = s.get(f"{API}/user/me", headers=auth_headers)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["user"]["email"] == EXISTING_EMAIL
        assert "profile" in data

    def test_me_with_invalid_token(self, s):
        r = s.get(f"{API}/user/me", headers={"Authorization": "Bearer notavalidtoken"})
        assert r.status_code == 401

    def test_me_missing_token(self, s):
        r = s.get(f"{API}/user/me")
        assert r.status_code == 401

    def test_update_profile(self, s, auth_headers):
        r = s.post(
            f"{API}/user/profile",
            headers=auth_headers,
            json={"full_name": "Daryl Test", "city": "Paris", "country": "France"},
        )
        assert r.status_code == 200, r.text
        assert r.json().get("ok") is True
        # verify
        me = s.get(f"{API}/user/me", headers=auth_headers).json()
        assert me["profile"].get("full_name") == "Daryl Test"
        assert me["profile"].get("city") == "Paris"

    def test_user_orders_returns_list(self, s, auth_headers):
        r = s.get(f"{API}/user/orders", headers=auth_headers)
        assert r.status_code == 200
        assert isinstance(r.json().get("orders"), list)


# ---------- Videos (gated) ----------
class TestVideosGate:
    def test_videos_no_paid_order(self, s, auth_headers):
        r = s.get(f"{API}/videos", headers=auth_headers)
        # User may already have a paid order from prior tests; accept both shapes.
        assert r.status_code == 200
        data = r.json()
        assert "has_access" in data
        assert "videos" in data
        if not data["has_access"]:
            assert data["videos"] == []


# ---------- Stripe checkout ----------
class TestCheckout:
    def test_create_session_invalid_pack(self, s):
        r = s.post(
            f"{API}/checkout/create-session",
            json={"pack": "BOGUS", "origin_url": BASE_URL, "shipping": {}},
        )
        assert r.status_code == 400

    def test_create_session_starter(self, s):
        r = s.post(
            f"{API}/checkout/create-session",
            json={
                "pack": "STARTER",
                "origin_url": BASE_URL,
                "shipping": {"full_name": "Test", "city": "Paris", "country": "France"},
                "user_email": "checkout_test@barberpro-test.com",
            },
        )
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["url"].startswith("https://checkout.stripe.com"), data
        assert data["session_id"].startswith("cs_live_"), data
        # Persist for next test
        pytest.shared_session_id = data["session_id"]

    def test_status_returns_state(self, s):
        sid = getattr(pytest, "shared_session_id", None)
        if not sid:
            pytest.skip("no session id from previous test")
        r = s.get(f"{API}/checkout/status/{sid}")
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["payment_status"] in ("open", "paid", "unpaid", "no_payment_required")
        assert data["status"] in ("open", "complete", "expired")
        # New payload fields after SDK-direct fix
        assert "amount_total" in data and isinstance(data["amount_total"], int)
        assert data["amount_total"] == 14900  # STARTER 149.00 EUR in cents
        assert data.get("currency") == "eur"
        assert isinstance(data.get("metadata"), dict)
        # NOTE: metadata is currently empty {} because emergentintegrations
        # CheckoutSessionRequest does not forward metadata to Stripe on create.
        # The fix under test only ensures /checkout/status returns a dict
        # (was failing with pydantic ValidationError previously).


# ---------- Admin ----------
class TestAdmin:
    def test_admin_verify_ok(self, s):
        r = s.post(f"{API}/admin/verify", json={"code": ADMIN_CODE})
        assert r.status_code == 200
        assert r.json()["ok"] is True

    def test_admin_verify_bad(self, s):
        r = s.post(f"{API}/admin/verify", json={"code": "0000"})
        assert r.status_code == 403

    def test_admin_orders_requires_header(self, s):
        r = s.get(f"{API}/admin/orders")
        assert r.status_code == 403

    def test_admin_orders_with_header(self, s):
        r = s.get(f"{API}/admin/orders", headers={"X-Admin-Code": ADMIN_CODE})
        assert r.status_code == 200
        assert isinstance(r.json()["orders"], list)

    def test_admin_videos_requires_header(self, s):
        r = s.get(f"{API}/admin/videos")
        assert r.status_code == 403

    def test_admin_video_crud(self, s):
        h = {"X-Admin-Code": ADMIN_CODE, "Content-Type": "application/json"}
        # create
        payload = {
            "module_num": 99,
            "module_title": "TEST Module",
            "title": "TEST Video",
            "description": "from pytest",
            "youtube_url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "position": 0,
        }
        r = s.post(f"{API}/admin/videos", json=payload, headers=h)
        assert r.status_code == 200, r.text
        # list and find ours
        lst = s.get(f"{API}/admin/videos", headers=h).json()["videos"]
        target = next((v for v in lst if v.get("title") == "TEST Video" and v.get("module_num") == 99), None)
        assert target is not None
        # delete
        r = s.delete(f"{API}/admin/videos/{target['id']}", headers=h)
        assert r.status_code == 200

    def test_admin_delivery_update_needs_existing_order(self, s):
        h = {"X-Admin-Code": ADMIN_CODE, "Content-Type": "application/json"}
        orders = s.get(f"{API}/admin/orders", headers=h).json()["orders"]
        if not orders:
            pytest.skip("no orders to attach delivery update to")
        oid = orders[0]["id"]
        r = s.post(
            f"{API}/admin/delivery-update",
            headers=h,
            json={"order_id": oid, "status": "shipped", "message": "TEST update", "tracking_number": "TEST123", "carrier": "Colissimo"},
        )
        assert r.status_code == 200
