import os
import hmac
import hashlib
import json
import razorpay
import datetime
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.billing import Subscription, Transaction
from app.services.email_service import send_payment_failed_email

router = APIRouter(prefix="/api/billing", tags=["billing"])

RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID", "")
RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET", "")
RAZORPAY_WEBHOOK_SECRET = os.getenv("RAZORPAY_WEBHOOK_SECRET", "")

# Initialize Razorpay client
if RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET:
    razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))
else:
    razorpay_client = None


class OrderRequest(BaseModel):
    plan_tier: str  # e.g., "premium"


class OrderResponse(BaseModel):
    order_id: str
    amount: int
    currency: str
    key_id: str


# Plan prices (in INR paise)
PLAN_PRICES = {
    "basic": 7900,    # ₹79.00
    "premium": 15900  # ₹159.00
}


@router.post("/create-order", response_model=OrderResponse)
def create_order(request: OrderRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not razorpay_client:
        raise HTTPException(status_code=500, detail="Payment gateway not configured")

    if request.plan_tier not in PLAN_PRICES:
        raise HTTPException(status_code=400, detail="Invalid plan tier")

    amount = PLAN_PRICES[request.plan_tier]

    try:
        data = {
            "amount": amount,
            "currency": "INR",
            "receipt": f"receipt_{current_user.id}_{request.plan_tier}",
            "payment_capture": 1
        }
        order = razorpay_client.order.create(data=data)

        # Pre-create transaction record
        new_transaction = Transaction(
            user_id=current_user.id,
            razorpay_order_id=order["id"],
            amount=amount / 100.0,
            currency="INR",
            status="created",
            receipt=data["receipt"]
        )
        db.add(new_transaction)
        db.commit()

        return {
            "order_id": order["id"],
            "amount": amount,
            "currency": "INR",
            "key_id": RAZORPAY_KEY_ID
        }

    except razorpay.errors.ServerError:
        raise HTTPException(status_code=503, detail="Payment gateway is currently unavailable")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/webhook")
async def razorpay_webhook(request: Request, db: Session = Depends(get_db)):
    # Read raw body
    body = await request.body()
    signature = request.headers.get("x-razorpay-signature")

    if not signature:
        raise HTTPException(status_code=400, detail="Missing signature")

    if not RAZORPAY_WEBHOOK_SECRET:
        raise HTTPException(status_code=500, detail="Webhook secret not configured")

    if not razorpay_client:
        raise HTTPException(status_code=500, detail="Payment gateway not configured")

    # Verify signature
    try:
        razorpay_client.utility.verify_webhook_signature(body.decode("utf-8"), signature, RAZORPAY_WEBHOOK_SECRET)
    except razorpay.errors.SignatureVerificationError:
        print("Webhook signature verification failed. Potential tampering attempt.")
        raise HTTPException(status_code=400, detail="Invalid signature")

    # Parse payload
    try:
        payload = json.loads(body)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON payload")

    event_type = payload.get("event")
    
    try:
        payload_entity = payload["payload"]["payment"]["entity"]
        order_id = payload_entity.get("order_id")
        payment_id = payload_entity.get("id")
    except KeyError:
        return Response(status_code=200)

    print(f"Received webhook: {event_type} for order {order_id}")

    if event_type in ("payment.captured", "subscription.charged"):
        # Find transaction
        transaction = db.query(Transaction).filter(Transaction.razorpay_order_id == order_id).first()
        if transaction:
            transaction.status = "successful"
            transaction.razorpay_payment_id = payment_id
            
            # Extract tier from receipt
            plan_tier = "premium"
            if transaction.receipt and "_" in transaction.receipt:
                parts = transaction.receipt.split("_")
                if len(parts) >= 3:
                    plan_tier = parts[-1]
            
            # Update User plan
            user = db.query(User).filter(User.id == transaction.user_id).first()
            if user:
                user.plan_tier = plan_tier
                
                # Check for existing subscription or create one
                subscription = db.query(Subscription).filter(Subscription.user_id == user.id).first()
                thirty_days_later = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=30)
                
                if not subscription:
                    subscription = Subscription(
                        user_id=user.id,
                        plan_tier=plan_tier,
                        status="active",
                        current_term_end=thirty_days_later
                    )
                    db.add(subscription)
                    db.flush()
                else:
                    subscription.status = "active"
                    subscription.plan_tier = plan_tier
                    subscription.current_term_end = thirty_days_later
                
                transaction.subscription_id = subscription.id
                
            db.commit()

    elif event_type == "payment.failed":
        transaction = db.query(Transaction).filter(Transaction.razorpay_order_id == order_id).first()
        if transaction:
            transaction.status = "failed"
            transaction.razorpay_payment_id = payment_id
            db.commit()
            print(f"Payment failed for user {transaction.user_id}")
            user = db.query(User).filter(User.id == transaction.user_id).first()
            if user:
                await send_payment_failed_email(user.email, order_id)

    elif event_type == "subscription.cancelled":
        # Usually subscription structure will be payload["payload"]["subscription"]["entity"]
        try:
            sub_entity = payload["payload"]["subscription"]["entity"]
            sub_id = sub_entity.get("id")
            subscription = db.query(Subscription).filter(Subscription.razorpay_subscription_id == sub_id).first()
            if subscription:
                subscription.status = "cancelled"
                user = db.query(User).filter(User.id == subscription.user_id).first()
                if user:
                    user.plan_tier = "free"
                db.commit()
        except KeyError:
            pass
            
    return Response(status_code=200)

@router.get("/invoices")
def get_user_invoices(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    transactions = db.query(Transaction).filter(Transaction.user_id == current_user.id).order_by(Transaction.created_at.desc()).all()
    invoices = []
    for t in transactions:
        invoices.append({
            "id": t.id,
            "date": t.created_at,
            "amount": t.amount,
            "currency": t.currency,
            "status": t.status,
            "receipt": t.receipt
        })
    return {"invoices": invoices}

@router.get("/status")
def get_billing_status(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    subscription = db.query(Subscription).filter(Subscription.user_id == current_user.id).order_by(Subscription.created_at.desc()).first()
    
    current_term_end = None
    if subscription and subscription.status == "active":
        current_term_end = subscription.current_term_end
        
    # Also calculate current usage
    from app.models.skill_tree import SkillTree
    skill_trees_count = db.query(SkillTree).filter(SkillTree.user_id == current_user.id, SkillTree.engine_mode == 'skill-tree').count()
    roadmaps_count = db.query(SkillTree).filter(SkillTree.user_id == current_user.id, SkillTree.engine_mode == 'roadmap').count()
    projects_count = db.query(SkillTree).filter(SkillTree.user_id == current_user.id, SkillTree.engine_mode == 'project-flow').count()
    timelines_count = db.query(SkillTree).filter(SkillTree.user_id == current_user.id, SkillTree.engine_mode == 'timeline').count()
    
    return {
        "plan_tier": current_user.plan_tier or "free",
        "current_term_end": current_term_end,
        "showAds": current_user.show_ads,
        "usage": {
            "skill_trees": skill_trees_count,
            "roadmaps": roadmaps_count,
            "projects": projects_count,
            "timelines": timelines_count
        }
    }
