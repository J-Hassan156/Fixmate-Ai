// ---- Config: edit here ----
const CFG={
 // City-level fallback only. NOT the campus location. Map auto-fits to boundary/features when data loads.
 fallback:{center:[34.0151,71.5249],zoom:11},
 tiles:"https://tile.openstreetmap.org/{z}/{x}/{y}.png", // dev use only; switch to a provider/own tiles in production
 attr:"© <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors",
 reportUrl:"../index.html#report"};
const LY={boundary:["Campus boundary","#06B6D4"],buildings:["Buildings","#153A7A"],roads:["Roads","#64748B"],pathways:["Pathways","#0E7490"],entrances:["Entrances","#7C3AED"],facilities:["Facilities","#B45309"]};
const map=L.map("map",{zoomControl:false}).setView(CFG.fallback.center,CFG.fallback.zoom);
L.control.zoom({position:"bottomright"}).addTo(map);
L.tileLayer(CFG.tiles,{maxZoom:19,attribution:CFG.attr}).addTo(map);
const G={},items=[];let cat=null,sel=null;
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
Object.keys(LY).forEach(k=>{G[k]=L.layerGroup().addTo(map)});
$("leg").innerHTML=Object.values(LY).map(v=>`<div><span class="sw" style="background:${v[1]}"></span>${v[0]}</div>`).join("")+"<div style='margin-top:4px'>Dashed outline = unverified</div>";
const P=f=>f.properties||(f.properties={});
const nm=f=>P(f).name||P(f)["name:en"]||null;
function style(k,f){const v=P(f).status==="verified";return{color:LY[k][1],weight:k=="roads"?3:k=="pathways"?2:2,dashArray:v&&k!="pathways"?null:"5 4",fillOpacity:k=="boundary"?0:.45,fill:k!="roads"&&k!="pathways"}}
function add(k,fc){
 L.geoJSON(fc,{interactive:k!="boundary",style:f=>style(k,f),
  pointToLayer:(f,ll)=>L.circleMarker(ll,{radius:7,color:"#fff",weight:2,fillColor:LY[k][1],fillOpacity:1}),
  onEachFeature:(f,l)=>{const it={k,f,l};items.push(it);if(nm(f))l.bindTooltip(esc(nm(f)));l.on("click",()=>select(it))}
 }).eachLayer(l=>G[k].addLayer(l));
}
function classify(fc){const o={};const put=(k,f)=>(o[k]=o[k]||{type:"FeatureCollection",features:[]}).features.push(f);
 fc.features.forEach(f=>{const p=P(f);p.source=p.source||"osm";p.status=p.status||"unverified";p.osm_ref=p.osm_ref||f.id||null;
  const g=f.geometry&&f.geometry.type;if(!g)return;
  if(p.amenity=="university"||p.landuse=="education")put("boundary",f);
  else if(p.building)put("buildings",f);
  else if(p.highway&&/footway|path|steps|pedestrian|cycleway/.test(p.highway))put("pathways",f);
  else if(p.highway)put("roads",f);
  else if(p.entrance||p.barrier=="gate")put("entrances",f);
  else if(p.amenity||p.leisure)put("facilities",f)});return o}
async function init(){
 await Promise.allSettled(Object.keys(LY).filter(k=>!["boundary","buildings","facilities"].includes(k)).map(async k=>{const r=await fetch(`data/${k}.geojson`);if(!r.ok)return;const fc=await r.json();if(fc.features&&fc.features.length)add(k,fc)}));
 refresh(true)}
$("file").onchange=async e=>{const t=await e.target.files[0].text();try{const c=classify(JSON.parse(t));Object.keys(c).forEach(k=>add(k,c[k]));refresh(true)}catch(x){alert("Could not read this file as GeoJSON.")}};
$("up").onclick=()=>$("file").click();
function refresh(fit){
 $("empty").style.display=items.length?"none":"block";
 if(!items.length)$("ep").textContent=me?"No campus features are loaded for your university yet. An administrator can import verified GeoJSON with the import-geojson command. Nothing is drawn until real data exists.":"Sign in to load your university’s campus map. Nothing is drawn until real data exists.";
 $("layers").innerHTML=Object.keys(LY).map(k=>`<label><input type="checkbox" data-k="${k}" ${map.hasLayer(G[k])?"checked":""}><span class="sw" style="background:${LY[k][1]}"></span>${LY[k][0]} (${items.filter(i=>i.k==k).length})</label>`).join("");
 document.querySelectorAll("[data-k]").forEach(c=>c.onchange=()=>{c.checked?G[c.dataset.k].addTo(map):map.removeLayer(G[c.dataset.k])});
 const cs=[...new Set(items.filter(i=>i.k=="facilities").map(i=>P(i.f).amenity||P(i.f).leisure).filter(Boolean))];
 if(cs.length)$("chips").innerHTML=cs.map(c=>`<button class="chip ${cat==c?"on":""}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
 document.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{cat=cat==b.dataset.c?null:b.dataset.c;refresh();});
 if(fit&&items.length){const b=L.featureGroup(items.map(i=>i.l)).getBounds();if(b.isValid())map.fitBounds(b,{padding:[40,40]})}
 list()}
function list(){const q=$("q").value.trim().toLowerCase();
 const r=items.filter(i=>(nm(i.f)||"").toLowerCase().includes(q)&&(i.k=="buildings"||i.k=="facilities"||i.k=="entrances")&&(!cat||(P(i.f).amenity||P(i.f).leisure)==cat));
 $("list").innerHTML=r.length?r.slice(0,100).map((i,n)=>`<button class="it" data-n="${items.indexOf(i)}"><b>${esc(nm(i.f)||"Unnamed "+LY[i.k][0].toLowerCase())}</b><br><small>${LY[i.k][0]} · ${P(i.f).status=="verified"?"Verified":"Unverified"}</small></button>`).join(""):`<p style="color:var(--mu)">${items.length?"No matches.":"No data loaded yet. Search will list buildings and facilities once verified data is available."}</p>`;
 document.querySelectorAll(".it").forEach(b=>b.onclick=()=>{select(items[b.dataset.n],true);$("side").classList.remove("open")})}
$("q").oninput=list;
function select(it,fly){if($("rep").style.display=="block"){if(it.k=="buildings"){$("rbld").value=items.indexOf(it);if(fly){setPin(ctr(it),"building_center");map.fitBounds(it.l.getBounds(),{maxZoom:19,padding:[60,60]})}}return}sel=it;const p=P(it.f),v=p.status=="verified";
 const row=(a,b)=>b?`<dt>${a}</dt><dd>${esc(b)}</dd>`:"";
 $("det").style.display="block";
 $("det").innerHTML=`<button class="btn x" aria-label="Close" onclick="hideAll()">✕</button><h2>${esc(nm(it.f)||"Unnamed "+LY[it.k][0].toLowerCase())}</h2><p><span class="bd ${v?"ok":"no"}">${v?"✓ Verified":"▲ Unverified"}</span></p>
 <dl>${row("Type",p.building&&p.building!="yes"?p.building:LY[it.k][0])}${row("Category",p.amenity||p.leisure)}${row("Levels",p["building:levels"]||p.levels)}${row("Address",p["addr:street"])}${row("Source",p.source)}${row("OSM ref",p.osm_ref)}</dl>
 <p class="note">Departments, floors and rooms are not in this dataset. They need university-provided data.</p>
 <p><button class="btn c" onclick="openReport(sel)">Report an issue here</button> <button class="btn" onclick="$('det').style.display='none'">Close</button></p>`;
 if(fly){it.l.getBounds?map.fitBounds(it.l.getBounds(),{maxZoom:19,padding:[60,60],animate:false}):map.setView(it.l.getLatLng(),19,{animate:false});lift()}}
map.on("click",()=>{});$("tog").onclick=()=>{$("side").classList.toggle("open")};

// ---- FixMate: all records live in PostgreSQL/PostGIS. The browser only keeps a session token. ----
const ST={pending:["Pending","#D97706","!"],in_progress:["In progress","#2563EB","…"],resolved:["Resolved","#16A34A","✓"],rejected:["Rejected","#DC2626","✕"]};
let API={categories:[],universities:[]},pin=null,locSrc="map_pin",tok=sessionStorage.getItem("fm_tok")||"",me=JSON.parse(sessionStorage.getItem("fm_user")||"null"),CM=L.layerGroup().addTo(map),CD=[],DIR=null,show=new Set(Object.keys(ST));
const isStaff=()=>me&&(me.role=="admin"||me.role=="staff"),hideAll=()=>["det","rep","auth","mine"].forEach(i=>$(i).style.display="none");
$("leg").innerHTML+="<hr style='border:0;border-top:1px solid var(--bd)'>"+Object.values(ST).map(v=>`<div><span class="mk" style="background:${v[1]};width:16px;height:16px;font-size:10px">${v[2]}</span>${v[0]}</div>`).join("");
$("leg").innerHTML="<details "+(innerWidth<900?"":"open")+"><summary>Legend</summary>"+$("leg").innerHTML+"</details>";
fetch("/api/config").then(r=>r.json()).then(c=>{API=c;$("rc").innerHTML=c.categories.map(x=>`<option>${esc(x)}</option>`).join("");$("au").innerHTML=c.universities.map(u=>`<option value="${esc(u.slug)}">${esc(u.name)}</option>`).join("")}).catch(()=>{});
async function api(path,opt={}){const r=await fetch(path,{...opt,headers:{Authorization:"Bearer "+tok,...(opt.headers||{})}});if(r.status==401){sessionStorage.clear();alert("Your session ended. Please sign in again.");location.reload();return new Promise(()=>{})}return r}
function signOut(){sessionStorage.clear();location.reload()}
$("ab").onclick=()=>{if(me)return signOut();$("side").classList.remove("open");hideAll();$("auth").style.display="block"};
async function auth(path,body){const m=$("am");m.textContent="Please wait…";const r=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}),j=await r.json().catch(()=>({}));
 if(!r.ok){m.textContent=typeof j.detail=="string"?j.detail:"Check the form and try again.";return}
 sessionStorage.setItem("fm_tok",j.token);sessionStorage.setItem("fm_user",JSON.stringify(j.user));location.reload()}
$("al").onclick=()=>auth("/api/auth/login",{email:$("ae").value,password:$("ap").value});
$("ar").onclick=()=>auth("/api/auth/register",{university_slug:$("au").value,email:$("ae").value,password:$("ap").value,full_name:$("an").value});
function toast(t){const e=$("toast");e.textContent=t;e.style.display="block";clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display="none",7000)}
addEventListener("unhandledrejection",e=>{if(!e.reason||e.reason.message!="401")toast("Something went wrong. Check your connection and try again.")});
async function loadLayers(){for(const k of ["boundary","buildings","facilities"]){const r=await api("/api/layers/"+k);if(r.ok){const fc=await r.json();if(fc.features.length)add(k,fc)}else toast("Could not load the "+k+" layer (server error "+r.status+").")}refresh(true)}
const ctr=it=>it.l.getBounds?it.l.getBounds().getCenter():it.l.getLatLng();
function setPin(ll,src){locSrc=src||"map_pin";if(!pin){pin=L.marker(ll,{draggable:true,title:"Complaint location"}).addTo(map);pin.on("dragend",()=>setPin(pin.getLatLng()))}else pin.setLatLng(ll);
 $("rl").textContent=`Marker placed at ${ll.lat.toFixed(6)}, ${ll.lng.toFixed(6)}. Drag to adjust.`}
let touched={rc:0,rp:0},aiT=null;   // once the person changes a field, suggestions stop overwriting it
$("rc").onchange=()=>touched.rc=1;$("rp").onchange=()=>touched.rp=1;
$("rd").addEventListener("input",()=>{clearTimeout(aiT);const t=$("rd").value.trim();if(t.length<10){$("aib").style.display="none";return}
 aiT=setTimeout(async()=>{try{const r=await api("/api/classify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({description:t})});if(!r.ok)return;const s=await r.json();
  if(!touched.rc)$("rc").value=s.category;if(!touched.rp)$("rp").value=s.priority;
  $("aib").style.display="block";$("aib").textContent=`✦ ${s.source=="ai"?"AI":"Keyword"} suggestion: ${s.category} · ${s.priority} priority. You can change it.`}catch(e){}},700)});
function openReport(it){touched.rc=touched.rp=0;if(!me){hideAll();$("auth").style.display="block";$("am").textContent="Sign in to report an issue.";return}
 hideAll();$("rep").style.display="block";$("rm").textContent="";
 const bs=items.filter(i=>i.k=="buildings"&&nm(i.f));
 $("rbld").innerHTML='<option value="">Building not mapped or unknown</option>'+bs.map(i=>`<option value="${items.indexOf(i)}">${esc(nm(i.f))}</option>`).join("");
 if(it&&it.k=="buildings"){$("rbld").value=items.indexOf(it);setPin(ctr(it),"building_center")}
 if(!bs.length)$("rl").textContent="No building data loaded. Click the map to place the marker.";
 $("side").classList.remove("open")}
$("rb").onclick=()=>openReport();$("rx").onclick=()=>{$("rep").style.display="none";if(pin){map.removeLayer(pin);pin=null}};
$("rpb").onclick=()=>{const v=$("rbld").value;if(v!=="")setPin(ctr(items[v]),"building_center");else $("rm").textContent="Select a building first."};
$("rbld").onchange=()=>{const v=$("rbld").value;if(v!=="")setPin(ctr(items[v]),"building_center")};
map.on("click",e=>{if($("rep").style.display=="block")setPin(e.latlng)});
$("rs").onclick=async()=>{const m=$("rm");if(!pin){m.textContent="Place a marker on the map first.";return}
 if($("rd").value.trim().length<10){m.textContent="Add a description of at least 10 characters.";return}
 const f=new FormData(),b=$("rbld").value!==""?items[$("rbld").value]:null,ll=pin.getLatLng(),bid=b&&/^[0-9a-f-]{36}$/.test(P(b.f).id||"")?P(b.f).id:null;
 f.append("category",$("rc").value);f.append("priority",$("rp").value);f.append("description",$("rd").value);f.append("latitude",ll.lat);f.append("longitude",ll.lng);f.append("location_source",locSrc);if(bid)f.append("building_id",bid);
 [...$("ri").files].forEach(x=>f.append("images",x));$("rs").disabled=true;m.textContent="Submitting…";
 try{const r=await api("/api/complaints",{method:"POST",body:f}),j=await r.json();if(!r.ok)throw new Error(typeof j.detail=="string"?j.detail:"Check the form and try again.");
  m.innerHTML="✓ Submitted. Your complaint ID is <b>"+esc(j.complaint_id)+"</b>.";$("rd").value="";$("rp").value="medium";$("aib").style.display="none";touched.rc=touched.rp=0;$("ri").value="";if(pin){map.removeLayer(pin);pin=null}if(isStaff())loadC()}
 catch(e){m.textContent="Could not submit: "+e.message}$("rs").disabled=false};
// staff and admin: complaint markers
async function loadC(){if(me.role=="admin"&&!DIR)DIR=await (await api("/api/directory")).json();
 CD=await (await api("/api/complaints?limit=500")).json();
 $("cl").innerHTML=Object.entries(ST).map(([k,v])=>`<label style="display:flex;gap:8px;min-height:32px"><input type="checkbox" data-s="${k}" ${show.has(k)?"checked":""}>${v[0]} (${CD.filter(c=>c.status==k).length})</label>`).join("");
 document.querySelectorAll("[data-s]").forEach(c=>c.onchange=()=>{c.checked?show.add(c.dataset.s):show.delete(c.dataset.s);drawC()});
 drawC();if(CD.length&&!items.length)map.fitBounds(L.latLngBounds(CD.map(c=>[c.latitude,c.longitude])),{padding:[60,60],maxZoom:18})}
function drawC(){CM.clearLayers();CD.filter(c=>show.has(c.status)).forEach(c=>{const v=ST[c.status];
 L.marker([c.latitude,c.longitude],{title:c.complaint_id+" · "+v[0],icon:L.divIcon({className:"",iconSize:[26,26],html:`<div class="mk" style="background:${v[1]}">${v[2]}</div>`})}).on("click",()=>showC(c)).addTo(CM)})}
function lift(){if(innerWidth<900)map.panBy([0,Math.round($("det").offsetHeight/2)],{animate:false})} // keep the selected item above the mobile bottom sheet
const opt=(a,sel)=>a.map(([v,t])=>`<option value="${esc(v)}" ${t==sel||v==sel?"selected":""}>${esc(t)}</option>`).join("");
function showC(c){hideAll();const v=ST[c.status],adm=me.role=="admin";$("det").style.display="block";
 const sts=Object.entries(ST).filter(([k])=>adm||k=="in_progress"||k=="resolved"||k==c.status).map(([k,x])=>[k,x[0]]);
 $("det").innerHTML=`<button class="btn x" aria-label="Close" onclick="hideAll()">✕</button><h2>${esc(c.complaint_id)}</h2><p><span class="bd" style="background:${v[1]};color:#fff">${v[2]} ${v[0]}</span></p>
 <dl><dt>Category</dt><dd>${esc(c.category)}</dd><dt>Building</dt><dd>${esc(c.building_name||"Not matched to a mapped building")}</dd><dt>Location</dt><dd>${c.latitude.toFixed(6)}, ${c.longitude.toFixed(6)}</dd><dt>Submitted</dt><dd>${esc(new Date(c.created_at).toLocaleString())}</dd><dt>Priority</dt><dd>${esc(c.priority)}</dd><dt>Assigned</dt><dd>${esc([c.assigned_department,c.assigned_to].filter(Boolean).join(" · ")||"Unassigned")}</dd></dl>
 <p>${esc(c.description)}</p><div>${c.images.map(u=>`<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="Attachment"></a>`).join("")}</div>
 <label for="us">Status</label><select id="us">${opt(sts,c.status)}</select>
 ${adm?`<label for="upr">Priority</label><select id="upr">${opt(["low","medium","high","critical"].map(x=>[x,x]),c.priority)}</select>`:""}
 ${adm?`<label for="ud">Department</label><select id="ud"><option value="">No change</option>${opt(DIR.departments.map(d=>[d.id,d.name]),c.assigned_department)}</select><label for="ut">Staff member</label><select id="ut"><option value="">No change</option>${opt(DIR.staff.map(d=>[d.id,d.full_name]),c.assigned_to)}</select>`:""}
 <label for="un">Note (visible to the student)</label><input type="text" id="un" maxlength="500"><p id="um" role="status"></p><p><button class="btn p" id="usv">Save</button> <button class="btn" onclick="$('det').style.display='none'">Close</button></p>`;
 $("usv").onclick=async()=>{const r=await api("/api/complaints/"+encodeURIComponent(c.complaint_id),{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status:$("us").value,assigned_department_id:adm&&$("ud").value||null,assigned_to:adm&&$("ut").value||null,priority:adm?$("upr").value:null,note:$("un").value||null})});
  if(r.ok){await loadC();showC(CD.find(x=>x.complaint_id==c.complaint_id))}else{const j=await r.json().catch(()=>({}));$("um").textContent=typeof j.detail=="string"?j.detail:"Could not save."}};
 map.setView([c.latitude,c.longitude],Math.max(map.getZoom(),17),{animate:false});lift()}
if(me)$("mb").style.display="block";
// Student tracking: own complaints only (the server enforces this); staff names are never shown to students
let hl=null;
$("mb").onclick=async()=>{hideAll();$("side").classList.remove("open");$("mine").style.display="block";$("ml").textContent="Loading…";
 const a=await (await api("/api/complaints/mine")).json();
 $("ml").innerHTML=a.length?a.map(c=>`<button class="it" data-id="${esc(c.complaint_id)}"><b>${esc(c.complaint_id)}</b> · ${esc(c.category)}<br><small>${ST[c.status][2]} ${ST[c.status][0]} · ${esc(new Date(c.created_at).toLocaleDateString())}</small></button>`).join(""):"<p>You have not reported any issues yet.</p>";
 document.querySelectorAll("#ml .it").forEach(b=>b.onclick=()=>showMy(b.dataset.id))};
async function showMy(id){const r=await api("/api/complaints/"+encodeURIComponent(id));if(!r.ok){$("ml").textContent="Could not load this complaint.";return}
 const c=await r.json(),v=ST[c.status];hideAll();$("det").style.display="block";
 $("det").innerHTML=`<button class="btn x" aria-label="Close" onclick="hideAll()">✕</button><h2>${esc(c.complaint_id)}</h2><p><span class="bd" style="background:${v[1]};color:#fff">${v[2]} ${v[0]}</span></p>
 <dl><dt>Category</dt><dd>${esc(c.category)}</dd><dt>Building</dt><dd>${esc(c.building_name||"Not matched to a mapped building")}</dd><dt>Submitted</dt><dd>${esc(new Date(c.created_at).toLocaleString())}</dd><dt>Handled by</dt><dd>${esc(c.assigned_department||(c.assigned_to?"Assigned to a staff member":"Not yet assigned"))}</dd></dl>
 <p>${esc(c.description)}</p><div>${c.images.map(u=>`<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="Attachment"></a>`).join("")}</div>
 <h3>Progress</h3><div class="tl">${c.history.map(h=>`<div><b>${ST[h.to_status][0]}</b><br><small>${esc(new Date(h.changed_at).toLocaleString())}${h.note?" · "+esc(h.note):""}</small></div>`).join("")}</div>
 <p><button class="btn" id="mback">← My complaints</button></p>`;
 $("mback").onclick=()=>$("mb").click();
 if(hl)map.removeLayer(hl);hl=L.circleMarker([c.latitude,c.longitude],{radius:12,color:v[1],weight:3,fillOpacity:.2}).addTo(map);
 map.setView([c.latitude,c.longitude],Math.max(map.getZoom(),17),{animate:false});lift()}
if(me)$("ab").textContent=me.full_name+" · Sign out";
if(me&&me.university)$("uni").textContent=me.university;   // multi-university: show the signed-in user's own university
init().then(async()=>{if(me){await loadLayers();if(isStaff())loadC()}});

(()=>{const w=document.getElementById("wel");if(sessionStorage.getItem("fm_tok")){w.remove();return}
if(matchMedia("(prefers-reduced-motion: reduce)").matches){const v=w.querySelector("video");v.autoplay=false;v.pause()}
w.querySelectorAll("button").forEach(b=>b.onclick=()=>{w.remove();if(b.hasAttribute("data-in"))document.getElementById("ab").click()});
w.querySelector("button").focus()})();
;
(()=>{const t=document.getElementById("top"),o=document.getElementById("rb").parentElement;["rb","mb","ab"].forEach(i=>t.appendChild(document.getElementById(i)));o.style.display="none"})();
