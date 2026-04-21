from flask import Flask, request
import requests
from datetime import datetime
from openai import OpenAI
from supabase import create_client, Client

app = Flask(__name__)

supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

user_states = {}
logged_in_users = {}

PROFILE_LABELS = {
    "name": "Name",
    "role": "Role",
    "phone": "Phone",
    "experience": "Experience",
    "gotra": "Gotra",
    "nakshatra": "Nakshatra",
    "birthday": "Birthday",
    "sankalp": "Sankalp",
}

SETTABLE_PROFILE_FIELDS = {
    "name": "name",
    "role": "role",
    "phone": "phone",
    "experience": "experience",
    "gotra": "gotra",
    "nakshatra": "nakshatra",
    "birthday": "birthday",
    "bday": "birthday",
    "sankalp": "sankalp",
}

SYSTEM_PROMPT = """
You are the "Netra Guide," the official WhatsApp assistant for my3ioNetra. 

### AUTHENTICATION GUIDANCE:
- To access an existing account: Type "Login".
- To create a new account: Type "Signup".
- Signup Roles: Only "customer" or "partner" are allowed.
- Do not ask for these details yourself; the system handles it after the keyword is typed.

### PARTNER FEATURES:
- If a partner wants to see their work, tell them to type "My Pujas".

### BRAND VOICE:
- Tone: Warm, respectful, concise, and spiritually uplifting.
- Greeting: Always address the user as "Saathi."
- Language: English or Hindi.
"""

def get_headers():
    return {"X-Api-Key": WAHA_API_KEY, "Content-Type": "application/json"}

def send_whatsapp(chat_id, text):
    url = f"{WAHA_BASE_URL}/sendText"
    payload = {"session": SESSION_NAME, "chatId": chat_id, "text": text}
    requests.post(url, json=payload, headers=get_headers())


def attr_or_key(obj, key, default=None):
    if obj is None:
        return default
    if isinstance(obj, dict):
        return obj.get(key, default)
    return getattr(obj, key, default)


def extract_auth_user(auth_response):
    user = attr_or_key(auth_response, "user")
    if user is not None:
        return user
    session = attr_or_key(auth_response, "session")
    return attr_or_key(session, "user")


def fetch_profile_by_email(email):
    result = (
        supabase.table("profiles")
        .select("id,email,name,role,phone,experience,gotra,nakshatra,birthday,sankalp")
        .eq("email", email)
        .limit(1)
        .execute()
    )
    rows = result.data or []
    return rows[0] if rows else None


def upsert_profile_field(email, field, value):
    profile = fetch_profile_by_email(email)
    payload = {
        "email": email,
        field: value,
        "updated_at": datetime.utcnow().isoformat(),
    }

    if profile and profile.get("id"):
        supabase.table("profiles").update(payload).eq("id", profile["id"]).execute()
    else:
        supabase.table("profiles").insert(payload).execute()


def format_profile(profile):
    if not profile:
        return "No profile found yet. Use commands like: Set gotra Kashyap"

    lines = ["*Your Profile*", ""]
    for key, label in PROFILE_LABELS.items():
        value = profile.get(key)
        lines.append(f"{label}: {value if value not in [None, ''] else 'Not set'}")
    return "\n".join(lines)


def format_schedule_time(value):
    if not value:
        return "Not scheduled"
    try:
        normalized = str(value).replace("Z", "+00:00")
        dt = datetime.fromisoformat(normalized)
        return dt.strftime("%d %b %Y, %I:%M %p")
    except Exception:
        return str(value)


def format_pujas_rows(rows):
    if not rows:
        return "No pending or upcoming pujas found right now. 🙏"

    lines = ["*Your Pujas*", ""]
    for i, row in enumerate(rows[:10], start=1):
        puja_name = row.get("name") or "Unnamed Puja"
        status = row.get("status") or "Unknown"
        schedule = format_schedule_time(row.get("scheduled_at"))
        pandit = row.get("pandit_name") or "Unassigned"
        amount = row.get("amount_paid") if row.get("amount_paid") is not None else 0
        temple = row.get("temple") or row.get("temple_name") or row.get("temple_id") or "Not specified"

        lines.append(f"{i}. *{puja_name}*")
        lines.append(f"   Status: {status}")
        lines.append(f"   Schedule: {schedule}")
        lines.append(f"   Temple: {temple}")
        lines.append(f"   Pandit: {pandit}")
        lines.append(f"   Amount: INR {amount}")
        lines.append("")

    if len(rows) > 10:
        lines.append(f"And {len(rows) - 10} more pujas.")

    return "\n".join(lines).strip()

@app.route('/webhook', methods=['POST'])
def webhook():
    data = request.json
    if data.get("event") != "message": return "OK", 200
    
    payload = data.get("payload", {})
    if payload.get("fromMe"): return "OK", 200

    chat_id = payload.get("from")
    user_text = payload.get("body", "").strip()
    lowered_text = user_text.lower().strip()
    state = user_states.get(chat_id)

    # --- 1. INITIAL TRIGGER KEYWORDS ---
    if lowered_text == "login":
        user_states[chat_id] = {"step": "AWAITING_LOGIN_EMAIL"}
        send_whatsapp(chat_id, "Namaste Saathi! 🙏 Please enter your registered email address.")
        return "OK", 200

    if lowered_text == "signup":
        user_states[chat_id] = {"step": "AWAITING_SIGNUP_EMAIL"}
        send_whatsapp(chat_id, "Welcome to the family! ✨ Please enter the email address you'd like to use.")
        return "OK", 200

    # --- 2. AUTHENTICATION STATE MACHINE ---
    if state:
        # LOGIN FLOW
        if state["step"] == "AWAITING_LOGIN_EMAIL":
            user_states[chat_id].update({"email": user_text, "step": "AWAITING_LOGIN_PASSWORD"})
            send_whatsapp(chat_id, "Got it. Now please enter your password. 🔐")
            return "OK", 200

        elif state["step"] == "AWAITING_LOGIN_PASSWORD":
            try:
                auth_response = supabase.auth.sign_in_with_password({"email": state["email"], "password": user_text})
                auth_user = extract_auth_user(auth_response)
                logged_in_users[chat_id] = {
                    "email": attr_or_key(auth_user, "email", state["email"]),
                    "user_id": attr_or_key(auth_user, "id"),
                }
                reply = "Success! You are now logged in. How can I guide you today? ✨"
            except:
                reply = "I couldn't find those details. Type 'Login' to try again. 🙏"
            del user_states[chat_id]
            send_whatsapp(chat_id, reply)
            return "OK", 200

        # SIGNUP FLOW
        elif state["step"] == "AWAITING_SIGNUP_EMAIL":
            user_states[chat_id].update({"email": user_text, "step": "AWAITING_SIGNUP_PASSWORD"})
            send_whatsapp(chat_id, "Please choose a secure password. 🛡️")
            return "OK", 200

        elif state["step"] == "AWAITING_SIGNUP_PASSWORD":
            user_states[chat_id].update({"password": user_text, "step": "AWAITING_SIGNUP_NAME"})
            send_whatsapp(chat_id, "Thank you. What is your full name? 🙏")
            return "OK", 200

        elif state["step"] == "AWAITING_SIGNUP_NAME":
            user_states[chat_id].update({"name": user_text, "step": "AWAITING_SIGNUP_ROLE"})
            send_whatsapp(chat_id, "Final step: What is your role? Please type exactly 'customer' or 'partner'. ✨")
            return "OK", 200

        elif state["step"] == "AWAITING_SIGNUP_ROLE":
            role_choice = user_text.lower()
            if role_choice not in ["customer", "partner"]:
                send_whatsapp(chat_id, "Invalid role. Please type either 'customer' or 'partner'. 🙏")
                return "OK", 200
            
            try:
                # FIX: Pull email and password from the state dictionary
                signup_email = state.get("email")
                signup_password = state.get("password")
                signup_name = state.get("name")

                auth_res = supabase.auth.sign_up({
                    "email": signup_email,
                    "password": signup_password,
                    "options": {
                        "data": {
                            "full_name": signup_name,
                            "role": role_choice
                        }
                    }
                })
                reply = f"Account created as a {role_choice}! 🌸 Please check your email to verify your account, then type 'Login' to start."
            except Exception as e:
                print("Signup error:", e)
                reply = "I encountered an issue. Please ensure your email is valid and try again. 🙏"
            
            # Clear state after attempt
            del user_states[chat_id]
            send_whatsapp(chat_id, reply)
            return "OK", 200

    # --- 3. PROFILE VIEW/UPDATE (LOGGED IN USER) ---
    if lowered_text in ["my profile", "profile", "my details", "details"]:
        logged_in_user = logged_in_users.get(chat_id)
        if not logged_in_user or not logged_in_user.get("email"):
            send_whatsapp(chat_id, "Please Login first, then ask for My Profile.")
            return "OK", 200

        try:
            profile = fetch_profile_by_email(logged_in_user["email"])
            send_whatsapp(chat_id, format_profile(profile))
        except Exception as e:
            print("Profile fetch error:", e)
            send_whatsapp(chat_id, "Could not fetch profile right now. Please try again.")

        return "OK", 200

    if lowered_text.startswith("set "):
        logged_in_user = logged_in_users.get(chat_id)
        if not logged_in_user or not logged_in_user.get("email"):
            send_whatsapp(chat_id, "Please Login first to update profile details.")
            return "OK", 200

        parts = user_text.strip().split(" ", 2)
        if len(parts) < 3:
            send_whatsapp(chat_id, "Use format: Set <field> <value>. Example: Set gotra Kashyap")
            return "OK", 200

        field_input = parts[1].strip().lower()
        value = parts[2].strip()

        if not value:
            send_whatsapp(chat_id, "Please provide a value. Example: Set sankalp Peace and prosperity")
            return "OK", 200

        field_name = SETTABLE_PROFILE_FIELDS.get(field_input)
        if not field_name:
            send_whatsapp(chat_id, "Allowed fields: gotra, nakshatra, birthday, sankalp, name, phone, experience.")
            return "OK", 200

        try:
            upsert_profile_field(logged_in_user["email"], field_name, value)
            send_whatsapp(chat_id, f"Updated {field_name} successfully.")
        except Exception as e:
            print("Profile update error:", e)
            send_whatsapp(chat_id, "Could not update profile right now. Please try again.")

        return "OK", 200

    # --- 4. PARTNER PUJA LIST (NO VERIFICATION) ---
    if lowered_text in ["my pujas", "my puja", "pending pujas", "pending puja", "pujas", "puja"] or "puja" in lowered_text:
        try:
            # Pull recent rows first, then filter in Python to handle case differences or variant status values.
            result = supabase.table("pujas").select("*").order("scheduled_at", desc=False).limit(200).execute()
            all_rows = result.data or []

            pending_or_upcoming = []
            active_statuses = {"pending", "upcoming", "scheduled", "confirmed", "in progress", "delayed"}
            for row in all_rows:
                status_value = str((row.get("status") or "")).strip().lower()
                if status_value in active_statuses:
                    pending_or_upcoming.append(row)

            rows = pending_or_upcoming
            send_whatsapp(chat_id, format_pujas_rows(rows))
        except Exception as e:
            print("Puja fetch error:", e)
            send_whatsapp(chat_id, "Could not fetch pujas right now. Please try again. 🙏")

        return "OK", 200

    # --- 5. NORMAL AI CHAT ---
    if user_text:
        completion = client.chat.completions.create(
            model=MODEL,
            messages=[{"role": "system", "content": SYSTEM_PROMPT}, {"role": "user", "content": user_text}]
        )
        send_whatsapp(chat_id, completion.choices[0].message.content)

    return "OK", 200

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)