import chromium from '@sparticuz/chromium'; import puppeteer from 'puppeteer-core';
import fs from 'fs'; import { execSync } from 'child_process';
const BASE = 'http://localhost:' + (process.env.PORT || 8100), LEAF = '/tmp/qa/node_modules/leaflet/dist';
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const TILE = Buffer.from(process.env.TILE_B64, 'base64');
fs.writeFileSync('/tmp/qa/x.png', PNG); fs.mkdirSync('/tmp/qa/shots', { recursive: true });
const results = []; const errors = [];
const ok = (n, c, extra = '') => { results.push([c ? 'PASS' : 'FAIL', n + (extra && !c ? ' -> ' + extra : '')]); };
async function step(n, fn) { try { await fn(); } catch (e) { results.push(['FAIL', n + ' -> ' + String(e.message).split('\n')[0]]); } }
const psql = q => execSync(`psql fixmate_test -tAc "${q}"`).toString().trim();
const api = async (path, o = {}, tok) => { const r = await fetch(BASE + path, { ...o, headers: { ...(tok ? { Authorization: 'Bearer ' + tok } : {}), ...(o.headers || {}) } }); return { s: r.status, j: await r.json().catch(() => null) }; };
const login = async (email) => (await api('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: 'password-1' }) })).j.token;

const browser = await puppeteer.launch({ args: chromium.args.filter(a=>!['--single-process','--no-zygote'].includes(a)), executablePath: await chromium.executablePath(), headless: 'shell' });
async function open(vp = { width: 1280, height: 800 }, mobile = false) {
  const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
  await page.setViewport({ ...vp, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
  await page.setRequestInterception(true);
  page.on('request', req => {
    const u = req.url();
    if (u.startsWith('https://unpkg.com/leaflet@1.9.4/dist/')) { const f = LEAF + '/' + u.split('/dist/')[1]; return fs.existsSync(f) ? req.respond({ status: 200, contentType: f.endsWith('.css') ? 'text/css' : f.endsWith('.js') ? 'application/javascript' : 'image/png', body: fs.readFileSync(f) }) : req.respond({ status: 404 }); }
    if (u.includes('tile.openstreetmap.org')) return req.respond({ status: 200, contentType: 'image/png', body: TILE });
    req.continue();
  });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/401|403|404|409|422|503|Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  page.on('dialog', d => { dialogs.push(d.message()); d.dismiss(); });
  return page;
}
const fillLogin = async (page, email) => {
  await page.click('#ab'); await page.type('#ae', email); await page.type('#ap', 'password-1');
  await Promise.all([page.waitForNavigation(), page.click('#al')]);
  await page.waitForFunction('items.length>0', { timeout: 8000 });
};
const clickLL = async (page, lat, lng) => {
  const pt = await page.evaluate((a, b) => { const p = map.latLngToContainerPoint([a, b]); const r = document.getElementById('map').getBoundingClientRect(); return { x: r.left + p.x, y: r.top + p.y }; }, lat, lng);
  await page.mouse.click(pt.x, pt.y);
};
const dialogs = [];
const fit = async p => { await p.evaluate("map.fitBounds(L.featureGroup(items.map(i=>i.l)).getBounds(),{padding:[40,40],animate:false})"); await new Promise(r => setTimeout(r, 300)); };
const vis = (page, sel) => page.$eval(sel, e => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0).catch(() => false);

// ---------- 1,2: map loading, signed-out state ----------
let p = await open();
await step('1 map loads', async () => {
  await p.goto(BASE + '/#', { waitUntil: 'networkidle0' });
  ok('map container + Leaflet initialised', await p.$('.leaflet-container') !== null);
  ok('zoom controls present', await p.$('.leaflet-control-zoom-in') !== null);
  ok('OSM attribution visible', (await p.$eval('.leaflet-control-attribution', e => e.textContent)).includes('OpenStreetMap'));
  ok('tiles requested (compatible tile layer)', (await p.$$('.leaflet-tile')).length > 0);
  ok('placeholder shown when no verified data loaded', await vis(p, '#empty'));
  const t = await p.$eval('#empty', e => e.textContent); ok('placeholder asks user to sign in (not stale /data text)', /sign in/i.test(t), t.slice(0, 120));
});
await step('3 GeoJSON preview upload', async () => {
  await p.reload({ waitUntil: 'networkidle0' });
  await (await p.$('#file')).uploadFile('/tmp/qa/ov.json'); await p.waitForFunction('items.length>0', { timeout: 5000 });
  const lt = await p.$eval('#layers', e => e.textContent);
  ok('GeoJSON preview classifies Overpass tags into layers', /Buildings \(1\)/.test(lt) && /Roads \(1\)/.test(lt) && /Facilities \(1\)/.test(lt) && /Campus boundary \(1\)/.test(lt), lt);
  ok('previewed features are labelled Unverified', (await p.$eval('#list', e => e.textContent)).includes('Unverified') && !(await p.$eval('#list', e => e.textContent)).includes('Verified ·'));
  await (await p.$('#file')).uploadFile('/tmp/qa/bad.json'); await new Promise(r => setTimeout(r, 400));
  ok('invalid GeoJSON file shows an error message', dialogs.some(m => /Could not read/.test(m)));
});
await p.close();

// ---------- student desktop ----------
p = await open();
await step('3 student sign-in + GeoJSON from DB', async () => {
  await p.goto(BASE + '/', { waitUntil: 'networkidle0' }); await fillLogin(p, 's1@a.test').catch(async () => {});
});
// student must be registered first (via UI sign-up)
await p.goto(BASE + '/', { waitUntil: 'networkidle0' });
await step('3a student self-sign-up via UI', async () => {
  await p.click('#ab'); await p.type('#ae', 's1@a.test'); await p.type('#ap', 'password-1'); await p.type('#an', 'Student One'); await p.select('#au', 'uniA');
  await Promise.all([p.waitForNavigation(), p.click('#ar')]); await p.waitForFunction('items.length>0', { timeout: 8000 });
  ok('header shows the signed-in user\'s own university', (await p.$eval('#uni', e => e.textContent)) === 'Test University A');
  ok('signed in after sign-up, name shown on button', (await p.$eval('#ab', e => e.textContent)).includes('Student One'));
});
await step('4 boundary + building visibility, layer counts', async () => {
  const txt = await p.$eval('#layers', e => e.textContent);
  ok('layer panel shows Buildings (2), Facilities (1), Campus boundary (1)', /Buildings \(2\)/.test(txt) && /Facilities \(1\)/.test(txt) && /Campus boundary \(1\)/.test(txt), txt);
  ok('placeholder hidden once data loaded', !(await vis(p, '#empty')));
  const paths = await p.$$eval('path.leaflet-interactive', a => a.length); ok('vector shapes drawn (>=3 paths)', paths >= 3, 'paths=' + paths);
  ok('unverified data drawn dashed', await p.$$eval('path.leaflet-interactive', a => a.some(x => x.getAttribute('stroke-dasharray'))));
  await p.click('input[data-k="buildings"]'); const n1 = await p.evaluate('map.hasLayer(G.buildings)'); await p.click('input[data-k="buildings"]');
  ok('layer toggle hides and shows buildings', n1 === false && await p.evaluate('map.hasLayer(G.buildings)') === true);
  ok('map auto-fitted to loaded features', await p.evaluate('map.getZoom()') > 12);
});
await step('9 search', async () => {
  ok('list shows buildings + facility', await p.$$eval('#list .it', a => a.length) === 3);
  ok('search results are actually visible in the sidebar (not pushed off-screen)', await p.$eval('#list .it', e => { const q = e.getBoundingClientRect(); return q.height > 0 && q.top > 0 && q.bottom < innerHeight; }));
  await p.type('#q', 'block b'); ok('search filters (case-insens.)', await p.$$eval('#list .it', a => a.length) === 1);
  await p.click('#list .it'); await new Promise(r => setTimeout(r, 400));
  ok('result opens details panel with name + Unverified badge', await vis(p, '#det') && (await p.$eval('#det', e => e.textContent)).includes('Test Block B') && (await p.$eval('#det', e => e.textContent)).includes('Unverified'));
  await p.$eval('#q', e => e.value = ''); await p.type('#q', 'zzz'); ok('no-match message', (await p.$eval('#list', e => e.textContent)).includes('No matches'));
  await p.$eval('#q', e => e.value = ''); await p.type('#q', 'caf'); ok('facility searchable', await p.$$eval('#list .it', a => a.length) === 1);
  await p.$eval('#q', e => e.value = ''); await p.evaluate('list()');
});
await step('5 building selection by clicking the map', async () => {
  await p.click('#det button:last-of-type').catch(() => {}); await fit(p); await clickLL(p, 0.0015, 0.0015); await new Promise(r => setTimeout(r, 300));
  const t = await p.$eval('#det', e => e.textContent); ok('clicking building polygon opens its details', t.includes('Test Block A'), t.slice(0, 80));
  ok('missing fields not invented (note about departments/floors)', /not in this dataset/.test(t));
});
await step('6 report flow: marker placement + submission', async () => {
  await p.click('#rb'); ok('report panel opens', await vis(p, '#rep')); ok('details panel hidden while reporting', !(await vis(p, '#det')));
  await fit(p); await clickLL(p, 0.0045, 0.0045); await new Promise(r => setTimeout(r, 300));
  ok('clicking a building while reporting selects it, keeps report form (no overlapping panels)', await vis(p, '#rep') && !(await vis(p, '#det')));
  ok('building dropdown follows the click', (await p.$eval('#rbld', e => e.value)) !== '');
  ok('marker placed at clicked location', await p.evaluate('!!pin') && /0\.0045/.test(await p.$eval('#rl', e => e.textContent)));
  await p.click('#rs'); ok('short description blocked with message', /at least 10/.test(await p.$eval('#rm', e => e.textContent)));
  await p.type('#rd', 'Ceiling fan is making a loud noise in the room'); await p.select('#rc', 'Electrical'); await (await p.$('#ri')).uploadFile('/tmp/qa/x.png');
  const before = +psql('select count(*) from complaints'); await p.click('#rs'); await p.waitForFunction("document.getElementById('rm').textContent.includes('FM-')", { timeout: 8000 });
  const id = (await p.$eval('#rm', e => e.textContent)).match(/FM-\d+-\d+/)[0]; ok('submission returns complaint ID', !!id);
  ok('record persisted in PostgreSQL', +psql('select count(*) from complaints') === before + 1);
  ok('location stored as PostGIS point with building auto-linked', psql(`select b.name||'|'||round(ST_Y(l.geom::geometry)::numeric,4) from complaints c join complaint_locations l on l.complaint_id=c.id join buildings b on b.id=c.building_id where c.public_id='${id}'`) === 'Test Block B|0.0045');
  ok('attachment stored', +psql(`select count(*) from attachments a join complaints c on c.id=a.complaint_id where c.public_id='${id}'`) === 1);
  ok('history row written', +psql(`select count(*) from complaint_status_history h join complaints c on c.id=h.complaint_id where c.public_id='${id}'`) === 1);
  // outside boundary
  await p.evaluate('setPin(L.latLng(0.5,0.5))'); await p.type('#rd', 'x'.repeat(12)); await p.click('#rs'); await p.waitForFunction("document.getElementById('rm').textContent.includes('outside')", { timeout: 6000 });
  ok('pin outside boundary rejected with readable message', true);
  await p.click('#rx');
});
await step('6b clicking empty campus (not a building) while reporting places a pin', async () => {
  await p.click('#rb'); await fit(p); await clickLL(p, 0.008, 0.002); await new Promise(r => setTimeout(r, 300));
  ok('pin placed on empty campus area, no details panel hijack', await p.evaluate('!!pin') && !(await vis(p, '#det')));
  await p.click('#rx');
});
await step('14 AI suggestion in the report form', async () => {
  await p.click('#rb'); await p.type('#rd', 'Pani leak ho raha hai washroom mein bohat');
  await p.waitForFunction("document.getElementById('aib').textContent.includes('Plumbing')", { timeout: 6000 });
  ok('suggestion box shows category and priority with its source label', /Keyword suggestion: Plumbing · high/.test(await p.$eval('#aib', e => e.textContent)));
  ok('category and priority selects were filled from the suggestion', await p.$eval('#rc', e => e.value) === 'Plumbing' && await p.$eval('#rp', e => e.value) === 'high');
  await p.select('#rc', 'Other'); await p.type('#rd', ' aur fire bhi hai'); await p.waitForFunction("document.getElementById('aib').textContent.includes('critical')", { timeout: 6000 });
  ok('a manual category choice is not overwritten by later suggestions', await p.$eval('#rc', e => e.value) === 'Other');
  ok('untouched priority follows the new suggestion (critical)', await p.$eval('#rp', e => e.value) === 'critical');
  await p.select('#rp', 'high'); await clickLL(p, 0.008, 0.002).catch(() => {}); await fit(p); await clickLL(p, 0.008, 0.002);
  const before = +psql('select count(*) from complaints'); await p.click('#rs'); await p.waitForFunction("document.getElementById('rm').textContent.includes('FM-')", { timeout: 8000 });
  const id = (await p.$eval('#rm', e => e.textContent)).match(/FM-\d+-\d+/)[0];
  ok('chosen category and priority are what is stored', psql(`select category||'|'||priority from complaints where public_id='${id}'`) === 'Other|high');
  ok('the system suggestion is stored separately for later analysis', psql(`select ai_category||'|'||ai_priority||'|'||ai_source from complaints where public_id='${id}'`).startsWith('Plumbing|critical|'));
  await p.click('#rx');
});
await step('14b classify API rules', async () => {
  const t = await login('s1@a.test'); const post = (b, tk = t) => api('/api/classify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }, tk);
  ok('unauthenticated classify is 401', (await post({ description: 'The tap is leaking' }, null)).s === 401);
  ok('too-short text is 422', (await post({ description: 'tap' })).s === 422);
  const r = await post({ description: 'Sparking from the socket in room 4' }); ok('valid request returns category, priority, source', r.s === 200 && r.j.category === 'Electrical' && r.j.priority === 'critical' && r.j.source === 'rules', JSON.stringify(r));
  const s3 = (await api('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ university_slug: 'uniA', email: 's3@a.test', full_name: 'Student Three', password: 'password-1' }) })).j.token;
  let last = 0; for (let i = 0; i < 22; i++) last = (await post({ description: 'The tap is leaking ' + i }, s3)).s; ok('rate limit returns 429 after 20 calls a minute', last === 429, String(last));
  const f = new FormData(); f.append('category', 'HVAC'); f.append('description', 'Priority validation test'); f.append('latitude', 0.003); f.append('longitude', 0.003); f.append('priority', 'urgent');
  ok('invalid priority on submit is 422', (await api('/api/complaints', { method: 'POST', body: f }, t)).s === 422);
});
await step('7 student cannot see admin controls/markers', async () => {
  ok('no complaint markers for students', await p.$$eval('.leaflet-marker-icon .mk', a => a.length) === 0);
  ok('student API access to admin list is 403', (await api('/api/complaints', {}, await login('s1@a.test'))).s === 403);
});
await step('11 upload validation', async () => {
  const send = async (blob, name) => { const f = new FormData(); f.append('category', 'HVAC'); f.append('description', 'Validation test complaint'); f.append('latitude', 0.003); f.append('longitude', 0.003); f.append('images', blob, name); return api('/api/complaints', { method: 'POST', body: f }, await login('s1@a.test')); };
  const big = Buffer.concat([PNG, Buffer.alloc(6 * 1024 * 1024)]); const t0 = Date.now(); const r1 = await send(new Blob([big]), 'big.png');
  ok('6 MB image rejected (422)', r1.s === 422, JSON.stringify(r1)); 
  ok('non-image file rejected (422)', (await send(new Blob([Buffer.from('hello world, not an image')]), 'a.png')).s === 422);
  ok('no orphan files or rows after rejected uploads', +psql("select count(*) from complaints where description='Validation test complaint'") === 0);
});
await p.screenshot({ path: '/tmp/qa/shots/desktop-student.png' });
await p.close();

// ---------- seed one complaint per status via API for admin tests ----------
const sTok = await login('s1@a.test'), aTok = await login('admin@a.test'), tTok = await login('tech@a.test');
const mk = async (lat, lng, d) => { const f = new FormData(); f.append('category', 'Plumbing'); f.append('description', d); f.append('latitude', lat); f.append('longitude', lng); return (await api('/api/complaints', { method: 'POST', body: f }, sTok)).j.complaint_id; };
const ids = { a: await mk(0.0015, 0.0015, 'Seeded complaint: pipe leak'), b: await mk(0.0075, 0.0072, 'Seeded complaint: broken tap'), c: await mk(0.009, 0.009, 'Seeded complaint: dripping sink') };
const dir = (await api('/api/directory', {}, aTok)).j; const techId = dir.staff.find(s => s.full_name === 'Tech A').id;
await api('/api/complaints/' + ids.b, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'in_progress', assigned_to: techId }) }, aTok);
await api('/api/complaints/' + ids.c, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'rejected' }) }, aTok);

// ---------- admin desktop ----------
p = await open();
await p.goto(BASE + '/', { waitUntil: 'networkidle0' });
await step('8 admin markers, colors, details', async () => {
  await fillLogin(p, 'admin@a.test'); await p.waitForFunction("document.querySelectorAll('.leaflet-marker-icon .mk').length>=4", { timeout: 8000 });
  const total = +psql("select count(*) from complaints where university_id=(select id from universities where slug='uniA')");
  ok('every DB complaint appears as a marker', await p.$$eval('.leaflet-marker-icon .mk', a => a.length) === total, 'markers vs ' + total);
  const cols = await p.$$eval('.leaflet-marker-icon .mk', a => a.map(x => getComputedStyle(x).backgroundColor));
  ok('pending=amber', cols.includes('rgb(217, 119, 6)')); ok('in progress=blue', cols.includes('rgb(37, 99, 235)')); ok('rejected=red', cols.includes('rgb(220, 38, 38)'));
  ok('each marker also carries a symbol (not colour only)', (await p.$$eval('.leaflet-marker-icon .mk', a => a.every(x => x.textContent.trim().length))));
  await p.screenshot({ path: '/tmp/qa/shots/desktop-admin.png' });
});
await step('8b admin filters', async () => {
  const n0 = await p.$$eval('.leaflet-marker-icon .mk', a => a.length); await p.click('input[data-s="pending"]');
  const n1 = await p.$$eval('.leaflet-marker-icon .mk', a => a.length); ok('unchecking Pending hides pending markers', n1 < n0, `${n0}->${n1}`);
  await p.click('input[data-s="pending"]'); ok('re-checking restores them', await p.$$eval('.leaflet-marker-icon .mk', a => a.length) === n0);
});
await step('7 admin changes status + assignment from the map', async () => {
  await clickLL(p, 0.009, 0.009).catch(() => {}); await p.evaluate(`showC(CD.find(c=>c.complaint_id=='${ids.a}'))`);
  ok('details show description + assignment controls', (await p.$eval('#det', e => e.textContent)).includes('pipe leak') && await p.$('#ud') !== null && await p.$('#ut') !== null);
  await p.select('#us', 'in_progress'); await p.select('#ud', dir.departments[0].id); await p.select('#ut', techId); await p.type('#un', 'Checked by plumber'); await p.click('#usv');
  await p.waitForFunction(`CD.find(c=>c.complaint_id=='${ids.a}').status=='in_progress'`, { timeout: 6000 });
  ok('status saved in database', psql(`select status from complaints where public_id='${ids.a}'`) === 'in_progress');
  ok('assignment saved (department + staff)', psql(`select d.name||'|'||u.full_name from complaints c join departments d on d.id=c.assigned_department_id join users u on u.id=c.assigned_to where c.public_id='${ids.a}'`) === 'Electrical Dept|Tech A');
  ok('history has 2 entries with note', psql(`select count(*)||'|'||bool_or(note='Checked by plumber') from complaint_status_history h join complaints c on c.id=h.complaint_id where c.public_id='${ids.a}'`) === '2|true');
  ok('marker colour updated after change', (await p.$$eval('.leaflet-marker-icon .mk', a => a.map(x => getComputedStyle(x).backgroundColor))).filter(c => c === 'rgb(37, 99, 235)').length >= 2);
});
await step('7a admin can change priority from the map', async () => {
  await p.evaluate(`showC(CD.find(c=>c.complaint_id=='${ids.c}'))`); await p.select('#upr', 'critical'); await p.click('#usv');
  await p.waitForFunction(`CD.find(c=>c.complaint_id=='${ids.c}').priority=='critical'`, { timeout: 6000 });
  ok('priority change saved in database', psql(`select priority from complaints where public_id='${ids.c}'`) === 'critical');
  ok('empty priority/status on update is 422, not a server error', (await api('/api/complaints/' + ids.c, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ priority: '', status: '' }) }, aTok)).s === 422);
  ok('invalid priority on update is 422', (await api('/api/complaints/' + ids.c, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ priority: 'asap' }) }, aTok)).s === 422);
});
await step('7b building filter + spatial API', async () => {
  const b = psql("select id from buildings where name='Test Block A'");
  const byB = (await api('/api/complaints?building_id=' + b, {}, aTok)).j; ok('building filter returns only that building', byB.length >= 1 && byB.every(c => c.building_name === 'Test Block A'));
  ok('radius search (50 m) finds nearby only', (await api('/api/complaints?near_lat=0.0015&near_lng=0.0015&radius_m=50', {}, aTok)).j.every(c => Math.abs(c.latitude - 0.0015) < 0.001));
  const st = (await api('/api/buildings/stats', {}, aTok)).j; ok('building stats counts open complaints', st.find(x => x.name === 'Test Block A').open >= 1);
});
await p.close();

// ---------- staff ----------
p = await open(); await p.goto(BASE + '/', { waitUntil: 'networkidle0' });
await step('7c staff view', async () => {
  ok('staff cannot change priority (403)', (await api('/api/complaints/' + ids.b, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ priority: 'critical' }) }, tTok)).s === 403);
  await fillLogin(p, 'tech@a.test'); await p.waitForFunction("CD.length>0", { timeout: 8000 });
  ok('staff sees only assigned complaints', await p.evaluate('CD.every(c=>c.assigned_to=="Tech A")') && await p.evaluate('CD.length') === 2);
  await p.evaluate('showC(CD[0])'); ok('staff has no department/assignee controls', await p.$('#ud') === null && await p.$('#ut') === null);
  ok('staff cannot choose rejected/pending', await p.$$eval('#us option', a => a.every(o => ['in_progress', 'resolved'].includes(o.value))));
  await p.select('#us', 'resolved'); await p.click('#usv'); await p.waitForFunction("CD.some(c=>c.status=='resolved')", { timeout: 6000 }); ok('staff can resolve own complaint', true);
});
await p.close();

// ---------- student tracking ----------
p = await open(); await p.goto(BASE + '/', { waitUntil: 'networkidle0' });
await step('13 student My complaints and tracking', async () => {
  await fillLogin(p, 's1@a.test'); ok('My complaints button visible once signed in', await vis(p, '#mb'));
  await p.click('#mb'); await p.waitForSelector('#ml .it'); const n = await p.$$eval('#ml .it', a => a.length);
  ok('lists exactly the student\'s own complaints', n === +psql("select count(*) from complaints c join users u on u.id=c.reporter_id where u.email='s1@a.test'"), String(n));
  ok('list shows ID, category and status', /FM-\d+-\d+/.test(await p.$eval('#ml', e => e.textContent)) && /Pending|In progress|Resolved|Rejected/.test(await p.$eval('#ml', e => e.textContent)));
  const idx = await p.$$eval('#ml .it', (a, id) => a.findIndex(b => b.textContent.includes(id)), ids.a); await (await p.$$('#ml .it'))[idx].click();
  await p.waitForFunction("document.getElementById('det').textContent.includes('Checked by plumber')", { timeout: 6000 });
  const t = await p.$eval('#det', e => e.textContent);
  ok('timeline shows submitted -> in progress with the note', /Pending/.test(t) && /In progress/.test(t) && t.includes('Checked by plumber'));
  ok('student sees the department but not staff names', t.includes('Electrical Dept') && !t.includes('Tech A') && !t.includes('Admin A'));
  ok('map highlights the complaint location', await p.evaluate('!!hl'));
  await p.click('#mback'); await p.waitForSelector('#ml .it'); ok('back button returns to the list', await vis(p, '#mine'));
  const s2 = (await api('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ university_slug: 'uniA', email: 's2@a.test', full_name: 'Student Two', password: 'password-1' }) })).j.token;
  ok('another student sees none of these complaints', (await api('/api/complaints/mine', {}, s2)).j.length === 0);
  ok('another student cannot open them by ID (404)', (await api('/api/complaints/' + ids.a, {}, s2)).s === 404);
});
await p.close();

// ---------- errors ----------
p = await open(); await p.goto(BASE + '/', { waitUntil: 'networkidle0' });
await step('12 error handling', async () => {
  await p.click('#ab'); await p.type('#ae', 'admin@a.test'); await p.type('#ap', 'wrong-password'); await p.click('#al'); await p.waitForFunction("!/Please wait/.test(document.getElementById('am').textContent)", { timeout: 5000 });
  ok('wrong password shows clear message', /Wrong email or password/.test(await p.$eval('#am', e => e.textContent)));
  await p.$eval('#ae', e => e.value = ''); await p.$eval('#ap', e => e.value = ''); await p.type('#ae', 'bad'); await p.type('#ap', 'password-1'); await p.type('#an', 'N'); await p.click('#ar'); await p.waitForFunction("!/Please wait/.test(document.getElementById('am').textContent)", { timeout: 5000 });
  ok('invalid sign-up input shows message (not raw JSON)', !/\[object|{"/.test(await p.$eval('#am', e => e.textContent)), await p.$eval('#am', e => e.textContent));
  await p.evaluate("sessionStorage.setItem('fm_tok','garbage');sessionStorage.setItem('fm_user',JSON.stringify({full_name:'X',role:'admin'}))");
  await Promise.all([p.waitForNavigation().catch(() => {}), p.reload()]); await new Promise(r => setTimeout(r, 1500));
  ok('expired/invalid token returns to signed-out state', await p.evaluate("!sessionStorage.getItem('fm_tok')"));
  ok('signed-out user cannot use admin API', (await api('/api/complaints')).s === 401);
  ok('admin B belongs to a different university (login payload)', (await api('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'admin@b.test', password: 'password-1' }) })).j.user.university === 'Test University B');
  ok('cross-tenant: admin B sees no uniA complaints', (await api('/api/complaints', {}, await login('admin@b.test'))).j.length === 0);
});
await p.close();

// ---------- mobile ----------
p = await open({ width: 390, height: 844 }, true); await p.goto(BASE + '/', { waitUntil: 'networkidle0' });
await step('10 mobile layout', async () => {
  ok('no horizontal scroll (signed out)', await p.evaluate('document.documentElement.scrollWidth<=window.innerWidth'));
  ok('sidebar hidden off-screen by default', (await p.$eval('#side', e => e.getBoundingClientRect().bottom)) <= 0);
  ok('closed sidebar leaks no content into the map and is not focusable', await p.evaluate("getComputedStyle(document.getElementById('side')).visibility==='hidden' && !document.elementFromPoint(20,20).closest('#side')"));
  ok('Search toggle button visible', await vis(p, '#tog'));
  await p.click('#tog'); await new Promise(r => setTimeout(r, 400)); ok('sidebar opens', (await p.$eval('#side', e => e.getBoundingClientRect().top)) >= 0);
  await p.screenshot({ path: '/tmp/qa/shots/mobile-menu.png' });
  const small = await p.$$eval('.side .btn', a => a.filter(b => b.offsetParent !== null && b.getBoundingClientRect().height < 44).length); ok('sidebar buttons >=44px touch height', small === 0, small + ' too small');
  await fillLogin(p, 'admin@a.test').catch(async e => { await p.evaluate('1'); throw e; });
  await p.waitForFunction("document.querySelectorAll('.leaflet-marker-icon .mk').length>0", { timeout: 8000 });
  ok('markers visible on mobile', true); ok('no horizontal scroll (signed in)', await p.evaluate('document.documentElement.scrollWidth<=window.innerWidth'));
  await p.evaluate(`showC(CD[0])`); await new Promise(r => setTimeout(r, 300));
  const box = await p.$eval('#det', e => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, w: r.width }; });
  ok('details open as bottom sheet within viewport width', box.w <= 390 && box.bottom <= 845 && box.top > 150, JSON.stringify(box));
  const my = await p.evaluate('map.latLngToContainerPoint([CD[0].latitude,CD[0].longitude]).y'); const mt = await p.$eval('#map', e => e.getBoundingClientRect().top);
  ok('selected marker stays visible above the bottom sheet', my > 0 && my < box.top - mt - 10, `marker y=${my} sheet top=${box.top - mt}`);
  await p.screenshot({ path: '/tmp/qa/shots/mobile-details.png' });
  const xb = await p.$eval('#det .x', el => { const q = el.getBoundingClientRect(); return { t: q.top, h: q.height, w: q.width }; }); ok('close button visible without scrolling and >=44px', xb.h >= 44 && xb.t > 150 && xb.t < 800, JSON.stringify(xb)); await p.click('#det .x'); ok('close button closes the sheet', !(await vis(p, '#det'))); await p.click('#tog'); await new Promise(r => setTimeout(r, 300)); await p.click('#rb'); await new Promise(r => setTimeout(r, 300));
  const rb = await p.$eval('#rep', e => { const r = e.getBoundingClientRect(); return { b: r.bottom, w: r.width, h: r.height }; }); ok('report form fits mobile viewport and scrolls', rb.w <= 390 && rb.b <= 845, JSON.stringify(rb));
  await p.screenshot({ path: '/tmp/qa/shots/mobile-report.png' });
});
await p.close();

console.log(results.map(r => r[0] + ' ' + r[1]).join('\n'));
console.log('\nSUMMARY', results.filter(r => r[0] === 'PASS').length + ' pass / ' + results.filter(r => r[0] === 'FAIL').length + ' fail');
console.log('JS/console errors:', errors.length ? '\n' + [...new Set(errors)].join('\n') : 'none');
await browser.close();
