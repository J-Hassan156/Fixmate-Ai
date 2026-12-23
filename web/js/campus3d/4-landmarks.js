/* ---- part 14 ---- */
(()=>{
const el=(t,s,x,par)=>{const e=document.createElement(t);e.style.cssText=s;if(x)e.textContent=x;par.appendChild(e);return e};
const bs='width:auto;height:auto;padding:6px 10px;margin:4px 4px 0 0;font-size:13px';
const open=el('button','position:absolute;left:12px;bottom:16px;'+bs+';font-size:15px','🍽 Cafeteria',document.body);
const P=el('div','position:absolute;left:12px;bottom:66px;width:260px;max-width:85%;max-height:60%;overflow:auto;background:#07131ff2;color:#fff;padding:10px;border-radius:8px;z-index:10','',document.body);P.hidden=true;
el('small','display:block;color:#ffcf66','Demo: prices are made up. No real order is sent.',P);
const menu={Chai:[['Chai',60],['Green tea',50]],Khana:[['Chawal',200],['Daal roti',150]],Juice:[['Mausami juice',150],['Lemon soda',80]],Snacks:[['Samosa',40],['Fries',120]]};
const tabs=el('div','','',P),list=el('div','','',P),cart=el('div','margin-top:6px','',P);let items=[],token=0;
const total=()=>{cart.textContent=items.length?items.map(i=>i[0]).join(', ')+' = Rs '+items.reduce((s,i)=>s+i[1],0):'Your order is empty'};
function show(s){list.textContent='';menu[s].forEach(i=>el('button',bs+';display:block;width:100%;text-align:left',i[0]+' · Rs '+i[1]+'  +',list).onclick=()=>{items.push(i);total()})}
Object.keys(menu).forEach(s=>el('button',bs,s,tabs).onclick=()=>show(s));
const st2=el('small','display:block','',P);
el('button',bs,'Place order',P).onclick=()=>{if(!items.length){st2.textContent='Choose an item first';return}const n=++token;items=[];total();st2.textContent='Demo token #'+n+': being prepared';setTimeout(()=>st2.textContent='Demo token #'+n+': ready',15000)};
el('button',bs,'Clear order',P).onclick=()=>{items=[];total()};
el('b','display:block;margin-top:10px','Rating and complaints',P);
const stars=el('div','','',P),fb=el('small','display:block','',P);
[1,2,3,4,5].forEach(n=>el('button',bs,n+'★',stars).onclick=()=>fb.textContent='Your rating: '+n+'/5 (demo, not saved)');
['Cleaning','Khana'].forEach(c=>el('button',bs,c+' complaint',P).onclick=async()=>{if(!db){fb.textContent='Complaints cannot be saved here';return}try{await db.doc('complaints/c'+Date.now()).set({place:'cafe',cat:c,at:Date.now()});fb.textContent='Complaint submitted'}catch(e){fb.textContent='Not submitted'}});
open.onclick=()=>{P.hidden=!P.hidden};total();show('Chai');
})();
;
/* ---- part 15 ---- */
(()=>{
const c=document.createElement('canvas');c.width=768;c.height=192;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,768,192);g.fillStyle='#14233c';g.textAlign='center';g.font='bold 68px serif';g.fillText('CITY UNIVERSITY',384,80);g.font='bold 34px sans-serif';g.fillText('DEPARTMENT OF CIVIL ENGINEERING',384,148);
const m=new THREE.Mesh(new THREE.PlaneGeometry(24,6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:2}));m.position.set(9.6,7,160);m.rotation.y=2.58;S.add(m);
draw();
})();
;
/* ---- part 16 ---- */
(()=>{
const grp=(x,z,r)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=r;S.add(g);return g};
const add=(g,geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m};
const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cyl=(a,b,l)=>new THREE.CylinderGeometry(a,b,l,10),ball=r=>new THREE.SphereGeometry(r,8,6);
const F=grp(-46,12,-2.736);
[0,1,2,3].forEach(i=>add(F,box(14-i,.25,5-i*1.1),0xd9d4ca,0,.45+i*.25,11.5-i*.55));
add(F,box(6,.12,18),0xc4beb2,0,.62,23);
[-1,1].forEach(s=>{add(F,box(6,.2,14),0x58a84a,s*6.2,.65,22);add(F,box(.8,.8,16),0xc0392b,s*3.5,1,22);add(F,box(.8,.9,16),0x2f8f46,s*9.6,1,22);
for(let z=15;z<=29;z+=2.3){add(F,cyl(.35,.25,.6),0xb5402f,s*4.6,1.1,z);add(F,ball(.45),[0xffd23f,0xff5fa2,0x2f8f46][Math.round(z)%3],s*4.6,1.7,z)}
[16,20.5,25,29.5].forEach((z,i)=>{const c=[0xffffff,0x1d1d22,0xc9ced6,0x2456a0][(i+(s>0?1:0))%4];add(F,box(4.4,1,2.2),c,s*13,1.4,z);add(F,box(2.4,.9,2),c,s*13.4,2.3,z);add(F,box(2.5,.5,2.02),0x26364a,s*13.4,2.35,z);[-1.4,1.4].forEach(a=>[-1.05,1.05].forEach(b=>{add(F,cyl(.45,.45,.3),0x111111,s*13+a,.9,z+b).rotation.x=Math.PI/2}))})});
const banner=(g,w,hh,x,y,z,lines,vert)=>{const c=document.createElement('canvas');c.width=vert?256:768;c.height=vert?640:192;const k=c.getContext('2d');k.fillStyle='#14336b';k.fillRect(0,0,c.width,c.height);k.fillStyle='#fff';k.textAlign='center';lines.forEach(([t,s,y])=>{k.font='bold '+s+'px serif';k.fillText(t,c.width/2,y)});const m=new THREE.Mesh(new THREE.PlaneGeometry(w,hh),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:2}));m.position.set(x,y,z);g.add(m)};
const guard=(g,x,z)=>{[-.22,.22].forEach(a=>add(g,box(.28,1.4,.28),0x1b1f27,x+a,1.3,z));add(g,cyl(.45,.38,1.3),0x2f4a78,x,2.65,z);add(g,box(.95,.18,.5),0x111111,x,2.15,z);add(g,ball(.4),0xd9a57c,x,3.65,z);add(g,cyl(.42,.46,.3),0x14233c,x,4.02,z);add(g,box(.16,1,.16),0xd9a57c,x-.6,2.7,z);add(g,box(.16,1,.16),0xd9a57c,x+.6,2.7,z)};
[-7.5,7.5].forEach(x=>guard(F,x,13));
const E=grp(-169,-144,.415);[-5.5,5.5].forEach(x=>guard(E,x,2.5));
banner(E,9,2.4,-14,4,.6,[['WELCOME TO CUSIT',68,120]]);
draw();
})();
;
/* ---- part 17 ---- */
(()=>{
const add=(geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;S.add(m);return m};
const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cyl=(a,b,l)=>new THREE.CylinderGeometry(a,b,l,16),dome=r=>new THREE.SphereGeometry(r,24,12,0,7,0,Math.PI/2);
add(box(38,.2,30),0xd8d0bf,-113,.55,94);
const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#7d1f2b';g.fillRect(0,0,128,128);g.fillStyle='#e8d29a';g.fillRect(14,8,100,112);g.fillStyle='#1f6b4a';g.fillRect(20,14,88,100);g.fillStyle='#e8d29a';g.beginPath();g.moveTo(30,100);g.lineTo(30,50);g.lineTo(64,22);g.lineTo(98,50);g.lineTo(98,100);g.fill();g.fillStyle='#2a8a60';g.fillRect(40,54,48,46);
const mat=new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(c)}),pg=new THREE.PlaneGeometry(2.1,1.75);for(let i=0;i<10;i++)for(let j=0;j<10;j++){const m=new THREE.Mesh(pg,mat);m.rotation.set(-Math.PI/2,0,Math.PI/2);m.position.set(-123.5+i*1.85,.72,83+j*2.4);m.receiveShadow=true;S.add(m)}
add(box(1,7,25),0xf6f1e4,-131,4,94);add(box(.4,4,3),0x1f6b4a,-130.4,2.6,94);add(new THREE.CylinderGeometry(1.5,1.5,.4,16),0x1f6b4a,-130.4,4.6,94).rotation.z=Math.PI/2;
add(box(7,.6,25),0xf6f1e4,-128,7.8,94);[82,90,98,106].forEach(z=>add(cyl(.4,.4,7),0xf6f1e4,-125,4,z));
add(cyl(4,4,1.4),0xe8e0cc,-128,8.8,94);add(dome(4),0x1f8a5b,-128,9.5,94);add(cyl(.1,.1,2),0xf2c14e,-128,14.5,94);
[82,106].forEach(z=>{add(cyl(1,1.2,18),0xf6f1e4,-131,9,z);add(cyl(1.6,1.6,.5),0x1f8a5b,-131,15,z);add(dome(1.2),0x1f8a5b,-131,18,z)});
[86,89,92,95].forEach(z=>{add(box(.5,1.6,2.6),0x9fc7d9,-101,1.4,z);add(box(.9,.15,.15),0xb8bcc2,-101.6,1.9,z);add(cyl(.55,.55,.9),0x8d8478,-103,1.1,z);add(box(1,.15,2.6),0x5fa8c9,-101.8,.72,z)});
add(box(9,5,6),0xf1ede4,-101,3,105);add(box(9.4,.4,6.4),0x2456a0,-101,5.7,105);[-103,-99].forEach(x=>add(box(2,3.4,.2),0x6b4a2f,x,2.3,101.9));
const sign=(t,x,y,z,w)=>{const c=document.createElement('canvas');c.width=512;c.height=96;const k=c.getContext('2d');k.fillStyle='#14533a';k.fillRect(0,0,512,96);k.fillStyle='#fff';k.font='bold 52px sans-serif';k.textAlign='center';k.fillText(t,256,66);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*.1875),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:2}));m.position.set(x,y,z);S.add(m);return m};
sign('WUZU KHANA',-101,4,90.5,9).rotation.y=-Math.PI/2;sign('WASHROOM',-101,4.6,101.8,7).rotation.y=Math.PI;
draw();
})();
;
/* ---- part 18 ---- */
(()=>{
function stairs(x,z,ry,R){const G=new THREE.Group();G.position.set(x,0,z);G.rotation.y=ry;S.add(G);
[0,1,2,3,4].forEach(i=>{const r=R-i*R*.12,m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.35,40,1,false,-Math.PI/2,Math.PI),M(i%2?0xbfbab0:0xf4f1ea));m.position.y=.55+i*.35;m.castShadow=m.receiveShadow=true;G.add(m)})}
function onWall(a,b,poly,R){const p=q(...a),r=q(...b),pts=poly.map(v=>q(...v)),cx=pts.reduce((s,v)=>s+v[0],0)/4,cz=pts.reduce((s,v)=>s+v[1],0)/4;
const mx=(p[0]+r[0])/2,mz=(p[1]+r[1])/2;let nx=r[1]-p[1],nz=p[0]-r[0];if(nx*(mx-cx)+nz*(mz-cz)<0){nx=-nx;nz=-nz}stairs(mx,mz,Math.atan2(nx,nz),R)}
onWall([685,325],[850,385],[[685,325],[745,265],[890,335],[850,385]],9);
onWall([580,770],[885,915],[[510,850],[580,770],[885,915],[840,990]],10);
stairs(-46+9.6*Math.sin(-2.736),12+9.6*Math.cos(-2.736),-2.736,9);
draw();
})();
;
/* ---- part 19 ---- */
(()=>{
const main=S.children.find(o=>o.isGroup&&o!==av&&o.position.x===-46&&o.position.z===12);main.scale.y=1.6;
const up={'Main Building':38,'Civil':28};
S.children.filter(o=>o.isSprite).forEach(o=>{if(o.position.y>=20)o.position.y=o.position.y>=25?38:30});
draw();
})();
;
/* ---- part 20 ---- */
(()=>{
S.children.filter(o=>o.isGroup&&o.position.x===-169&&o.position.z===-144).forEach(o=>S.remove(o));
const G=new THREE.Group();G.position.set(-169,0,-144);G.rotation.y=.415;S.add(G);
const add=(geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;G.add(m);return m};
const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cyl=(a,b,l)=>new THREE.CylinderGeometry(a,b,l,12),ball=r=>new THREE.SphereGeometry(r,12,10);
[-11,11].forEach(x=>{add(box(4.2,1,4.2),0x6d6a66,x,.8,0);add(box(3.4,14,3.4),0xf3ead8,x,8,0);add(box(4.2,1,4.2),0x14336b,x,15.3,0);add(ball(1),0xfff1b0,x,16.6,0);add(box(8,6,1.2),0xf3ead8,x*1.55,3,0);add(box(8,.5,1.6),0x14336b,x*1.55,6.2,0)});
add(box(26,3.6,2.4),0x14336b,0,14,0);add(box(27,.4,3),0xd4af37,0,16,0);add(box(27,.4,3),0xd4af37,0,12,0);
[-1,1].forEach(s=>{for(let x=1.2;x<9;x+=1.1){add(cyl(.14,.14,6),0x1d2430,s*x,3.6,0);add(ball(.25),0xd4af37,s*x,6.7,0)}[1.4,5.8].forEach(y=>add(box(8.4,.3,.3),0x1d2430,s*5,y,0))});
const sign=(t,bg,w,hh,y,z,ry)=>{const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*hh/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='bold '+Math.round(c.height*.5)+'px serif';g.fillText(t,512,c.height/2,980);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,hh),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(0,y,z);m.rotation.y=ry;G.add(m)};
[[-1.25,Math.PI],[1.25,0]].forEach(([z,r])=>{sign('CITY UNIVERSITY','#14336b',24,3.2,14,z,r);sign('WELCOME TO CUSIT','#b5402f',17,2.2,10.4,z*.3,r)});
add(box(5,5,5),0xf3ead8,18,2.8,5);add(box(6,.5,6),0x14336b,18,5.5,5);add(box(3,1.8,.2),0x5d9bd1,18,3.4,2.45);
[-7,7].forEach(x=>{const z=-3;[-.28,.28].forEach(a=>{add(box(.36,1.8,.36),0x14233c,x+a,1.5,z);add(box(.4,.3,.65),0x0d0d0d,x+a,.7,z-.1)});add(cyl(.6,.5,1.7),0x1f5fbf,x,3.25,z);add(box(1.15,.22,.9),0x0d0d0d,x,2.5,z);[-.8,.8].forEach(a=>{add(box(.24,1.4,.24),0x1f5fbf,x+a,3.3,z);add(ball(.17),0xd9a57c,x+a,2.5,z)});add(ball(.5),0xd9a57c,x,4.6,z);add(cyl(.52,.55,.35),0x14336b,x,5.05,z);add(box(.6,.1,.4),0x14336b,x,4.92,z-.55);add(box(.2,.2,.05),0xd4af37,x-.25,3.6,z-.6);[-.18,.18].forEach(a=>add(ball(.06),0x111111,x+a,4.65,z-.47))});
draw();
})();
