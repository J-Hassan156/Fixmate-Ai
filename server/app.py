"""FixMate AI API: PostgreSQL/PostGIS, JWT auth, role-based access, university-level data separation.
Env: FIXMATE_DSN (default postgresql://localhost/fixmate), FIXMATE_JWT_SECRET, FIXMATE_UPLOADS
Run (from fixmate/):  uvicorn server.app:app --reload
"""
import os, re, secrets, time, uuid
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
import jwt
from fastapi import Depends, FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import FileResponse, JSONResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from fastapi.staticfiles import StaticFiles
from psycopg import OperationalError
from psycopg.errors import UniqueViolation
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool
from pydantic import BaseModel, Field
from .classify import CATEGORIES, PRIORITIES, cached_or_rules, classify
from .assistant import answer
from .security import check_pw, hash_pw

ROOT = Path(__file__).parent
DSN = os.getenv("FIXMATE_DSN") or os.getenv("DATABASE_URL") or "postgresql://localhost/fixmate"
# Vercel's filesystem is read-only except /tmp (files there are temporary)
UPLOADS = Path("/tmp/uploads" if os.getenv("VERCEL") else os.getenv("FIXMATE_UPLOADS", ROOT / "uploads")); UPLOADS.mkdir(parents=True, exist_ok=True)
SECRET = os.getenv("FIXMATE_JWT_SECRET")
if not SECRET:
    SECRET = secrets.token_urlsafe(32)
    print("[fixmate] FIXMATE_JWT_SECRET not set: using a random one (logins reset on restart).")

STATUSES = ["pending", "in_progress", "resolved", "rejected"]
_logins = defaultdict(deque)
NEXT = {"pending": {"in_progress", "resolved", "rejected"}, "in_progress": {"pending", "resolved", "rejected"},
        "resolved": {"in_progress"}, "rejected": {"pending"}}
MAX_BYTES, MAX_FILES = 5 * 1024 * 1024, 4

pool = ConnectionPool(DSN, min_size=1, max_size=10, kwargs={"row_factory": dict_row, "prepare_threshold": None}, timeout=5, open=False)

@asynccontextmanager
async def lifespan(_):
    pool.open(); yield; pool.close()

app = FastAPI(title="FixMate AI API", lifespan=lifespan)

@app.exception_handler(OperationalError)
async def db_unavailable(_, exc):   # includes pool timeouts: fail fast with a clear message instead of hanging
    return JSONResponse({"detail": "The database is temporarily unavailable. Please try again shortly."}, status_code=503)

# ---------- auth / RBAC ----------
bearer = HTTPBearer(auto_error=False)

def current(cred: HTTPAuthorizationCredentials | None = Depends(bearer)):
    if not cred: raise HTTPException(401, "Sign in required")
    try:
        sub = jwt.decode(cred.credentials, SECRET, algorithms=["HS256"])["sub"]
    except (jwt.PyJWTError, KeyError):
        raise HTTPException(401, "Invalid or expired session")
    with pool.connection() as c:   # re-read every request: role changes and deactivation apply immediately
        u = c.execute("SELECT id::text, university_id::text, email, full_name, role::text FROM users WHERE id=%s AND is_active", (sub,)).fetchone()
    if not u: raise HTTPException(401, "Invalid or expired session")
    return u

def require(*roles):
    def dep(u=Depends(current)):
        if u["role"] not in roles: raise HTTPException(403, "You do not have access to this action")
        return u
    return dep

TENANT = require("student", "staff", "admin")   # any user bound to a university
STAFF = require("staff", "admin")
ADMIN = require("admin")

class Reg(BaseModel):
    university_slug: str; email: str; full_name: str = Field(min_length=2, max_length=100); password: str = Field(min_length=8, max_length=128)
class Login(BaseModel):
    email: str; password: str

def token_for(uid): return jwt.encode({"sub": uid, "exp": datetime.now(timezone.utc) + timedelta(hours=8)}, SECRET, "HS256")

@app.get("/api/config")
def config():
    with pool.connection() as c:
        unis = c.execute("SELECT slug, name FROM universities ORDER BY name").fetchall()
    return {"categories": CATEGORIES, "statuses": STATUSES, "universities": unis}

@app.post("/api/auth/register", status_code=201)
def register(r: Reg):   # self-service sign-up always creates a STUDENT; staff/admin are created by an administrator via CLI
    email = r.email.strip().lower()
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email): raise HTTPException(422, "Invalid email")
    with pool.connection() as c:
        uni = c.execute("SELECT id::text, email_domain, name FROM universities WHERE slug=%s", (r.university_slug,)).fetchone()
        if not uni: raise HTTPException(422, "Unknown university")
        if uni["email_domain"] and not email.endswith("@" + uni["email_domain"]):
            raise HTTPException(422, f"Use your @{uni['email_domain']} email")
        try:
            u = c.execute("INSERT INTO users(university_id,email,password_hash,full_name,role) VALUES(%s,%s,%s,%s,'student') RETURNING id::text",
                          (uni["id"], email, hash_pw(r.password), r.full_name.strip())).fetchone()
        except UniqueViolation:
            raise HTTPException(409, "Email already registered")
    return {"token": token_for(u["id"]), "user": {"full_name": r.full_name.strip(), "role": "student", "university": uni["name"]}}

@app.post("/api/auth/login")
def login(r: Login):
    q, t = _logins[r.email.strip().lower()], time.monotonic()   # at most 10 attempts per email per minute
    while q and t - q[0] > 60: q.popleft()
    if len(q) >= 10: raise HTTPException(429, "Too many sign-in attempts. Please wait a minute.")
    q.append(t)
    with pool.connection() as c:
        u = c.execute("SELECT u.id::text, u.password_hash, u.role::text, u.full_name, (SELECT name FROM universities WHERE id=u.university_id) AS university FROM users u WHERE lower(u.email)=%s AND u.is_active", (r.email.strip().lower(),)).fetchone()
    if not u or not check_pw(r.password, u["password_hash"]): raise HTTPException(401, "Wrong email or password")
    return {"token": token_for(u["id"]), "user": {"full_name": u["full_name"], "role": u["role"], "university": u["university"]}}

@app.get("/api/me")
def me(u=Depends(current)): return {k: u[k] for k in ("email", "full_name", "role")}

_calls = defaultdict(deque)
class Describe(BaseModel):
    description: str = Field(min_length=10, max_length=2000)

@app.post("/api/classify")
def suggest(b: Describe, u=Depends(TENANT)):   # category + priority suggestion; rate-limited because it may call an external AI API
    q, t = _calls[u["id"]], time.monotonic()
    while q and t - q[0] > 60: q.popleft()
    if len(q) >= 20: raise HTTPException(429, "Too many suggestions. Please wait a moment.")
    q.append(t)
    return classify(b.description)

@app.post("/api/assistant")
def assistant(b: Describe, u=Depends(TENANT)):
    q, t = _calls[u["id"]], time.monotonic()
    while q and t - q[0] > 60: q.popleft()
    if len(q) >= 20: raise HTTPException(429, "Too many requests. Please wait a moment.")
    q.append(t)
    return answer(b.description)

# ---------- GIS layers (scoped to the caller's university) ----------
LAYERS = {
    "boundary": "SELECT id::text, name, NULL::text AS category, NULL::int AS levels, status::text, source, osm_ref, ST_AsGeoJSON(geom)::json AS g FROM campus_boundaries WHERE university_id=%s",
    "buildings": "SELECT id::text, name, NULL::text AS category, levels, status::text, source, osm_ref, ST_AsGeoJSON(geom)::json AS g FROM buildings WHERE university_id=%s",
    "facilities": "SELECT id::text, name, category, NULL::int AS levels, status::text, source, osm_ref, ST_AsGeoJSON(geom)::json AS g FROM facilities WHERE university_id=%s"}

@app.get("/api/layers/{layer}")
def layer(layer: str, u=Depends(TENANT)):
    if layer not in LAYERS: raise HTTPException(404, "Unknown layer")
    with pool.connection() as c:
        rows = c.execute(LAYERS[layer], (u["university_id"],)).fetchall()
    return {"type": "FeatureCollection", "features": [
        {"type": "Feature", "geometry": r["g"], "properties": {
            "id": r["id"], "name": r["name"], "status": r["status"], "source": r["source"], "osm_ref": r["osm_ref"],
            "levels": r["levels"], "category": r["category"], "amenity": r["category"]}} for r in rows]}

# ---------- complaints ----------
SEL = """SELECT c.public_id AS complaint_id, un.slug AS university_id, c.building_id::text, b.name AS building_name,
  ST_Y(l.geom::geometry) AS latitude, ST_X(l.geom::geometry) AS longitude, l.source AS location_source,
  c.category, c.description, c.status::text AS status, c.priority::text AS priority, c.ai_category, c.ai_priority::text AS ai_priority, c.ai_source, d.name AS assigned_department, a.full_name AS assigned_to,
  c.created_at, c.updated_at,
  COALESCE((SELECT array_agg(filename ORDER BY id) FROM attachments x WHERE x.complaint_id=c.id), '{}') AS files
FROM complaints c JOIN universities un ON un.id=c.university_id JOIN complaint_locations l ON l.complaint_id=c.id
LEFT JOIN buildings b ON b.id=c.building_id LEFT JOIN departments d ON d.id=c.assigned_department_id LEFT JOIN users a ON a.id=c.assigned_to"""

def file_url(name):   # short-lived signed link: <img> tags cannot send an Authorization header
    t = jwt.encode({"f": name, "exp": datetime.now(timezone.utc) + timedelta(minutes=15)}, SECRET, "HS256")
    return f"/api/files/{name}?t={t}"

def shape(r):
    r["images"] = [file_url(f) for f in r.pop("files")]
    return r

def image_type(b: bytes):
    if b[:3] == b"\xff\xd8\xff": return "jpg", "image/jpeg"
    if b[:8] == b"\x89PNG\r\n\x1a\n": return "png", "image/png"
    if b[:4] == b"RIFF" and b[8:12] == b"WEBP": return "webp", "image/webp"
    return None, None

def insert_complaint(*args):   # remove already-written files if the transaction fails
    written = []
    try:
        return _insert_complaint(*args, written)
    except BaseException:
        for f in written: f.unlink(missing_ok=True)
        raise

def _insert_complaint(u, category, description, lat, lng, building_id, loc_source, saved, priority, ai, written):
    with pool.connection() as c:
        uid = u["university_id"]
        pt = "ST_SetSRID(ST_MakePoint(%s,%s),4326)"
        b = c.execute(f"SELECT EXISTS(SELECT 1 FROM campus_boundaries WHERE university_id=%s) AS has,"
                      f" EXISTS(SELECT 1 FROM campus_boundaries WHERE university_id=%s AND ST_Covers(geom,{pt})) AS inside", (uid, uid, lng, lat)).fetchone()
        if b["has"] and not b["inside"]: raise HTTPException(422, "This location is outside the campus boundary")
        if building_id:   # must belong to the caller's university
            if not c.execute("SELECT 1 FROM buildings WHERE id=%s AND university_id=%s", (building_id, uid)).fetchone():
                raise HTTPException(422, "Unknown building")
        else:             # spatial lookup: which mapped building contains the pin?
            r = c.execute(f"SELECT id::text FROM buildings WHERE university_id=%s AND ST_Covers(geom,{pt}) LIMIT 1", (uid, lng, lat)).fetchone()
            building_id = r["id"] if r else None
        row = c.execute("INSERT INTO complaints(university_id,reporter_id,building_id,category,description,priority,ai_category,ai_priority,ai_source) VALUES(%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING id, public_id",
                        (uid, u["id"], building_id, category, description, priority, ai["category"], ai["priority"], ai["source"])).fetchone()
        cid, pid = row["id"], row["public_id"]
        c.execute(f"INSERT INTO complaint_locations(complaint_id,geom,source) VALUES(%s,{pt}::geography,%s)", (cid, lng, lat, loc_source))
        c.execute("INSERT INTO complaint_status_history(complaint_id,to_status,changed_by,note) VALUES(%s,'pending',%s,'Submitted')", (cid, u["id"]))
        for name, mime, data in saved:
            (UPLOADS / name).write_bytes(data); written.append(UPLOADS / name)
            c.execute("INSERT INTO attachments(complaint_id,filename,mime,size) VALUES(%s,%s,%s,%s)", (cid, name, mime, len(data)))
        return {"complaint_id": pid, "status": "pending", "building_id": building_id}

@app.post("/api/complaints", status_code=201)
async def create(category: str = Form(...), description: str = Form(...), latitude: float = Form(...), longitude: float = Form(...),
                 building_id: str | None = Form(None), location_source: str = Form("map_pin"), priority: str = Form("medium"),
                 images: list[UploadFile] = File(default=[]), u=Depends(TENANT)):
    description = description.strip()
    if category not in CATEGORIES: raise HTTPException(422, "Unknown category")
    if priority not in PRIORITIES: raise HTTPException(422, "Unknown priority")
    if not 10 <= len(description) <= 2000: raise HTTPException(422, "Description must be 10-2000 characters")
    if not (-90 <= latitude <= 90 and -180 <= longitude <= 180): raise HTTPException(422, "Invalid coordinates")
    if location_source not in ("map_pin", "building_center"): raise HTTPException(422, "Invalid location source")
    if building_id:
        try: uuid.UUID(building_id)
        except ValueError: raise HTTPException(422, "Invalid building id")
    files = [f for f in images if f.filename]
    if len(files) > MAX_FILES: raise HTTPException(422, f"At most {MAX_FILES} images")
    saved = []
    for f in files:
        data = await f.read(MAX_BYTES + 1); ext, mime = image_type(data)
        if not ext: raise HTTPException(422, "Only JPG, PNG or WebP images are accepted")
        if len(data) > MAX_BYTES: raise HTTPException(422, "Each image must be under 5 MB")
        saved.append((f"{uuid.uuid4().hex}.{ext}", mime, data))
    return await run_in_threadpool(insert_complaint, u, category, description, latitude, longitude, building_id or None, location_source, saved, priority, cached_or_rules(description))

@app.get("/api/complaints/mine")
def mine(u=Depends(TENANT)):
    with pool.connection() as c:
        return [shape(r) for r in c.execute(SEL + " WHERE c.reporter_id=%s ORDER BY c.created_at DESC LIMIT 200", (u["id"],)).fetchall()]

@app.get("/api/complaints")
def list_complaints(status: str | None = None, building_id: uuid.UUID | None = None,
                    bbox: str | None = Query(None, description="minLng,minLat,maxLng,maxLat"),
                    near_lat: float | None = None, near_lng: float | None = None, radius_m: float = Query(200, gt=0, le=5000),
                    limit: int = Query(300, le=500), u=Depends(STAFF)):
    w, a = ["c.university_id=%s"], [u["university_id"]]
    if u["role"] == "staff": w.append("c.assigned_to=%s"); a.append(u["id"])   # technicians see only their own work
    if status:
        if status not in STATUSES: raise HTTPException(422, "Unknown status")
        w.append("c.status=%s"); a.append(status)
    if building_id: w.append("c.building_id=%s"); a.append(building_id)
    if bbox:
        try: x1, y1, x2, y2 = map(float, bbox.split(","))
        except ValueError: raise HTTPException(422, "bbox must be minLng,minLat,maxLng,maxLat")
        w.append("l.geom && ST_MakeEnvelope(%s,%s,%s,%s,4326)::geography"); a += [x1, y1, x2, y2]
    if near_lat is not None and near_lng is not None:
        w.append("ST_DWithin(l.geom, ST_SetSRID(ST_MakePoint(%s,%s),4326)::geography, %s)"); a += [near_lng, near_lat, radius_m]
    with pool.connection() as c:
        return [shape(r) for r in c.execute(SEL + " WHERE " + " AND ".join(w) + " ORDER BY c.created_at DESC LIMIT %s", a + [limit]).fetchall()]

def visible(c, u, public_id):
    r = c.execute("SELECT id, reporter_id::text, assigned_to::text, status::text FROM complaints WHERE public_id=%s AND university_id=%s", (public_id, u["university_id"])).fetchone()
    ok = r and (u["role"] == "admin" or r["reporter_id"] == u["id"] or (u["role"] == "staff" and r["assigned_to"] == u["id"]))
    if not ok: raise HTTPException(404, "Complaint not found")   # 404, not 403: do not reveal that it exists
    return r

@app.get("/api/complaints/{public_id}")
def one(public_id: str, u=Depends(TENANT)):
    with pool.connection() as c:
        r = visible(c, u, public_id)
        d = shape(c.execute(SEL + " WHERE c.id=%s", (r["id"],)).fetchone())
        d["history"] = c.execute("SELECT h.from_status::text, h.to_status::text, h.note, h.changed_at, p.full_name AS changed_by FROM complaint_status_history h LEFT JOIN users p ON p.id=h.changed_by WHERE complaint_id=%s ORDER BY h.changed_at, h.id", (r["id"],)).fetchall()
        return d

class Patch(BaseModel):
    status: str | None = None
    assigned_department_id: uuid.UUID | None = None
    assigned_to: uuid.UUID | None = None
    priority: str | None = None
    note: str | None = Field(None, max_length=500)

@app.patch("/api/complaints/{public_id}")
def update(public_id: str, p: Patch, u=Depends(STAFF)):
    if p.status is not None and p.status not in STATUSES: raise HTTPException(422, "Unknown status")
    if p.priority is not None and p.priority not in PRIORITIES: raise HTTPException(422, "Unknown priority")
    with pool.connection() as c:
        r = visible(c, u, public_id)
        if p.status and p.status != r["status"] and p.status not in NEXT[r["status"]]:
            raise HTTPException(422, f"A {r['status']} complaint cannot be changed to {p.status}")
        if u["role"] == "staff":   # technicians: progress their own assignments only
            if p.assigned_department_id or p.assigned_to or p.priority is not None or p.status not in (None, "in_progress", "resolved"):
                raise HTTPException(403, "Staff can only mark their assigned complaints in progress or resolved")
        if p.assigned_department_id and not c.execute("SELECT 1 FROM departments WHERE id=%s AND university_id=%s", (p.assigned_department_id, u["university_id"])).fetchone():
            raise HTTPException(422, "Unknown department")
        if p.assigned_to and not c.execute("SELECT 1 FROM users WHERE id=%s AND university_id=%s AND role IN ('staff','admin') AND is_active", (p.assigned_to, u["university_id"])).fetchone():
            raise HTTPException(422, "Unknown staff member")
        c.execute("UPDATE complaints SET status=COALESCE(%s::complaint_status,status), assigned_department_id=COALESCE(%s,assigned_department_id),"
                  " assigned_to=COALESCE(%s,assigned_to), priority=COALESCE(%s::complaint_priority,priority), updated_at=now() WHERE id=%s", (p.status, p.assigned_department_id, p.assigned_to, p.priority, r["id"]))
        if (p.status and p.status != r["status"]) or p.note:
            c.execute("INSERT INTO complaint_status_history(complaint_id,from_status,to_status,changed_by,note) VALUES(%s,%s,%s,%s,%s)",
                      (r["id"], r["status"], p.status or r["status"], u["id"], p.note))
        return shape(c.execute(SEL + " WHERE c.id=%s", (r["id"],)).fetchone())

@app.get("/api/directory")
def directory(u=Depends(ADMIN)):
    with pool.connection() as c:
        return {"departments": c.execute("SELECT id::text, name FROM departments WHERE university_id=%s ORDER BY name", (u["university_id"],)).fetchall(),
                "staff": c.execute("SELECT id::text, full_name FROM users WHERE university_id=%s AND role IN ('staff','admin') AND is_active ORDER BY full_name", (u["university_id"],)).fetchall()}

@app.get("/api/buildings/stats")
def building_stats(u=Depends(ADMIN)):
    with pool.connection() as c:
        return c.execute("SELECT b.id::text, b.name, count(c.id) FILTER (WHERE c.status IN ('pending','in_progress')) AS open, count(c.id) AS total"
                         " FROM buildings b LEFT JOIN complaints c ON c.building_id=b.id WHERE b.university_id=%s GROUP BY b.id ORDER BY open DESC", (u["university_id"],)).fetchall()

@app.get("/api/files/{name}")
def get_file(name: str, t: str):
    try: ok = jwt.decode(t, SECRET, algorithms=["HS256"]).get("f") == name
    except jwt.PyJWTError: ok = False
    if not ok or not re.fullmatch(r"[0-9a-f]{32}\.(jpg|png|webp)", name) or not (UPLOADS / name).exists():
        raise HTTPException(404, "Not found")
    return FileResponse(UPLOADS / name, headers={"Cache-Control": "private, max-age=600"})

app.mount("/", StaticFiles(directory=ROOT.parent / "web", html=True), name="web")
