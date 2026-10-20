import os
import random
import httpx
from dotenv import load_dotenv

load_dotenv()

BREVO_API_KEY = os.getenv("BREVO_API_KEY")
EMAIL_FROM = os.getenv("EMAIL_FROM")

def generate_otp() -> str:
    return str(random.randint(100000, 999999))

async def send_otp_email(email_to: str, otp_code: str):
    """Sends an OTP email using Brevo's REST API."""
    if not BREVO_API_KEY:
        # For development, if no key is present, we still log for convenience
        # but in production, we should ensure the key is always set.
        print(f"DEBUG: Missing BREVO_API_KEY. OTP for {email_to} is {otp_code}")
        return False

    url = "https://api.brevo.com/v3/smtp/email"
    headers = {
        "accept": "application/json",
        "api-key": BREVO_API_KEY,
        "content-type": "application/json"
    }
    
    payload = {
        "sender": {"email": EMAIL_FROM, "name": "Flownotic"},
        "to": [{"email": email_to}],
        "subject": "Flownotic - Your OTP Verification Code",
        "htmlContent": f"""
            <html>
                <body style="font-family: sans-serif; padding: 20px; color: #334155;">
                    <div style="max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; padding: 40px; text-align: center;">
                        <h2 style="color: #27187E; font-size: 28px; font-weight: 800; margin-bottom: 10px;">Welcome to Flownotic!</h2>
                        <p style="font-size: 16px; color: #64748b; margin-bottom: 30px;">Plot your path to success. Use the code below to verify your email.</p>
                        <div style="font-size: 40px; font-weight: 900; color: #27187E; background: #F7F7FF; padding: 20px; border-radius: 12px; display: inline-block; letter-spacing: 10px; margin-bottom: 30px;">
                            {otp_code}
                        </div>
                        <p style="font-size: 14px; color: #94a3b8;">This code will expire in 10 minutes.</p>
                        <div style="margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 20px;">
                            <p style="font-size: 12px; color: #94a3b8;">&copy; 2026 Flownotic. All rights reserved.</p>
                        </div>
                    </div>
                </body>
            </html>
        """
    }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(url, headers=headers, json=payload)
            if response.status_code in [200, 201, 202]:
                return True
            else:
                print(f"Brevo Error: {response.text}")
                return False
    except Exception as e:
        print(f"Email system error: {e}")
        return False

async def send_payment_failed_email(email_to: str, order_id: str):
    """Sends a notification email when a payment fails."""
    if not BREVO_API_KEY:
        print(f"DEBUG: Missing BREVO_API_KEY. Payment failed for {email_to}, order {order_id}")
        return False

    url = "https://api.brevo.com/v3/smtp/email"
    headers = {
        "accept": "application/json",
        "api-key": BREVO_API_KEY,
        "content-type": "application/json"
    }
    
    payload = {
        "sender": {"email": EMAIL_FROM, "name": "Flownotic Billing"},
        "to": [{"email": email_to}],
        "subject": "Flownotic - Payment Failed",
        "htmlContent": f"""
            <html>
                <body style="font-family: sans-serif; padding: 20px; color: #334155;">
                    <div style="max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; padding: 40px; text-align: center;">
                        <h2 style="color: #e11d48; font-size: 24px; font-weight: 800; margin-bottom: 10px;">Payment Failed</h2>
                        <p style="font-size: 16px; color: #64748b; margin-bottom: 20px;">We were unable to process your recent payment for order <strong>{order_id}</strong>.</p>
                        <p style="font-size: 16px; color: #64748b; margin-bottom: 30px;">Please check your payment details and try again to avoid any interruption in your premium access.</p>
                        <div style="margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 20px;">
                            <p style="font-size: 12px; color: #94a3b8;">&copy; 2026 Flownotic. All rights reserved.</p>
                        </div>
                    </div>
                </body>
            </html>
        """
    }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(url, headers=headers, json=payload)
            return response.status_code in [200, 201, 202]
    except Exception as e:
        print(f"Email system error: {e}")
        return False
