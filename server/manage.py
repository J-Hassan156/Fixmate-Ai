"""Admin CLI.  From fixmate/:  python -m server.manage <command> ...
  init-db
  create-university SLUG "Name" [--email-domain example.edu.pk]
  create-user --university SLUG --email E --name N --role student|staff|admin [--password P]   (super_admin: --role super_admin, no --university)
  add-department --university SLUG "Department name"
  import-geojson --university SLUG --layer boundary|buildings|facilities FILE.geojson [--verified]
Imported features are 'unverified' unless --verified is passed (only use it for data confirmed by the university)."""
import argparse, getpass, json, os, sys
from pathlib import Path
import psycopg
from psycopg.rows import dict_row
from .security import hash_pw

DSN = os.getenv("FIXMATE_DSN", "postgresql://localhost/fixmate")
POLY = "ST_Multi(ST_CollectionExtract(ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON(%s),4326)),3))"
ANY = "ST_SetSRID(ST_MakeValid(ST_GeomFromGeoJSON(%s)),4326)"

def uni_id(c, slug):
    r = c.execute("SELECT id FROM universities WHERE slug=%s", (slug,)).fetchone()
    if not r: sys.exit(f"Unknown university '{slug}'. Create it first.")
    return r["id"]

def main():
    ap = argparse.ArgumentParser(); sp = ap.add_subparsers(dest="cmd", required=True)
    sp.add_parser("init-db")
    a = sp.add_parser("create-university"); a.add_argument("slug"); a.add_argument("name"); a.add_argument("--email-domain")
    a = sp.add_parser("create-user"); [a.add_argument(f"--{x}") for x in ("university", "email", "name", "password")]; a.add_argument("--role", required=True, choices=["student", "staff", "admin", "super_admin"])
    a = sp.add_parser("add-department"); a.add_argument("--university", required=True); a.add_argument("name")
    a = sp.add_parser("import-geojson"); a.add_argument("--university", required=True); a.add_argument("--layer", required=True, choices=["boundary", "buildings", "facilities"]); a.add_argument("file"); a.add_argument("--verified", action="store_true")
    n = ap.parse_args()
    with psycopg.connect(DSN, row_factory=dict_row) as c:
        if n.cmd == "init-db":
            c.execute((Path(__file__).parent / "schema.sql").read_text()); print("Schema ready.")
        elif n.cmd == "create-university":
            c.execute("INSERT INTO universities(slug,name,email_domain) VALUES(%s,%s,%s)", (n.slug, n.name, n.email_domain)); print("Created.")
        elif n.cmd == "create-user":
            if (n.role == "super_admin") != (n.university is None): sys.exit("super_admin has no --university; every other role needs one.")
            pw = n.password or getpass.getpass("Password (min 8 chars): ")
            if len(pw) < 8: sys.exit("Password too short.")
            uid = uni_id(c, n.university) if n.university else None
            c.execute("INSERT INTO users(university_id,email,password_hash,full_name,role) VALUES(%s,%s,%s,%s,%s)", (uid, n.email.lower(), hash_pw(pw), n.name, n.role)); print("User created.")
        elif n.cmd == "add-department":
            c.execute("INSERT INTO departments(university_id,name) VALUES(%s,%s)", (uni_id(c, n.university), n.name)); print("Added (unverified).")
        else:
            uid, fc = uni_id(c, n.university), json.loads(Path(n.file).read_text()); ok = skipped = 0
            for f in fc.get("features", []):
                g, p = f.get("geometry"), f.get("properties") or {}
                polygonal = g and g["type"] in ("Polygon", "MultiPolygon")
                if not g or (n.layer in ("boundary", "buildings") and not polygonal): skipped += 1; continue
                ref = p.get("osm_ref") or (f.get("id") if isinstance(f.get("id"), str) else None)
                name = p.get("name") or p.get("name:en")
                status = "verified" if n.verified else "unverified"
                src = p.get("source") or ("university" if n.verified else "osm" if ref else "manual")
                gj = json.dumps(g)
                if n.layer == "boundary":
                    c.execute(f"INSERT INTO campus_boundaries(university_id,name,geom,status,source,osm_ref) VALUES(%s,%s,{POLY},%s,%s,%s)", (uid, name, gj, status, src, ref))
                elif n.layer == "buildings":
                    lv = p.get("building:levels") or p.get("levels")
                    lv = int(lv) if str(lv).isdigit() else None
                    c.execute(f"INSERT INTO buildings(university_id,name,levels,geom,status,source,osm_ref) VALUES(%s,%s,%s,{POLY},%s,%s,%s)"
                              " ON CONFLICT (university_id,osm_ref) WHERE osm_ref IS NOT NULL DO UPDATE SET name=EXCLUDED.name, levels=EXCLUDED.levels, geom=EXCLUDED.geom,"
                              " status=CASE WHEN %s THEN 'verified' ELSE buildings.status END", (uid, name, lv, gj, status, src, ref, n.verified))
                else:
                    cat = p.get("category") or p.get("amenity") or p.get("leisure")
                    c.execute(f"INSERT INTO facilities(university_id,name,category,geom,status,source,osm_ref) VALUES(%s,%s,%s,{ANY},%s,%s,%s)"
                              " ON CONFLICT (university_id,osm_ref) WHERE osm_ref IS NOT NULL DO UPDATE SET name=EXCLUDED.name, category=EXCLUDED.category, geom=EXCLUDED.geom,"
                              " status=CASE WHEN %s THEN 'verified' ELSE facilities.status END", (uid, name, cat, gj, status, src, ref, n.verified))
                ok += 1
            print(f"Imported {ok}, skipped {skipped} (missing or wrong geometry type) as {'verified' if n.verified else 'unverified'}.")

if __name__ == "__main__":
    main()
