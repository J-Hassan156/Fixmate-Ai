# FixMate AI: Software Requirements Specification (SRS)

Version 1.0 (draft). Author: [your name, registration number].
Initial deployment: City University of Science & IT (CUSIT), Peshawar, Pakistan.
Companion document: [SYSTEM_DESIGN.md](SYSTEM_DESIGN.md).

## 1. Introduction

### 1.1 Purpose
This document states what FixMate AI must do. Every requirement has an ID so that work, tests and questions can point to it.

### 1.2 Scope
FixMate AI is a web application for reporting and managing campus issues (broken AC, leaking pipes, faulty projectors) on a 2D interactive campus map. Students report, technicians fix, administrators supervise. It is multi-tenant: the first university is CUSIT, and more universities must be addable without code changes.

### 1.3 Definitions
| Term | Meaning |
|---|---|
| Complaint | One reported issue with category, description, location and status |
| University (tenant) | One customer organisation. Its data is isolated from all others |
| GIS layer | A set of map features of one kind: boundary, buildings, facilities, roads, pathways, entrances |
| Verified data | Map data confirmed by the university |
| Unverified data | Imported or traced map data not yet confirmed |
| OSM | OpenStreetMap, the open map database (ODbL licence) |

### 1.4 References
- OpenStreetMap copyright and ODbL: https://www.openstreetmap.org/copyright
- FixMyStreet, an open-source issue reporting platform used for comparison: https://github.com/mysociety/fixmystreet

## 2. Overall description

### 2.1 Users and roles
| Role | Belongs to | Can do |
|---|---|---|
| Student | One university | View map layers, submit complaints, read own complaints and their progress |
| Staff (technician) | One university | See only complaints assigned to them, mark them in progress or resolved |
| Admin | One university | See all complaints of the university, assign department and staff, change status and priority, view building statistics |
| Super admin | Platform | Create universities and users with the command-line tool. No access to tenant data through the API |

### 2.2 Use cases
```mermaid
flowchart LR
  ST([Student]) --> R1[Report an issue on the map]
  ST --> R2[Track my complaints]
  ST --> R3[Browse campus map and search buildings]
  TE([Technician]) --> M1[See assigned jobs]
  TE --> M2[Mark job in progress or resolved]
  AD([Admin]) --> A1[See all complaints as map markers]
  AD --> A2[Assign department and staff]
  AD --> A3[Change status and priority]
  AD --> A4[View building statistics]
  SA([Platform operator]) --> P1[Create universities and users]
  SA --> P2[Import campus GeoJSON data]
```

### 2.3 Operating environment
Modern desktop and mobile browsers. Phones are the main device for students and technicians. Server: Python 3.10+, PostgreSQL 14+ with PostGIS 3.

### 2.4 Design and data constraints
| ID | Constraint |
|---|---|
| C-1 | The system never invents data: no made-up coordinates, buildings, room names, floors or departments. Missing data shows a clear placeholder. |
| C-2 | Verified and unverified map data are stored and shown separately. Imports default to unverified. |
| C-3 | OSM-derived data keeps the credit "(c) OpenStreetMap contributors" and respects ODbL. |
| C-4 | Map tiles are not scraped. Development may use the public OSM tile server lightly. Production uses a tile provider or own tiles. |
| C-5 | No tracing from Google imagery. Google 3D Tiles may not be cached, extracted or analysed. Digitise from OSM-compatible imagery or university plans. |
| C-6 | Data of one university is never visible to another. |
| C-7 | Complaint text leaves the server for AI suggestions only when an API key is configured. The default is local keyword rules. |
| C-8 | A university's logo and name are used only with that university's permission. |

### 2.5 Assumptions and dependencies
- Real CUSIT boundary and building data depends on OSM coverage or a plan supplied by the university. It is not available yet.
- Floors, rooms and departments need data from the university.
- Real accounts need the university's email domain.

## 3. Functional requirements
Priority: M = must (MVP), S = should, C = could (later).
Status: **Built** = implemented in the prototype and covered by automated tests in the development sandbox. **Partly** = some of it exists. **Planned** = not built yet.

### 3.1 Authentication and access control
| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-AUTH-1 | Students sign up with name, email and password. Sign-up always creates the student role | M | Built |
| FR-AUTH-2 | Users sign in with email and password and receive a time-limited token | M | Built |
| FR-AUTH-3 | Passwords are stored only as salted slow hashes | M | Built |
| FR-AUTH-4 | Every request re-checks that the user exists, is active and has the required role | M | Built |
| FR-AUTH-5 | Staff, admin and super admin accounts are created only through the administrator tool | M | Built |
| FR-AUTH-6 | A university may require sign-up emails from its own domain | M | Built |
| FR-AUTH-7 | Sign-in attempts are limited to 10 per email per minute | S | Built (tested without a database) |
| FR-AUTH-8 | Email verification and password reset | S | Planned |

### 3.2 Multi-university tenancy
| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-TEN-1 | Every tenant record carries a university ID, and every query is filtered by the signed-in user's university | M | Built |
| FR-TEN-2 | Asking for another university's complaint returns "not found", not "forbidden" | M | Built |
| FR-TEN-3 | The interface shows the name of the user's own university | M | Built |
| FR-TEN-4 | Database row-level security as a second layer of isolation | C | Planned |
| FR-BRAND-1 | Each university has its own logo, name and main colour in the interface | S | Planned (design concept exists) |

### 3.3 Campus GIS map
| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-GIS-1 | Interactive 2D map with zoom, pan and the OSM credit | M | Built |
| FR-GIS-2 | Layers: boundary, buildings, facilities (database); roads, pathways, entrances (static files for now). Each layer can be toggled | M | Partly (roads, pathways, entrances not in the database) |
| FR-GIS-3 | Clicking a building or facility shows name, type, status, source and levels if known. Missing fields are not shown | M | Built |
| FR-GIS-4 | Search by name for buildings and facilities, with a "no matches" state | M | Built |
| FR-GIS-5 | Facility category filters appear from the loaded data | M | Built |
| FR-GIS-6 | With no campus data, a placeholder says verified mapping is required | M | Built |
| FR-GIS-7 | A legend explains layer colours, the unverified outline and status symbols | M | Built |
| FR-GIS-8 | Usable on phones: slide-down sidebar, bottom sheets, touch targets of at least 44 px | M | Built |
| FR-GIS-9 | Preview a GeoJSON file in the browser without saving it | S | Built |
| FR-GIS-10 | Command-line GeoJSON import per layer, unverified by default, updating by OSM reference and never downgrading verified features | M | Built |

### 3.4 Complaint reporting
| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-REP-1 | A signed-in user submits category, priority, description (10 to 2000 characters), location and up to 4 photos (JPG, PNG or WebP, 5 MB each) | M | Built |
| FR-REP-2 | Location is chosen by clicking the map (draggable marker) or by selecting a building | M | Built |
| FR-REP-3 | If the point lies inside a mapped building, the server links the complaint to it automatically | M | Built |
| FR-REP-4 | If a campus boundary exists, a point outside it is rejected with a readable message | M | Built |
| FR-REP-5 | Image type is checked by content, and size is limited before the whole file is read | M | Built |
| FR-REP-6 | The complaint gets a readable ID such as FM-2026-0001 | M | Built |
| FR-REP-7 | A failed submission leaves no half-saved record and no orphan files | M | Built |
| FR-REP-8 | Complaint, location, attachments and first history entry are saved in one transaction | M | Built |

### 3.5 AI suggestion
| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-AI-1 | While the user types, the form suggests category and priority in English, Urdu and Roman Urdu | M | Built |
| FR-AI-2 | Suggestions never overwrite a field the user has changed | M | Built |
| FR-AI-3 | The suggestion shows its source (keyword rules or AI) | M | Built |
| FR-AI-4 | The user's final choice and the system suggestion are stored separately | M | Built |
| FR-AI-5 | Keyword rules always work. If an AI key is set, its answer is used only when it is valid and known; any failure falls back to the rules | M | Built (AI path tested with mocked responses only) |
| FR-AI-6 | Complaint text is treated as untrusted data in AI prompts | M | Built |
| FR-AI-7 | The suggestion endpoint is rate-limited per user | M | Built |
| FR-AI-8 | Duplicate detection and photo-based classification | C | Planned |

### 3.6 Student tracking
| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-TRK-1 | "My complaints" lists only the user's own complaints with ID, category, status and date | M | Built |
| FR-TRK-2 | The detail view shows a progress timeline, photos and the department handling it | M | Built |
| FR-TRK-3 | Students never see staff or admin names | M | Built |
| FR-TRK-4 | Notes entered with a status change are visible to the student, and the admin form says so | M | Built |

### 3.7 Complaint management and admin map
| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-ADM-1 | Staff and admin see complaints as map markers. Pending amber, in progress blue, resolved green, rejected red, each with a symbol | M | Built |
| FR-ADM-2 | Clicking a marker shows details, photos and edit controls | M | Built |
| FR-ADM-3 | Admin changes status, priority, department and assigned staff. Staff may only set in progress or resolved on their own assignments | M | Built |
| FR-ADM-4 | Admin can filter markers by status | M | Built |
| FR-ADM-5 | Every status change is recorded with who, when and an optional note | M | Built |
| FR-ADM-6 | Empty or invalid values in update requests return a validation error (422), never a server error | M | Built |
| FR-ADM-7 | Status changes follow a workflow: resolved can only be reopened to in progress, rejected only back to pending | S | Built (not tested with a database) |

### 3.8 Spatial queries
| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-SPA-1 | Filter complaints by building | M | Built |
| FR-SPA-2 | Filter complaints by bounding box | M | Built |
| FR-SPA-3 | Find complaints within a radius in metres of a point | M | Built |
| FR-SPA-4 | Per-building counts of open and total complaints for admins | M | Built |

### 3.9 Later modules
| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-NOT-1 | In-app and email notifications on status changes | C | Planned |
| FR-ANA-1 | Analytics: hotspots, resolution time, category trends, technician workload, exports | C | Planned |
| FR-FAC-1 | Facility and asset records with maintenance history | C | Planned |
| FR-3D-1 | 3D campus view (approximate model, modelled from screenshots and photos, not survey data) | C | Built as demo |
| FR-DASH-1 | A dashboard page summarises complaints by status, type and building for the signed-in user | S | Built (not re-tested with a database) |
| FR-VOI-1 | Voice assistant using Gemini when a key is set, otherwise keyword rules. Speech text is sent to Google when set | C | Built (not re-tested with a database) |
| FR-NAV-1 | Walking navigation to a complaint or building with an estimated time. Needs verified pathways and entrances | C | Planned |

### 3.10 Interface additions

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-UI-1 | Welcome screen with a short intro video and separate student and staff entry | S | Built |
| FR-UI-2 | 3D campus demo with walking, interiors, cafeteria and store views | C | Built as demo (sample data) |
| FR-UI-3 | Navigation links between the map, 3D campus and dashboard | S | Built |

## 4. Non-functional requirements
| ID | Requirement |
|---|---|
| NFR-SEC-1 | HTTPS in production. Secrets only from environment variables |
| NFR-SEC-2 | All user text is escaped before it is shown |
| NFR-SEC-3 | Photos are served only through short-lived signed links |
| NFR-SEC-4 | The API never returns another university's data, and automated tests cover it |
| NFR-PERF-1 | Layers and complaint lists respond within 2 seconds for up to 500 buildings and 10,000 complaints (target, not yet measured) |
| NFR-REL-1 | If the database is down the API answers 503 within seconds and recovers by itself |
| NFR-USE-1 | Works at 390 px width without horizontal scrolling |
| NFR-ACC-1 | Visible focus, labelled controls, status never shown by colour alone, reduced-motion respected |
| NFR-PRIV-1 | Personal data is limited to name and email. Complaint text leaves the server only when AI is enabled |
| NFR-MNT-1 | Schema changes are idempotent scripts. A command-line tool covers setup and import |

## 5. Data requirements
Entities, relationships and tables are in [SYSTEM_DESIGN.md](SYSTEM_DESIGN.md#4-data-design).

Allowed values:
- Roles: student, staff, admin, super_admin.
- Status: pending, in_progress, resolved, rejected.
- Priority: low, medium, high, critical.
- Map data status: verified, unverified, needs_review.
- Categories: Electrical, Plumbing, HVAC, IT & Network, Furniture, Cleanliness, Security, Other.
- Coordinate order: GeoJSON uses longitude, latitude. User-facing text uses latitude, longitude.

## 6. Scope

### 6.1 MVP
Authentication and roles, university data separation, map layers from imported GeoJSON, complaint submission with photos, student tracking, admin map with status colours, status and assignment changes, AI suggestion (rules first), spatial filters, building statistics.

### 6.2 Later versions
Notifications, analytics and exports, facility management, floors and rooms, 3D view, walking navigation, email verification, row-level security, cloud file storage, own tile hosting, Urdu right-to-left interface, per-university branding.

### 6.3 Out of scope for now
Indoor navigation, payments, native mobile apps, any map data that is neither verified nor clearly labelled unverified.

## 7. Acceptance criteria
- A student cannot open any administrative endpoint (403).
- A user of university A cannot read, list or open anything of university B.
- A complaint inside a mapped building is linked to it automatically. One outside the boundary is rejected.
- Status, priority and assignment changes are saved and appear in the history.
- Admin markers match the database: one marker per complaint, correct colour and symbol.
- The map works at 390 px width with no horizontal scroll.
- With no campus data, the placeholder appears and nothing is drawn.
- Rejected uploads leave no record and no file.
- Automated tests exist for all of the above: `tests/e2e.mjs` (browser and API) and `tests/test_classify.py` (classifier).

## 8. Working rules for anyone (or any AI assistant) building this project
1. Read this document first. Do not add unlisted features or drop requirements without asking.
2. Propose a plan and wait for approval before large structural changes.
3. Never invent map data, coordinates, room names, floors or departments.
4. Work in small milestones. After each, run the tests and report what passed and failed.
5. Do not claim a feature works unless it was tested. Say clearly what was not tested.
6. Record important decisions in [DECISIONS.md](DECISIONS.md).
7. Explain each change in simple words, because the author must be able to present and defend the project.
