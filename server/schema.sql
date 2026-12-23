-- FixMate AI schema: PostgreSQL 14+ with PostGIS 3. Idempotent where practical.
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;  -- gen_random_uuid()

DO $$ BEGIN CREATE TYPE user_role AS ENUM ('student','staff','admin','super_admin'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE complaint_status AS ENUM ('pending','in_progress','resolved','rejected'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
-- Keeps unverified map data separate from verified data (project rule).
DO $$ BEGIN CREATE TYPE data_status AS ENUM ('verified','unverified','needs_review'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS universities(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  email_domain text,                       -- optional: restrict student sign-up, e.g. 'example.edu.pk'
  created_at timestamptz NOT NULL DEFAULT now());

CREATE TABLE IF NOT EXISTS users(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id uuid REFERENCES universities(id),          -- NULL only for super_admin
  email text NOT NULL,
  password_hash text NOT NULL,
  full_name text NOT NULL,
  role user_role NOT NULL DEFAULT 'student',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT users_tenant CHECK ((role = 'super_admin') = (university_id IS NULL)));
CREATE UNIQUE INDEX IF NOT EXISTS ux_users_email ON users(lower(email));

CREATE TABLE IF NOT EXISTS campus_boundaries(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id uuid NOT NULL REFERENCES universities(id),
  name text, geom geometry(MultiPolygon,4326) NOT NULL,
  status data_status NOT NULL DEFAULT 'unverified', source text, osm_ref text,
  created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS gx_boundaries ON campus_boundaries USING gist(geom);

CREATE TABLE IF NOT EXISTS buildings(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id uuid NOT NULL REFERENCES universities(id),
  code text, name text, levels int,
  geom geometry(Geometry,4326) NOT NULL,
  status data_status NOT NULL DEFAULT 'unverified', source text, osm_ref text,
  created_at timestamptz NOT NULL DEFAULT now());
CREATE UNIQUE INDEX IF NOT EXISTS ux_buildings_osm ON buildings(university_id, osm_ref) WHERE osm_ref IS NOT NULL;
CREATE INDEX IF NOT EXISTS gx_buildings ON buildings USING gist(geom);

CREATE TABLE IF NOT EXISTS facilities(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id uuid NOT NULL REFERENCES universities(id),
  building_id uuid REFERENCES buildings(id),
  name text, category text,
  geom geometry(Geometry,4326) NOT NULL,
  status data_status NOT NULL DEFAULT 'unverified', source text, osm_ref text,
  created_at timestamptz NOT NULL DEFAULT now());
CREATE UNIQUE INDEX IF NOT EXISTS ux_facilities_osm ON facilities(university_id, osm_ref) WHERE osm_ref IS NOT NULL;
CREATE INDEX IF NOT EXISTS gx_facilities ON facilities USING gist(geom);

CREATE TABLE IF NOT EXISTS departments(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id uuid NOT NULL REFERENCES universities(id),
  name text NOT NULL, building_id uuid REFERENCES buildings(id),
  status data_status NOT NULL DEFAULT 'unverified',
  UNIQUE(university_id, name));

CREATE SEQUENCE IF NOT EXISTS complaint_seq;
CREATE TABLE IF NOT EXISTS complaints(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  public_id text NOT NULL UNIQUE DEFAULT ('FM-' || extract(year FROM now())::int || '-' || lpad(nextval('complaint_seq')::text, 4, '0')),
  university_id uuid NOT NULL REFERENCES universities(id),
  reporter_id uuid NOT NULL REFERENCES users(id),
  building_id uuid REFERENCES buildings(id),
  category text NOT NULL,
  description text NOT NULL CHECK (char_length(description) BETWEEN 10 AND 2000),
  status complaint_status NOT NULL DEFAULT 'pending',
  assigned_department_id uuid REFERENCES departments(id),
  assigned_to uuid REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS ix_c_uni_status ON complaints(university_id, status);
CREATE INDEX IF NOT EXISTS ix_c_building ON complaints(building_id);
CREATE INDEX IF NOT EXISTS ix_c_reporter ON complaints(reporter_id);

CREATE TABLE IF NOT EXISTS complaint_locations(
  complaint_id uuid PRIMARY KEY REFERENCES complaints(id) ON DELETE CASCADE,
  geom geography(Point,4326) NOT NULL,
  source text NOT NULL DEFAULT 'map_pin');
CREATE INDEX IF NOT EXISTS gx_complaint_loc ON complaint_locations USING gist(geom);

CREATE TABLE IF NOT EXISTS complaint_status_history(
  id bigserial PRIMARY KEY,
  complaint_id uuid NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  from_status complaint_status, to_status complaint_status NOT NULL,
  changed_by uuid REFERENCES users(id), note text,
  changed_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS ix_hist ON complaint_status_history(complaint_id, changed_at);

CREATE TABLE IF NOT EXISTS attachments(
  id bigserial PRIMARY KEY,
  complaint_id uuid NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  filename text NOT NULL, mime text NOT NULL, size int NOT NULL);

-- Priority + what the system suggested (kept separately so we can later measure how often people override it).
DO $$ BEGIN CREATE TYPE complaint_priority AS ENUM ('low','medium','high','critical'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
ALTER TABLE complaints ADD COLUMN IF NOT EXISTS priority complaint_priority NOT NULL DEFAULT 'medium';
ALTER TABLE complaints ADD COLUMN IF NOT EXISTS ai_category text;
ALTER TABLE complaints ADD COLUMN IF NOT EXISTS ai_priority complaint_priority;
ALTER TABLE complaints ADD COLUMN IF NOT EXISTS ai_source text;   -- 'ai' or 'rules'
