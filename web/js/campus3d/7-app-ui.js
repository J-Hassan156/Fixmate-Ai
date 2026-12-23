/* ---- part 28 ---- */
(()=>{
const all=()=>[...document.querySelectorAll('button')],by=t=>all().find(b=>b.textContent.includes(t));
const h=document.createElement('header');h.id='hd';h.innerHTML='<div><strong>CUSIT Campus</strong><small>FixMate 3D demo</small></div><nav></nav>';
const enter=window.lobby.btn,room=enter.onclick;enter.id='go';enter.onclick=window.lobby.open;
const extra=document.createElement('button');extra.textContent='AI / IT Lab';extra.style.cssText='width:auto;height:42px;margin:3px;padding:0 12px;font-size:14px';extra.onclick=room;window.lobby.bar.appendChild(extra);
const cafe=by('Cafeteria menu'),store=by('CUSIT Campus Store');
enter.textContent='🚪 Go inside';cafe.textContent='🍽 Cafeteria menu';
h.lastChild.append(enter,cafe,store);document.body.appendChild(h);
all().find(b=>b.textContent==='Menu').id='mn';
const rooms=all().filter(b=>b.textContent==='Go outside').map(b=>b.parentNode);
const vo=by('Speak').parentNode;vo.id='vo';
const mo=new MutationObserver(()=>document.body.classList.toggle('in',rooms.some(r=>r.style.display==='block')));
rooms.forEach(r=>{r.classList.add('ov');mo.observe(r,{attributes:true,attributeFilter:['style']})});
})();
;
/* ---- part 29 ---- */
(()=>{
const el=(t,p,x)=>{const e=document.createElement(t);if(x)e.textContent=x;p.appendChild(e);return e};
const o=el('section',document.body);o.id='sk';const m=el('div',o);
el('button',m,'✕ Close').onclick=()=>o.style.display='none';
el('h1',m,'Submit a complaint');
const field=(l,t,opts)=>{el('label',m,l);const e=el(t,m);(opts||[]).forEach(v=>el('option',e,v));e.setAttribute('aria-label',l);return e};
const photo=field('Photo (optional)','input');photo.type='file';photo.accept='image/*';
const place=field('Place','select',['Classroom','Main Building','Library','AI Lab','IT Lab','Cafeteria','Campus Store (Staff Block)','Civil Engineering Block','Nursing & Pharmacy','Parking']);
const cat=field('Type','select',['Electricity','Water','AC or fan','Internet or computer','Furniture','Cleaning','Projector','Whiteboard']);
const room=field('Room number','input');room.placeholder='e.g. Room 12';
const lbl=room.previousSibling,tog=()=>{room.style.display=lbl.style.display=place.value==='Classroom'?'':'none'};place.onchange=tog;tog();
const text=field('Describe the problem','textarea');text.rows=3;
const msg=el('p',m);msg.setAttribute('role','status');
let list=[],pic='';
try{list=JSON.parse(localStorage.getItem('fx')||'[]')}catch(e){}
const save=()=>{try{localStorage.setItem('fx',JSON.stringify(list));return true}catch(e){return false}};
photo.onchange=()=>{const f=photo.files[0];pic='';if(!f)return;const i=new Image();i.onload=()=>{const c=document.createElement('canvas'),k=Math.min(1,480/i.width);c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);pic=c.toDataURL('image/jpeg',.6);URL.revokeObjectURL(i.src)};i.src=URL.createObjectURL(f)};
const priority=t=>/current|spark|short|aag|fire|gas|dhuan|smoke|nangi/i.test(t)?'🔴 Urgent':/leak|pani|band|kharab|internet/i.test(t)?'🟠 Soon':'🟢 Normal';
const states=['Submitted','In progress','Resolved'];
const send=el('button',m,'Send complaint');
const title=el('h2',m,'My complaints'),bar=el('div',m),count=el('p',m),box=el('div',m);
let staff=false,only=-1;
const mode=el('button',bar,'👷 Staff dashboard'),filt=el('select',bar);filt.setAttribute('aria-label','Status filter');
['All','Submitted','In progress','Resolved'].forEach(t=>el('option',filt,t));
mode.onclick=()=>{staff=!staff;mode.textContent=staff?'🎓 Student view':'👷 Staff dashboard';title.textContent=staff?'Staff dashboard (demo)':'My complaints';show()};
filt.onchange=()=>{only=filt.selectedIndex-1;show()};
const rank=c=>['🔴','🟠','🟢'].findIndex(x=>c.pr.startsWith(x));
function show(){box.textContent='';count.textContent=states.map((t,i)=>t+': '+list.filter(c=>c.s===i).length).join(' | ');
let v=list.filter(c=>only<0||c.s===only);if(staff)v=[...v].sort((x,y)=>(x.s===2)-(y.s===2)||rank(x)-rank(y));
if(!v.length)box.textContent='No complaints.';
v.forEach(c=>{const a=el('article',box);el('b',a,c.pr+' | '+c.cat+', '+c.place);el('div',a,c.text);if(c.pic)el('img',a).src=c.pic;el('div',a,'Status: '+states[c.s]+(c.who?' | Assigned to: '+c.who:''));
if(!staff)return;const w=el('select',a);w.setAttribute('aria-label','Assigned to');['Assign to someone','Electrician','Plumber','AC technician','IT staff','Cleaning staff'].forEach(n=>el('option',w,n));if(c.who)w.value=c.who;
w.onchange=()=>{c.who=w.selectedIndex?w.value:'';save();show()};
if(c.s<2)el('button',a,c.s?'Resolved':'Start work').onclick=()=>{c.s++;save();show()}})}
send.onclick=()=>{const t=text.value.trim();if(!t){msg.textContent='Describe the problem first.';return}
if(place.value==='Classroom'&&!room.value.trim()){msg.textContent='Enter the room number.';return}
const where=place.value==='Classroom'?'Classroom '+room.value.trim():place.value;
const same=list.find(c=>c.s<2&&c.place===where&&c.cat===cat.value);
list.unshift({place:where,cat:cat.value,text:t,pic,pr:priority(t),s:0});const ok=save();
msg.textContent='Complaint submitted.'+(same?' Note: a similar complaint is already open here.':'')+(ok?'':' It will be lost when the page closes.');
text.value='';photo.value='';pic='';show()};
const b=el('button',document.querySelector('#hd nav'),'🛠 Complaint');b.onclick=()=>{o.style.display='block';o.scrollTop=0;msg.textContent='';show()};
})();
;
/* ---- part 30 ---- */
(()=>{const c=[...document.querySelectorAll('button')].find(b=>b.textContent==='🍽 Cafeteria');
if(c){c.textContent='🍽 3D Cafeteria';c.style.cssText='';document.querySelector('#hd nav').appendChild(c)}
const f=document.getElementById('cp');if(f)f.parentNode.style.display='none'})();
;
/* ---- part 31 ---- */
(()=>{
const all=()=>[...document.querySelectorAll('button')],by=t=>all().find(b=>b.textContent.includes(t)),$=i=>document.getElementById(i);
const nav=document.createElement('nav');nav.id='tabs';nav.setAttribute('aria-label','Main menu');document.body.appendChild(nav);
const map=document.createElement('button'),go=$('go'),cafe=by('Cafeteria menu'),store=by('CUSIT Campus Store'),sk=by('🛠 Complaint'),c3=by('3D Cafeteria');
cafe.id='tc';store.id='ts';
[[map,'🗺\nMap'],[go,'🚪\nInside'],[cafe,'🍽\nCafeteria'],[store,'🛍\nStore'],[sk,'🛠\nComplaint']].forEach(([b,t])=>{b.textContent=t;nav.appendChild(b)});
const shut=()=>['cm0','cs0','sk'].forEach(i=>$(i).style.display='none');
map.onclick=()=>{};
nav.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;shut();[...nav.children].forEach(x=>x.classList.toggle('on',x===b))},true);
map.classList.add('on');
['cm0','cs0','sk'].forEach(i=>new MutationObserver(()=>setTimeout(()=>{if(['cm0','cs0','sk'].every(j=>$(j).style.display!=='block'))[...nav.children].forEach(x=>x.classList.toggle('on',x===map))})).observe($(i),{attributes:true,attributeFilter:['style']}));
if(c3){c3.textContent='View in 3D';$('cm0').querySelector('nav').appendChild(c3);c3.addEventListener('click',shut)}
const mn=$('mn'),pn=$('pn');pn.hidden=true;mn.textContent='📍 Places';
})();
;
/* ---- part 32 ---- */
(()=>{const b=[...document.querySelectorAll('#tabs button')].find(b=>b.textContent.includes('Complaint'));
b.onclick=()=>{location.href='index.html'};
const h=document.querySelector('#hd small');h.textContent='Approximate 3D model, not a real map';})();
;
/* ---- links to other pages ---- */
(()=>{const b=document.createElement('button');b.textContent='📊\nDashboard';b.onclick=()=>{location.href='dashboard.html'};document.getElementById('tabs').appendChild(b)})();
