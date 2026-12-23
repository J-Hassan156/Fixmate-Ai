const $=i=>document.getElementById(i),esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const S={pending:["Pending","#FF9A00"],in_progress:["In progress","#00ADB5"],resolved:["Resolved","#22A559"],rejected:["Rejected","#D64545"]};
const demo=location.search.includes("demo"),tok=sessionStorage.getItem("fm_tok"),me=JSON.parse(sessionStorage.getItem("fm_user")||"null");
let data=[],staff=[],filter="";
const api=async(p,o={})=>{const r=await fetch(p,{...o,headers:{Authorization:"Bearer "+tok,"Content-Type":"application/json"}});if(!r.ok)throw r.status;return r.json()};
const bars=(el,key)=>{const n={};data.forEach(c=>{const k=c[key]||"Not set";n[k]=(n[k]||0)+1});const m=Math.max(1,...Object.values(n));
$(el).innerHTML=Object.entries(n).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="bar"><span>${esc(k)}</span><i style="width:${v/m*100}%"></i><b>${v}</b></div>`).join("")||"No data yet"};
function draw(){
$("cards").innerHTML=Object.entries(S).map(([k,[l,c]])=>`<button class="card ${filter===k?"on":""}" style="--c:${c}" data-f="${k}"><b>${data.filter(x=>x.status===k).length}</b>${l}</button>`).join("");
bars("bld","building_name");
drawMap(data.filter(c=>!filter||c.status===filter),demo);$("mnote").textContent=demo?"(sample map, not the real campus)":"";
$("cat").innerHTML=`<div class="tiles">${Object.keys(CAT).map(k=>`<div class="tile">${icon(k)}<b>${data.filter(c=>c.category===k).length}</b>${esc(k)}</div>`).join("")}</div>`;
let at=0;const stops=Object.entries(S).map(([k,[,col]])=>{const a=at;at+=data.filter(c=>c.status===k).length/(data.length||1)*100;return `${col} ${a}% ${at}%`});
$("don").innerHTML=`<div class="ring" style="background:${data.length?`conic-gradient(${stops})`:"#E2EAF2"}"><span><b>${data.length}</b>total</span></div><div class="key">${Object.entries(S).map(([k,[l,c]])=>`<div><i style="background:${c}"></i>${l}: ${data.filter(x=>x.status===k).length}</div>`).join("")}</div>`;
const role=demo?(new URLSearchParams(location.search).get("demo")||"admin"):me.role;
document.body.classList.add(role);
document.querySelector("h1").textContent=role==="student"?"Student space":role==="staff"?"Staff workspace":"Live dashboard";
$("lt").textContent=role==="student"?"My reports":role==="staff"?"My tasks":"Latest complaints";
$("hero").innerHTML=role==="student"?`<h2>What needs fixing?</h2>Tap a problem, then mark the place on the map.<div class="pick">${Object.keys(CAT).map(k=>`<a href="index.html#report=${encodeURIComponent(k)}">${icon(k)}${esc(k)}</a>`).join("")}</div>`:`<h2>${data.filter(c=>c.status!=="resolved"&&c.status!=="rejected").length} tasks waiting for you</h2>Tap Start when you begin and Resolved when it is fixed.`;
$("list").innerHTML=data.filter(c=>!filter||c.status===filter).slice(0,50).map(c=>`<div class="row" data-id="${esc(c.complaint_id)}">${icon(c.category)}<div><b>${esc(c.category)}</b>, ${esc(c.building_name||"location on map")} (${esc(c.priority)} priority)<br>${esc(c.description)}</div><b class="pill" style="background:${S[c.status][1]}33">${S[c.status][0]}</b>${role==="student"?`<span class="steps">${["pending","in_progress","resolved"].map((k,i,a)=>`<span class="${a.indexOf(c.status)>=i?"done":""}">${S[k][0]}</span>`).join("")}</span>`:`<button data-s="in_progress">Start</button><button data-s="resolved">Resolved</button>`}${role==="admin"?`<select aria-label="Assign technician"><option value="">${esc(c.assigned_to||"Assign to…")}</option>${staff.map(s=>`<option value="${esc(s.id)}">${esc(s.full_name)}</option>`).join("")}</select>`:""}</div>`).join("")||"No complaints here"}
async function load(){
if(document.activeElement.tagName==="SELECT")return;
try{if(!demo){data=await api(me.role==="student"?"/api/complaints/mine":"/api/complaints?limit=500");if(me.role==="admin")staff=(await api("/api/directory")).staff}
draw();$("msg").textContent=demo?"Demo data, not real":"Updated "+new Date().toLocaleTimeString()}
catch(e){$("msg").textContent=e===401?"Session ended. Sign in again on the map.":"Could not update. Retrying."}}
async function change(id,body){if(demo){Object.assign(data.find(c=>c.complaint_id===id),body.status?body:{assigned_to:"Demo technician"});return draw()}
try{await api("/api/complaints/"+encodeURIComponent(id),{method:"PATCH",body:JSON.stringify(body)});document.activeElement.blur();load()}catch{$("msg").textContent="Change was not saved."}}
document.onclick=e=>{const f=e.target.closest("[data-f]"),s=e.target.dataset.s;if(f){filter=filter===f.dataset.f?"":f.dataset.f;draw()}else if(s)change(e.target.closest(".row").dataset.id,{status:s})};
document.onchange=e=>{if(e.target.value)change(e.target.closest(".row").dataset.id,{assigned_to:e.target.value})};
if(demo){data=[["Plumbing","Block A","Water leaking near lab","pending","high"],["Electrical","Block B","Fan not working","in_progress","medium"],["IT & Network","Library","No internet","pending","high"],["Furniture","Block A","Broken chair","resolved","low"]].map(([category,building_name,description,status,priority],i)=>({complaint_id:"d"+i,category,building_name,description,status,priority}));staff=[{id:"1",full_name:"Demo technician"}]}
if(demo||tok&&me){load();setInterval(load,10000)}else $("msg").textContent="Please sign in on the campus map first."
