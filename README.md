# FixMate AI

Campus issue reporting on a 2D GIS map. Initial deployment: City University of Science & IT (CUSIT), Peshawar. Built for multiple universities from the start: every record carries a `university_id`, and every API query is scoped to the signed-in user's university.

**This repository contains no real CUSIT map data.** Boundaries, buildings and facilities must be imported (see "GIS data import"). Until then the map shows a "Verified campus mapping required" placeholder. Nothing is drawn that does not come from imported data.

## Documentation
The requirements, system design (with diagrams) and design decisions are in the [`docs/`](docs/README.md) folder.

## Project structure

```
fixmate/
├── server/
│   ├── app.py          FastAPI: auth, RBAC, GIS layers, complaints, spatial queries
│   ├── schema.sql      PostgreSQL + PostGIS schema
│   ├── manage.py       CLI: init-db, universities, users, departments, GeoJSON import
│   ├── classify.py     Category/priority suggestions (keyword rules + optional Claude)
│   ├── assistant.py    Voice assistant (Gemini or keyword rules)
│   └── security.py     scrypt password hashing
├── web/                Frontend (served by FastAPI)
│   ├── index.html      Map app: report and track complaints
│   ├── dashboard.html  Dashboard for students, staff, admins
│   ├── campus3d.html   3D campus demo
│   ├── css/            One stylesheet per page, plus dashboard layout
│   ├── js/             Page scripts, shared icons and voice assistant
│   │   └── campus3d/   3D demo split into 7 parts, loaded in number order
│   ├── assets/         Logos and intro video
│   └── data/           Static layers (roads, pathways, entrances; empty)
├── docs/               SRS, system design with diagrams, design decisions
├── tests/              Browser E2E harness + throwaway fixtures (see "Testing")
├── ui-prototype/       Static 10-screen design prototype. DEMO DATA ONLY, not connected to the backend
├── docker-compose.yml  Local PostGIS
├── requirements.txt
└── .env.example
```

## Installation

Requirements: Python 3.10+, PostgreSQL 14+ with PostGIS 3 (or Docker).

```
docker compose up -d                      # or use your own PostGIS database
pip install -r requirements.txt
cp .env.example .env                      # then edit; export the variables in your shell
```

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `FIXMATE_DSN` | yes | PostgreSQL connection string. Default `postgresql://localhost/fixmate` |
| `FIXMATE_JWT_SECRET` | yes in production | Signs login tokens. If unset, a random one is used and everyone is signed out on restart |
| `FIXMATE_UPLOADS` | no | Folder for complaint photos. Default `server/uploads` |
| `ANTHROPIC_API_KEY` | no | Enables Claude for category/priority suggestions. **Complaint text is sent to the Anthropic API when set.** Without it, built-in keyword rules are used |
| `GEMINI_API_KEY` | no | Voice assistant. **Speech text is sent to Google when set.** |
| `GEMINI_MODEL` | no | Voice assistant model |
| `FIXMATE_AI_MODEL` | no | Model used for suggestions. Default `claude-haiku-5-5` (unverified default; check it against your account) |

## Database setup

```
python -m server.manage init-db
python -m server.manage create-university cusit "City University of Science & IT, Peshawar" --email-domain <real-university-email-domain>
python -m server.manage create-user --university cusit --email you@example.com --name "Your Name" --role admin
python -m server.manage create-user --university cusit --email tech@example.com --name "Technician" --role staff
python -m server.manage add-department --university cusit "Department name"
uvicorn server.app:app --reload          # open http://localhost:8000
```

Students sign up themselves (always created as `student`). Staff and admins are created only through the CLI. Add further universities with `create-university`.

## GIS data import

1. Find CUSIT in OpenStreetMap and check what is mapped. In Overpass Turbo, export the campus features as GeoJSON.
2. Import per layer:
```
python -m server.manage import-geojson --university cusit --layer boundary  boundary.geojson
python -m server.manage import-geojson --university cusit --layer buildings buildings.geojson
python -m server.manage import-geojson --university cusit --layer facilities facilities.geojson
```
3. Imported features are **unverified** (dashed outline on the map). Use `--verified` only for data the university has confirmed. Re-importing OSM features updates them by `osm_ref` and never downgrades a verified feature.
4. If OSM lacks buildings, digitise them in QGIS from university-provided plans or OSM-compatible imagery (not Google imagery) and import the result the same way.
5. Before importing a campus boundary, remember that complaints outside the boundary are rejected by the server.
6. Keep the "© OpenStreetMap contributors" attribution. OSM-derived data is under ODbL. For production use your own tile server or a tile provider; the default `tile.openstreetmap.org` URL in `web/js/map.js` is for development only.

"Preview GeoJSON" in the sidebar draws a file in your browser only for inspection. It saves nothing.

## Roles

| Role | Access |
|---|---|
| student | Map layers, submit complaints, read own complaints |
| staff | Only complaints assigned to them; may set in progress / resolved |
| admin | All complaints of their university; assign, change status, building stats |
| super_admin | CLI only; no tenant data access through the API |

## Testing results

Run against a real PostgreSQL 16 + PostGIS 3.4 database, the real FastAPI server, and headless Chromium (desktop 1280×800 and an emulated 390×844 phone). 105 checks, 105 passed, no browser console errors in the final run.

Covered: map loading and zoom/attribution; boundary and building drawing; layer toggles; DB-served GeoJSON and in-browser GeoJSON preview (including an invalid file); building selection by click and by list; search and no-match state; report flow (marker placement, building auto-detection via PostGIS, photo upload, validation messages, out-of-boundary rejection); persistence of complaints, locations, attachments and status history in PostgreSQL; admin markers (one per DB complaint, four status colours plus symbols); admin status filters; status and assignment changes from the map; staff and student permission limits; cross-university isolation; building and radius queries; wrong-password, invalid-token and bad-input handling; upload size/type limits; database outage (503 in milliseconds, automatic recovery); mobile layout (no horizontal scroll, sidebar, bottom sheets, 44px touch targets); student "My complaints" tracking (own complaints only, progress timeline, other students get 404, staff names hidden from students).

**AI suggestions:** the report form suggests category and priority as the person types (English, Urdu, Roman Urdu), never overwrites a field the person has changed, and stores the person's choice and the system suggestion separately. `tests/test_classify.py` (29 checks, no database needed) covers the keyword rules and the Claude path using **mocked responses only**; invalid, non-JSON, failing and timed-out answers all fall back to the rules. The Claude path has **never been run against the real API**.

Bugs found and fixed during QA: stale placeholder text; boundary polygon capturing map clicks; details panel overlapping the report form; mobile sidebar leaking content and trapping the sign-in sheet; search results pushed off-screen; selected marker hidden behind the mobile sheet; unreadable monospace description box; unbounded upload read; 30-second hang on database outage; orphaned photo files after failed submissions; a duplicated HTML element id that sent an empty priority and caused a server error (the server now answers 422 for empty values).

**Not tested:** the Claude API path against the real API (no key was available), real OpenStreetMap tile rendering (tiles were replaced by a plain stub in the harness), any real CUSIT data (none exists in the project yet), Firefox/Safari, physical phones, screen readers, load or performance, production deployment/HTTPS, email, Urdu/RTL.

The harness in `tests/` uses fictional coordinates near 0°,0° and hard-coded `/tmp/qa` paths. Adjust the paths before reuse, and never import its fixtures into a real university.

## Remaining limitations

- No email verification or password reset; no login rate limiting. The `email_domain` check does not prove mailbox ownership.
- University isolation is enforced in application code (tested), not yet by PostgreSQL row-level security.
- Photos are stored on local disk; no virus scanning, no cloud storage. Request size is only limited per image.
- Status changes are not restricted to a workflow (an admin can move any status to any other).
- Roads, pathways and entrances are not in the database yet.
- Departments exist as a table and an assignment target only. Floors and rooms are not modelled.
- No notifications or analytics dashboard in this build.
- Keyword rules are simple and cover only the listed English/Roman Urdu/Urdu words; unusual phrasing falls back to "Other / medium". Students may pick any priority (admins can change it); priority changes are not written to the status history.
- When `ANTHROPIC_API_KEY` is set, complaint text leaves your server. Check your university's data policy first. Status notes entered by staff are visible to the reporting student. The AI-assisted flow in `ui-prototype/` is a mock-up with keyword logic.
- `ui-prototype/` is not integrated with the working app.
- The map is not usable without JavaScript, and has no keyboard-only alternative to marker placement yet (building dropdown is the fallback).

## Roadmap

1. Import and verify real CUSIT data (boundary, buildings, entrances) with the university.
2. Authentication hardening: email verification, password reset, rate limiting, audit log.
3. Notifications (in-app and email) for status changes.
4. AI: validate the Claude path with a real key, duplicate detection, photo-based classification, wider Urdu coverage.
5. Analytics and reports: hotspots, resolution times, exports.
6. Facility and asset management, floors and rooms.
7. Row-level security, cloud file storage, own tile hosting, CI with the E2E suite, production deployment.
8. Urdu/RTL interface, accessibility audit, offline-friendly PWA.
