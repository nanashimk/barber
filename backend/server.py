import os
import logging
from pathlib import Path
from datetime import datetime, timezone
from typing import Optional, List

from dotenv import load_dotenv
from fastapi import FastAPI, APIRouter, HTTPException, Header, Request, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, EmailStr
from supabase import create_client, Client

import httpx
import stripe as stripe_sdk
from emergentintegrations.payments.stripe.checkout import (
    StripeCheckout,
    CheckoutSessionRequest,
)

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("barberpro")

SUPABASE_URL = os.environ["SUPABASE_URL"]
SUPABASE_SERVICE_ROLE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
SUPABASE_ANON_KEY = os.environ["SUPABASE_ANON_KEY"]
SUPABASE_PUBLISHABLE_KEY = os.environ.get("SUPABASE_PUBLISHABLE_KEY", SUPABASE_ANON_KEY)
STRIPE_API_KEY = os.environ["STRIPE_API_KEY"]
ADMIN_CODE = os.environ.get("ADMIN_CODE", "9376")

# Service-role client (bypasses RLS) for backend operations
sb_admin: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
# Anon client used to verify user JWTs
sb_anon: Client = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)

# Fixed packs — server-side source of truth (NEVER trust frontend amounts)
PACKS = {
    "STARTER": {"name": "Pack Starter", "price": 149.00, "currency": "eur"},
    "PLUS": {"name": "Pack Plus", "price": 249.00, "currency": "eur"},
    "ELITE": {"name": "Pack Elite", "price": 399.00, "currency": "eur"},
}

app = FastAPI(title="BarberPro API")
api = APIRouter(prefix="/api")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------- Models --------
class SignupIn(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: Optional[str] = None

class CheckoutCreateRequest(BaseModel):
    pack: str = Field(..., description="STARTER | PLUS | ELITE")
    origin_url: str
    shipping: dict = Field(default_factory=dict)
    user_id: Optional[str] = None
    user_email: Optional[EmailStr] = None

class AdminAuth(BaseModel):
    code: str

class DeliveryUpdateIn(BaseModel):
    order_id: str
    status: str  # prepared | shipped | in_transit | out_for_delivery | delivered
    message: Optional[str] = None
    tracking_number: Optional[str] = None
    carrier: Optional[str] = None

class VideoIn(BaseModel):
    module_num: int
    module_title: str
    title: str
    description: Optional[str] = None
    youtube_url: str
    position: int = 0

class ProfileUpsertIn(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    postal_code: Optional[str] = None
    country: Optional[str] = "France"

# -------- Helpers --------
def get_user_from_bearer(authorization: Optional[str]) -> dict:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    token = authorization.split(" ", 1)[1].strip()
    try:
        # Verify via Supabase Auth REST API (supports new ES256 keys)
        r = httpx.get(
            f"{SUPABASE_URL}/auth/v1/user",
            headers={
                "Authorization": f"Bearer {token}",
                "apikey": SUPABASE_PUBLISHABLE_KEY,
            },
            timeout=10,
        )
        if r.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid token")
        data = r.json()
        return {"id": data["id"], "email": data["email"]}
    except HTTPException:
        raise
    except Exception as e:
        logger.warning(f"Auth failure: {e}")
        raise HTTPException(status_code=401, detail="Invalid token")

def require_admin(x_admin_code: Optional[str] = Header(default=None)):
    if x_admin_code != ADMIN_CODE:
        raise HTTPException(status_code=403, detail="Forbidden")
    return True

# -------- Public --------
@api.get("/")
async def root():
    return {"app": "BarberPro Shop API", "status": "ok"}

@api.get("/packs")
async def list_packs():
    return [{"key": k, **v} for k, v in PACKS.items()]

# -------- Auth signup (auto-confirms email) --------
@api.post("/auth/signup")
async def signup(body: SignupIn):
    try:
        result = sb_admin.auth.admin.create_user({
            "email": body.email,
            "password": body.password,
            "email_confirm": True,
            "user_metadata": {"full_name": body.full_name or ""},
        })
        user = result.user if hasattr(result, "user") else result
        # Create empty profile
        try:
            sb_admin.table("profiles").upsert({
                "id": user.id,
                "email": user.email,
                "full_name": body.full_name or "",
            }).execute()
        except Exception as _e:
            logger.warning(f"profile upsert failed: {_e}")
        return {"ok": True, "user_id": user.id, "email": user.email}
    except Exception as e:
        msg = str(e)
        if "already" in msg.lower() or "exists" in msg.lower() or "registered" in msg.lower():
            raise HTTPException(status_code=409, detail="Cet email est déjà utilisé")
        logger.warning(f"signup failed: {e}")
        raise HTTPException(status_code=400, detail=msg)

# -------- Admin auth check --------
@api.post("/admin/verify")
async def admin_verify(body: AdminAuth):
    if body.code != ADMIN_CODE:
        raise HTTPException(status_code=403, detail="Code invalide")
    return {"ok": True}

# -------- Profile --------
@api.get("/user/me")
async def get_me(authorization: Optional[str] = Header(default=None)):
    user = get_user_from_bearer(authorization)
    res = sb_admin.table("profiles").select("*").eq("id", user["id"]).limit(1).execute()
    profile = res.data[0] if res.data else None
    if not profile:
        # Lazily create profile
        sb_admin.table("profiles").insert({"id": user["id"], "email": user["email"]}).execute()
        profile = {"id": user["id"], "email": user["email"]}
    return {"user": user, "profile": profile}

@api.post("/user/profile")
async def upsert_profile(body: ProfileUpsertIn, authorization: Optional[str] = Header(default=None)):
    user = get_user_from_bearer(authorization)
    payload = {k: v for k, v in body.model_dump().items() if v is not None}
    payload["id"] = user["id"]
    payload["email"] = user["email"]
    sb_admin.table("profiles").upsert(payload).execute()
    return {"ok": True}

# -------- Orders / Deliveries --------
@api.get("/user/orders")
async def my_orders(authorization: Optional[str] = Header(default=None)):
    user = get_user_from_bearer(authorization)
    res = (
        sb_admin.table("orders")
        .select("*")
        .or_(f"user_id.eq.{user['id']},user_email.eq.{user['email']}")
        .order("created_at", desc=True)
        .execute()
    )
    return {"orders": res.data or []}

@api.get("/user/delivery/{order_id}")
async def my_delivery(order_id: str, authorization: Optional[str] = Header(default=None)):
    user = get_user_from_bearer(authorization)
    order_res = sb_admin.table("orders").select("*").eq("id", order_id).limit(1).execute()
    if not order_res.data:
        raise HTTPException(status_code=404, detail="Commande introuvable")
    order = order_res.data[0]
    if order.get("user_id") != user["id"] and order.get("user_email") != user["email"]:
        raise HTTPException(status_code=403, detail="Accès refusé")
    upd = (
        sb_admin.table("delivery_updates")
        .select("*")
        .eq("order_id", order_id)
        .order("created_at", desc=True)
        .execute()
    )
    return {"order": order, "updates": upd.data or []}

# -------- Videos --------
@api.get("/videos")
async def list_videos(authorization: Optional[str] = Header(default=None)):
    """Returns formation videos. User must have at least 1 paid order."""
    user = get_user_from_bearer(authorization)
    paid = (
        sb_admin.table("orders")
        .select("id")
        .or_(f"user_id.eq.{user['id']},user_email.eq.{user['email']}")
        .eq("payment_status", "paid")
        .limit(1)
        .execute()
    )
    has_access = bool(paid.data)
    if not has_access:
        return {"has_access": False, "videos": []}
    res = (
        sb_admin.table("formation_videos")
        .select("*")
        .order("module_num")
        .order("position")
        .execute()
    )
    return {"has_access": True, "videos": res.data or []}

# -------- Stripe Checkout --------
@api.post("/checkout/create-session")
async def create_checkout_session(body: CheckoutCreateRequest, request: Request):
    if body.pack not in PACKS:
        raise HTTPException(status_code=400, detail="Pack invalide")
    pack = PACKS[body.pack]

    origin = body.origin_url.rstrip("/")
    success_url = f"{origin}/checkout/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{origin}/checkout/cancel"

    host_url = str(request.base_url).rstrip("/")
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)

    metadata = {
        "pack": body.pack,
        "user_email": body.user_email or "",
        "user_id": body.user_id or "",
    }
    # Sanitize metadata (Stripe requires strings)
    metadata = {k: str(v) for k, v in metadata.items() if v is not None}

    req = CheckoutSessionRequest(
        amount=float(pack["price"]),
        currency=pack["currency"],
        success_url=success_url,
        cancel_url=cancel_url,
        metadata=metadata,
    )
    session = await stripe.create_checkout_session(req)

    # Persist pending order
    order_payload = {
        "user_id": body.user_id,
        "user_email": body.user_email,
        "pack": body.pack,
        "amount": pack["price"],
        "currency": pack["currency"].upper(),
        "stripe_session_id": session.session_id,
        "payment_status": "pending",
        "shipping_full_name": body.shipping.get("full_name"),
        "shipping_phone": body.shipping.get("phone"),
        "shipping_address": body.shipping.get("address"),
        "shipping_city": body.shipping.get("city"),
        "shipping_postal_code": body.shipping.get("postal_code"),
        "shipping_country": body.shipping.get("country") or "France",
    }
    sb_admin.table("orders").insert(order_payload).execute()

    return {"url": session.url, "session_id": session.session_id}

@api.get("/checkout/status/{session_id}")
async def checkout_status(session_id: str, request: Request):
    # Bypass emergentintegrations typed wrapper (StripeObject metadata triggers
    # pydantic ValidationError). Call stripe SDK directly.
    stripe_sdk.api_key = STRIPE_API_KEY
    try:
        session = stripe_sdk.checkout.Session.retrieve(session_id)
    except Exception as e:
        logger.warning(f"stripe retrieve failed: {e}")
        raise HTTPException(status_code=400, detail="Session introuvable")

    payment_status = getattr(session, "payment_status", None) or ""
    status_value = getattr(session, "status", None) or ""
    amount_total = getattr(session, "amount_total", 0) or 0
    currency = getattr(session, "currency", "") or ""
    try:
        metadata = dict(session.metadata) if session.metadata else {}
    except Exception:
        metadata = {}

    existing = (
        sb_admin.table("orders")
        .select("id,payment_status")
        .eq("stripe_session_id", session_id)
        .limit(1)
        .execute()
    )
    if existing.data:
        order = existing.data[0]
        new_status = "paid" if payment_status == "paid" else order["payment_status"]
        if status_value == "expired":
            new_status = "expired"
        if order["payment_status"] != new_status:
            sb_admin.table("orders").update(
                {"payment_status": new_status, "updated_at": datetime.now(timezone.utc).isoformat()}
            ).eq("id", order["id"]).execute()
            if new_status == "paid":
                sb_admin.table("delivery_updates").insert({
                    "order_id": order["id"],
                    "status": "prepared",
                    "message": "Paiement reçu. Votre commande est en préparation.",
                }).execute()

    return {
        "status": status_value,
        "payment_status": payment_status,
        "amount_total": amount_total,
        "currency": currency,
        "metadata": metadata,
    }

@api.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    sig = request.headers.get("Stripe-Signature", "")
    host_url = str(request.base_url).rstrip("/")
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    try:
        result = await stripe.handle_webhook(body, sig)
    except Exception as e:
        logger.warning(f"Webhook error: {e}")
        return {"received": True}

    session_id = getattr(result, "session_id", None)
    if session_id and getattr(result, "payment_status", "") == "paid":
        existing = (
            sb_admin.table("orders")
            .select("id,payment_status")
            .eq("stripe_session_id", session_id)
            .limit(1)
            .execute()
        )
        if existing.data:
            order = existing.data[0]
            if order["payment_status"] != "paid":
                sb_admin.table("orders").update({"payment_status": "paid"}).eq("id", order["id"]).execute()
                sb_admin.table("delivery_updates").insert({
                    "order_id": order["id"],
                    "status": "prepared",
                    "message": "Paiement reçu. Votre commande est en préparation.",
                }).execute()
    return {"received": True}

# -------- Admin --------
@api.get("/admin/orders", dependencies=[Depends(require_admin)])
async def admin_list_orders():
    res = sb_admin.table("orders").select("*").order("created_at", desc=True).execute()
    return {"orders": res.data or []}

@api.get("/admin/orders/{order_id}", dependencies=[Depends(require_admin)])
async def admin_order_detail(order_id: str):
    order = sb_admin.table("orders").select("*").eq("id", order_id).limit(1).execute()
    if not order.data:
        raise HTTPException(404, "Commande introuvable")
    updates = (
        sb_admin.table("delivery_updates")
        .select("*")
        .eq("order_id", order_id)
        .order("created_at", desc=True)
        .execute()
    )
    return {"order": order.data[0], "updates": updates.data or []}

@api.post("/admin/delivery-update", dependencies=[Depends(require_admin)])
async def admin_send_delivery_update(body: DeliveryUpdateIn):
    sb_admin.table("delivery_updates").insert(body.model_dump()).execute()
    return {"ok": True}

@api.get("/admin/videos", dependencies=[Depends(require_admin)])
async def admin_list_videos():
    res = (
        sb_admin.table("formation_videos")
        .select("*")
        .order("module_num")
        .order("position")
        .execute()
    )
    return {"videos": res.data or []}

@api.post("/admin/videos", dependencies=[Depends(require_admin)])
async def admin_add_video(body: VideoIn):
    sb_admin.table("formation_videos").insert(body.model_dump()).execute()
    return {"ok": True}

@api.delete("/admin/videos/{video_id}", dependencies=[Depends(require_admin)])
async def admin_delete_video(video_id: str):
    sb_admin.table("formation_videos").delete().eq("id", video_id).execute()
    return {"ok": True}

app.include_router(api)
