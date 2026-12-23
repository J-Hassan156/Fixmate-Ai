# FixMate AI: System Design

Version 1.0 (draft). Companion to [SRS.md](SRS.md). Diagrams are written in Mermaid, which GitHub draws automatically.

## 1. Architecture

```mermaid
flowchart LR
  S([Student browser]) --> W
  T([Technician browser]) --> W
  A([Admin browser]) --> W
  W[Web app with Leaflet map] -->|HTTPS and JSON| API[FastAPI server]
  API --> DB[(PostgreSQL with PostGIS)]
  API --> FS[Photo storage]
  API -.->|optional| AI[AI service]
  OSM[OpenStreetMap data] -->|GeoJSON import, command line| DB
  UNI[University plans, verified] -->|GeoJSON import, command line| DB
```

The browser only draws the map and talks to the API. All rules (roles, university separation, validation) live on the server, so they cannot be bypassed from the browser.

## 2. Technology choices
| Part | Choice | Why |
|---|---|---|
| Map in browser | Leaflet | Small, free, enough for a 2D campus map. A 3D view can be added later with another library |
| Server | Python and FastAPI | Short code, automatic input validation, easy tests |
| Database | PostgreSQL with PostGIS | Spatial queries (point in building, distance, bounding box) are built in |
| Login | Signed tokens (JWT), scrypt password hashes | No session storage on the server, slow hashing resists guessing |
| Photos | Local disk, served through signed links | Simple first version. S3-compatible storage later |
| AI suggestion | Keyword rules, optional Claude API | Always works offline. AI is an upgrade, never a requirement |

## 3. Components
| File | Role |
|---|---|
| `server/app.py` | API routes, role checks, complaint logic, spatial queries |
| `server/schema.sql` | Database tables, enums, indexes |
| `server/manage.py` | Command-line tool: set up database, add universities and users, import GeoJSON |
| `server/classify.py` | Category and priority suggestion (rules, optional AI) |
| `server/security.py` | Password hashing |
| `web/index.html` | The map app: layers, search, report form, tracking, admin map |
| `tests/` | Browser and API tests, classifier tests |
| `ui-prototype/` | Static design prototype with demo data only. Not connected to the server |

## 4. Data design

### 4.1 Entity relationships
```mermaid
erDiagram
  UNIVERSITIES ||--o{ USERS : has
  UNIVERSITIES ||--o{ CAMPUS_BOUNDARIES : has
  UNIVERSITIES ||--o{ BUILDINGS : has
  UNIVERSITIES ||--o{ FACILITIES : has
  UNIVERSITIES ||--o{ DEPARTMENTS : has
  UNIVERSITIES ||--o{ COMPLAINTS : owns
  BUILDINGS ||--o{ FACILITIES : contains
  BUILDINGS ||--o{ DEPARTMENTS : houses
  BUILDINGS ||--o{ COMPLAINTS : location_of
  USERS ||--o{ COMPLAINTS : reports
  USERS ||--o{ COMPLAINTS : is_assigned
  DEPARTMENTS ||--o{ COMPLAINTS : handles
  COMPLAINTS ||--|| COMPLAINT_LOCATIONS : has
  COMPLAINTS ||--o{ COMPLAINT_STATUS_HISTORY : logs
  COMPLAINTS ||--o{ ATTACHMENTS : has
```

### 4.2 Tables
| Table | Key columns |
|---|---|
| universities | id, slug, name, email_domain |
| users | id, university_id (empty only for super admin), email, password_hash, full_name, role, is_active |
| campus_boundaries | id, university_id, name, geometry (multipolygon), status, source, osm_ref |
| buildings | id, university_id, name, levels, geometry, status, source, osm_ref |
| facilities | id, university_id, building_id, name, category, geometry, status, source, osm_ref |
| departments | id, university_id, name, building_id, status |
| complaints | id, public_id, university_id, reporter_id, building_id, category, description, status, priority, assigned_department_id, assigned_to, ai_category, ai_priority, ai_source, created_at, updated_at |
| complaint_locations | complaint_id, point (geography), source (map_pin or building_center) |
| complaint_status_history | complaint_id, from_status, to_status, changed_by, note, changed_at |
| attachments | complaint_id, filename, mime, size |

### 4.3 Spatial design
- Map features use WGS 84 (EPSG:4326). GeoJSON order is longitude, latitude.
- Every geometry column has a GiST index.
- Complaint points are stored as `geography`, so distances are in metres.
- Point in building uses `ST_Covers`. Radius search uses `ST_DWithin`. Bounding box uses `&&` with `ST_MakeEnvelope`.
- Imported features keep `status`, `source` and `osm_ref`. Re-import updates by `osm_ref` and never lowers a verified feature to unverified.

## 5. API design
| Method and path | Role | Purpose |
|---|---|---|
| GET /api/config | public | Categories, statuses, university list |
| POST /api/auth/register | public | Student sign-up |
| POST /api/auth/login | public | Sign in |
| GET /api/me | any | Current user |
| GET /api/layers/{layer} | any tenant user | GeoJSON for boundary, buildings, facilities |
| POST /api/classify | any tenant user | Category and priority suggestion |
| POST /api/complaints | any tenant user | Submit a complaint |
| GET /api/complaints/mine | any tenant user | Own complaints |
| GET /api/complaints | staff, admin | List with filters: status, building, bbox, point and radius |
| GET /api/complaints/{id} | owner, assigned staff, admin | Detail with history |
| PATCH /api/complaints/{id} | staff, admin | Update status, priority, assignment, note |
| GET /api/directory | admin | Departments and staff |
| GET /api/buildings/stats | admin | Open and total complaints per building |
| GET /api/files/{name} | signed link | Photo |

Errors: 401 not signed in, 403 role not allowed, 404 not found or not yours, 422 invalid input, 429 too many requests, 503 database unavailable.

## 6. Key flows

### 6.1 Submit a complaint
```mermaid
sequenceDiagram
  actor U as Student
  participant W as Web app
  participant A as API
  participant D as Database
  U->>W: Pin the location, write description, add photos
  W->>A: POST /api/classify with the text
  A-->>W: Suggested category and priority
  U->>W: Press submit
  W->>A: POST /api/complaints, multipart
  A->>A: Check fields, image type and size
  A->>D: Is the point inside the campus boundary
  A->>D: Which building contains the point
  A->>D: One transaction saves complaint, location, history, photos
  D-->>A: Complaint ID
  A-->>W: 201 with ID such as FM-2026-0001
```

### 6.2 Change status or assignment
```mermaid
sequenceDiagram
  actor M as Admin or staff
  participant W as Web app
  participant A as API
  participant D as Database
  M->>W: Click a marker and change status
  W->>A: PATCH /api/complaints/ID
  A->>D: Same university and allowed for this role
  A->>D: Update row and write status history
  A-->>W: Updated complaint
  W->>W: Redraw marker colour and symbol
```

### 6.3 AI suggestion with fallback
```mermaid
flowchart TD
  A[Description typed] --> B{AI key configured}
  B -- no --> R[Keyword rules]
  B -- yes --> C[Ask Claude]
  C --> D{Valid JSON with known category and priority}
  D -- yes --> OK[Use AI answer]
  D -- no or error or timeout --> R
  R --> OK2[Use rules answer]
  OK --> S[Show suggestion, user can change it]
  OK2 --> S
```

## 7. Security design

### 7.1 Who can do what
| Action | Student | Staff | Admin |
|---|---|---|---|
| View map layers | yes | yes | yes |
| Submit complaint | yes | yes | yes |
| Read own complaints | yes | yes | yes |
| List all complaints of the university | no | assigned only | yes |
| Change status | no | in progress or resolved, own jobs | any |
| Change priority, department, assignee | no | no | yes |
| Building statistics, directory | no | no | yes |

### 7.2 Measures
- Role check as a reusable dependency on each route. The user is re-read from the database on every request, so role changes and deactivation apply at once.
- The university filter is inside every query, not only in the interface.
- Another university's complaint returns 404, so its existence is not revealed.
- Photos open through links that expire after 15 minutes.
- All user text is escaped in the browser.
- The AI endpoint is limited to 20 calls per minute per user.
- Secrets come from environment variables, never from the repository.

## 8. GIS design
- Layers: boundary, buildings, facilities (database); roads, pathways, entrances (static files for now).
- Data sources: OpenStreetMap export or university plans, brought in with `manage.py import-geojson`.
- Unverified features are drawn with a dashed outline. Verified ones are solid.
- Missing data is never filled in. An empty campus shows a placeholder.
- Tiles: public OSM tiles for development only. Production uses a tile provider or own tiles.
- Attribution "(c) OpenStreetMap contributors" always visible.

## 9. Deployment

Development (built): Docker Compose runs PostgreSQL with PostGIS. The API runs with Uvicorn and also serves `web/`.

Production (proposed, not built):
```mermaid
flowchart LR
  U([Users]) --> P[Reverse proxy with HTTPS]
  P --> API[API server]
  API --> DB[(Managed PostgreSQL with PostGIS)]
  API --> OBJ[Object storage for photos]
  P --> STATIC[Static web files]
  API -.-> AI[Optional AI service]
```

## 10. Testing
- `tests/e2e.mjs`: browser and API tests against a real PostgreSQL with PostGIS database. 105 checks passed in the development sandbox. It covers map, search, reporting, tracking, admin markers, roles, university separation, spatial filters, errors and mobile layout.
- `tests/test_classify.py`: 29 classifier checks. The AI path uses mocked responses only and has not been run against the real API.
- Not tested: real OSM tile rendering, real CUSIT data, Firefox and Safari, physical phones, screen readers, load, production deployment.

## 11. Limitations and next design steps
- No email verification, password reset or login rate limiting yet.
- University separation is enforced in application code. Row-level security is a planned second layer.
- Photos are stored on local disk.
- Status changes are not restricted to a workflow.
- Roads, pathways and entrances are not in the database.
- Next: notifications, analytics, facilities, per-university branding, 3D view and walking navigation (see SRS section 3.9).
