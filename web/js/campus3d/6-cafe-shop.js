/* ---- part 25 ---- */
(()=>{
const data={
'Nashta':'🍳Anda paratha:150,🫓Sada paratha:60,🥔Aloo paratha:100,🍳Omelette:90,🥪Anda sandwich:130,🍲Chana paratha:160',
'Khana':'🍛Chicken biryani:250,🍚Kabuli pulao:300,🍗Chicken karahi (half):700,🥘Chicken qorma:280,🫘Daal chawal:160,🍲Chana masala:150,🥬Mix sabzi:140,🫓Roti:25',
'Fast food':'🍔Zinger burger:350,🍔Chicken burger:250,🌯Chicken shawarma:200,🌯Paratha roll:220,🍟Fries:150,🍕Pizza slice:200,🥪Club sandwich:280,🍝Chicken chowmein:260',
'Snacks':'🥟Samosa:50,🥠Pakora plate:100,🍢Chicken roll:80,🥗Chana chaat:130,🍗Nuggets (6):220,🍪Biscuits:50',
'Mashroobat':'☕Doodh patti:70,🍵Qehwa:40,☕Coffee:150,🥤Cold drink:100,💧Water:60,🧃Juice:80,🥛Lassi:120,🍹Mint margarita:180',
'Meetha':'🍮Kheer:120,🍨Ice cream:100,🍰Cake slice:150,🍩Donut:120,🍯Gulab jamun (2):100'};
const el=(t,p,x)=>{const e=document.createElement(t);if(x)e.textContent=x;p.appendChild(e);return e};
const o=el('div',document.body);o.id='cm0';
const h=el('header',o);el('h1',h,'CUSIT Cafeteria');el('div',h,'Menu, sample prices (Rs)');
const nav=el('nav',o),list=el('main',o);
function show(c){list.textContent='';[...nav.children].forEach(b=>b.className=b.textContent===c?'on':'');
data[c].split(',').forEach(s=>{const [n,p]=s.split(':'),ic=[...n.split(/(?=[A-Z])/)][0],a=el('article',list);el('i',a,ic);el('b',a,n.slice(ic.length));el('span',a,'Rs '+p)})}
Object.keys(data).forEach(c=>el('button',nav,c).onclick=()=>show(c));
const x=el('button',nav,'✕ Close');x.id='cmx';x.onclick=()=>o.style.display='none';
const b=el('button',document.body,'🍽 CUSIT Cafeteria menu');b.style.cssText='position:absolute;right:12px;top:64px;width:auto;height:44px;padding:0 14px;font-size:15px;margin:0';
b.onclick=()=>{o.style.display='block';o.scrollTop=0;show('Nashta')};
})();
;
/* ---- part 26 ---- */
(()=>{
const data={
'Stationery':'🖊Ball pen:30,🖋Gel pen:60,✏Pencil:20,🧽Eraser:20,🔪Sharpener:30,📏Scale:40,🖍Highlighter:80,🖊Marker:90,🧴Correction pen:100',
'Notebooks and paper':'📓Register (200 page):250,📒Notebook:120,📄A4 paper (100):200,📝Sticky notes:100,🗒Lab manual copy:220,📊Graph paper:50',
'Files':'📁File cover:50,🗂Ring folder:220,📎Paper clips:60,📌Stapler:200,📎Stapler pins:50,🩹Tape:60,🧴Glue stick:80',
'Lab and drawing':'📐Geometry box:350,🧮Scientific calculator:1800,🥼Lab coat:1200,📏T-square:450,✏Drawing pencils:250',
'Tech':'💾USB 32GB:900,🔌Charging cable:300,🎧Handsfree:350,🖱Mouse:700,🔋Battery cells:120',
'CUSIT items':'👕CUSIT T-shirt:900,🧢Cap:400,☕Mug:500,🎒Bag:1500,🪪ID card lanyard:150'};
const el=(t,p,x)=>{const e=document.createElement(t);if(x)e.textContent=x;p.appendChild(e);return e};
const o=el('div',document.body);o.id='cs0';
const h=el('header',o);el('h1',h,'CUSIT Campus Store');el('div',h,'Inside Staff Block. Sample prices (Rs)');
const nav=el('nav',o),list=el('main',o);
function show(c){list.textContent='';[...nav.children].forEach(b=>b.className=b.textContent===c?'on':'');
data[c].split(',').forEach(s=>{const [n,p]=s.split(':'),ic=n.slice(0,n.search(/[A-Z]/)),a=el('article',list);el('i',a,ic);el('b',a,n.slice(ic.length));el('span',a,'Rs '+p)})}
Object.keys(data).forEach(c=>el('button',nav,c).onclick=()=>show(c));
const x=el('button',nav,'✕ Close');x.id='csx';x.onclick=()=>o.style.display='none';
const b=el('button',document.body,'🛍 CUSIT Campus Store');b.style.cssText='position:absolute;right:12px;top:116px;width:auto;height:44px;padding:0 14px;font-size:15px;margin:0';
b.onclick=()=>{o.style.display='block';o.scrollTop=0;show('Stationery')};
})();
;
/* ---- part 27 ---- */
(()=>{
const el=(t,s,x,p)=>{const e=document.createElement(t);e.style.cssText=s;if(x)e.textContent=x;p.appendChild(e);return e};
const w=el('div','position:fixed;left:8px;right:8px;bottom:calc(112px + env(safe-area-inset-bottom,0px));z-index:40;display:flex;gap:6px;justify-content:center;flex-wrap:wrap;pointer-events:none','',document.body);
const bs='pointer-events:auto;height:40px;width:auto;margin:0;border-radius:20px;border:2px solid #14408b;font-size:14px;';
const msg=el('div','flex-basis:100%;text-align:center;pointer-events:none;color:#14408b;font-weight:700;text-shadow:0 0 4px #fff','',w);
const mic=el('button',bs+'background:#14408b;color:#fff;padding:0 14px','🎤 Speak',w);
const inp=el('input',bs+'background:#fff;color:#12233f;padding:0 12px;min-width:0;flex:0 1 220px','',w);inp.placeholder='Where is the IT Lab?';
const btn=t=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes(t));
function say(t){msg.textContent=t;if(window.speechSynthesis){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(t))}}
const close=()=>['cmx','csx'].forEach(i=>{const b=document.getElementById(i);if(b)b.click()});
const outs=()=>[...document.querySelectorAll('button')].filter(b=>b.textContent==='Go outside');
function inside(){const [first,...rest]=outs();rest.forEach(b=>b.click());if(!first.offsetParent)document.getElementById('go').click()}
const walk=t=>()=>{inside();btn(t).click()},arrow=(t,n)=>()=>{inside();for(let i=0;i<n;i++)btn(t).click()};
const cmds=[
[/library|lib|kitab|لائبریری|کتاب/,'Go to library',walk('📚 Library')],
[/admission|dakhla|داخلہ|ایڈمیشن/,'Going to Admission Office',walk('⬅ Admission Office')],
[/account|fee|اکاؤنٹ|فیس/,'Going to the Accountant',walk('Accountant ➡')],
[/cafe|khana|menu|کیفے|کھانا/,'Opening the cafeteria menu',()=>document.getElementById('tc').click()],
[/store|station|اسٹور|سٹور/,'Opening Campus Store',()=>document.getElementById('ts').click()],
[/bahar|exit|باہر/,'Going outside',()=>outs().forEach(b=>b.click())],
[/lobby|andar|enter|لابی|اندر/,'Going to the lobby',walk('Lobby')],
[/left|baen|bayen|بائیں/,'Turning left',arrow('◀',3)],
[/right|daen|dayen|دائیں/,'Turning right',arrow('▶',3)],
[/back|peech|پیچھے/,'Moving back',arrow('▼',3)],
[/forward|aag|seedh|آگے|سیدھا/,'Moving forward',arrow('▲',3)]];
const places=[
[/nurs|pharm|نرسنگ|فارمیسی/,'Nursing & Pharmacy Block','Nursing and Pharmacy have their own block.'],
[/\bai\b|اے آئی/,'AI Lab','The AI Lab is inside the Main Building (approximate).'],
[/\bit\b|آئی ٹی/,'IT Lab','The IT department and IT Lab are inside the Main Building (approximate).'],
[/library|kitab|لائبریری/,'Main Building','The library is in the Main Building, past the lobby.'],
[/admission|dakhla|داخلہ|ایڈمیشن/,'Admission Office','The Admission Office is on the left in the Main Building lobby.'],
[/account|fee|اکاؤنٹ|فیس/,'Main Building','The Accountant is on the right in the Main Building lobby.'],
[/cafe|کیفے/,'Cafeteria','The cafeteria is near the gate, beside P Block.'],
[/store|station|سٹور|اسٹور/,'Staff Block','Campus Store is in the Staff Block.'],
[/civil|سول/,'Civil Engineering Block','The Civil Engineering Block is the solar-roof block below the ground.'],
[/parking|پارکنگ/,'Parking','The parking location is approximate.'],
[/prayer|namaz|masjid|نماز|مسجد/,'Prayer Block','The Prayer Block is for prayers.'],
[/staff|اسٹاف/,'Staff Block','The Staff Block is beside the Civil Engineering Block.'],
[/ground|گراؤنڈ/,'Main Ground','The Main Ground is the sports field.']];
function find(t){const ask=/kahan|khan|kidhar|where|block|raasta|rasta|کہاں|کدھر|راستہ/.test(t);
const only=/nurs|pharm|\bai\b|\bit (lab|dep)|civil|parking|prayer|namaz|staff|ground/.test(t);
if(!ask&&!only)return false;const f=places.find(x=>x[0].test(t));if(!f)return false;
close();outs().forEach(b=>b.click());say(f[2]);
const q=document.querySelector('#pn input[placeholder^="Masalan"]');if(q){q.value=f[1];q.dispatchEvent(new Event('input'));const r=q.nextElementSibling.querySelector('button');if(r)r.click()}
return true}
function run(t){if(find(t.toLowerCase()))return;const c=cmds.find(c=>c[0].test(t.toLowerCase()));if(!c){say('Sorry, I did not understand. Try: Where is Nursing?');return}close();say(c[1]);c[2]()}
inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&inp.value){run(inp.value);inp.value=''}};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
mic.onclick=()=>{if(!SR){say('Voice does not work in this browser. Please type.');return}
const r=new SR();r.lang='en-IN';msg.textContent='Sun raha hoon...';
r.onresult=e=>run(e.results[0][0].transcript);
r.onerror=()=>{msg.textContent='The mic did not start. Check permission or type.'};
try{r.start()}catch(e){msg.textContent='The mic is already on'}};
})();
