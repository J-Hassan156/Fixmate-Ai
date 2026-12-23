PORT=$((9000 + RANDOM % 900)); export PORT
pg_ctlcluster 16 main start 2>/dev/null; sleep 1
export FIXMATE_DSN="postgresql:///fixmate_test" FIXMATE_UPLOADS=/tmp/up_qa FIXMATE_JWT_SECRET=qa-secret
cd /mnt/user-data/outputs/fixmate
python3 -m uvicorn server.app:app --port $PORT >/tmp/qa/uv.log 2>&1 &
SP=$!; sleep 4
cd /tmp/qa && TILE_B64=$(cat /tmp/qa/tile.b64) timeout 250 node e2e.mjs 2>&1 | tail -90
echo "--- DB outage test ---"
TOK=$(curl -s -X POST localhost:$PORT/api/auth/login -H 'Content-Type: application/json' -d '{"email":"admin@a.test","password":"password-1"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['token'])")
pg_ctlcluster 16 main stop -m immediate; sleep 1
curl -s -o /tmp/qa/o.json -w "DB down: HTTP %{http_code} in %{time_total}s\n" -m 20 -H "Authorization: Bearer $TOK" localhost:$PORT/api/complaints; cat /tmp/qa/o.json; echo
pg_ctlcluster 16 main start; sleep 3
curl -s -o /dev/null -w "After DB restart: HTTP %{http_code}\n" -m 20 -H "Authorization: Bearer $TOK" localhost:$PORT/api/complaints
kill $SP 2>/dev/null
