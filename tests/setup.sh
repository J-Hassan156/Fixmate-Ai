set -e
cd /mnt/user-data/outputs/fixmate
su postgres -c "dropdb --if-exists fixmate_test" 2>/dev/null; su postgres -c "createdb fixmate_test"
export FIXMATE_DSN="postgresql:///fixmate_test" FIXMATE_UPLOADS=/tmp/up_qa FIXMATE_JWT_SECRET=qa-secret PYTHONPATH=/mnt/user-data/outputs/fixmate
M="python3 -m server.manage"
$M init-db >/dev/null; $M create-university uniA "Test University A" >/dev/null; $M create-university uniB "Test University B" >/dev/null
for u in "admin@a.test|Admin A|admin|uniA" "tech@a.test|Tech A|staff|uniA" "admin@b.test|Admin B|admin|uniB"; do IFS='|' read e n r un <<<"$u"; $M create-user --university $un --email $e --name "$n" --role $r --password password-1 >/dev/null; done
$M add-department --university uniA "Electrical Dept" >/dev/null
$M import-geojson --university uniA --layer boundary /tmp/qa/bnd.json; $M import-geojson --university uniA --layer buildings /tmp/qa/bld.json; $M import-geojson --university uniA --layer facilities /tmp/qa/fac.json
pkill -f "uvicorn server.app" 2>/dev/null || true
nohup python3 -m uvicorn server.app:app --port 8100 >/tmp/qa/uv.log 2>&1 &
sleep 4; curl -s localhost:8100/api/config | head -c 160
