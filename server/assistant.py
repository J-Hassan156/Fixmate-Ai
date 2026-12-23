"""Voice assistant brain: Gemini when GEMINI_API_KEY is set, otherwise keyword rules."""
import json, os, urllib.request
from .classify import CATEGORIES, rules

MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")
SYSTEM = ("You are the FixMate AI voice helper for a university campus. Reply in the user's language in at most two short sentences. "
          "To report a problem the user picks the place on the map and presses Submit; you never submit anything and you do not know complaint statuses "
          "(they are on the Dashboard). Return JSON: reply (string), report (boolean, true if a campus problem was described), category (one of: "
          + ", ".join(CATEGORIES) + ").")

def answer(text: str) -> dict:
    key = os.getenv("GEMINI_API_KEY")
    if key:
        try:
            body = {"systemInstruction": {"parts": [{"text": SYSTEM}]}, "contents": [{"role": "user", "parts": [{"text": text}]}],
                    "generationConfig": {"responseMimeType": "application/json"}}
            req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
                                         json.dumps(body).encode(), {"Content-Type": "application/json", "x-goog-api-key": key})
            with urllib.request.urlopen(req, timeout=15) as r:
                out = json.loads(json.load(r)["candidates"][0]["content"]["parts"][0]["text"])
            cat = out.get("category") if out.get("category") in CATEGORIES else "Other"
            return {"reply": str(out["reply"])[:400], "report": bool(out.get("report")), "category": cat, "source": "gemini"}
        except Exception as e:
            print("[fixmate] Gemini request failed:", type(e).__name__)
    cat = rules(text)["category"]
    found = cat != "Other"
    reply = f"This sounds like a {cat} problem. Mark the place on the map and press Submit." if found else "Tell me what is broken, for example: water is leaking."
    return {"reply": reply, "report": found, "category": cat, "source": "rules"}
