/* ---- part 1 ---- */
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(45,1,1,5000),W=new THREE.WebGLRenderer({antialias:true,alpha:true});document.body.appendChild(W.domElement);
S.add(new THREE.HemisphereLight(0xffffff,0x556655,.85));const d=new THREE.DirectionalLight(0xffffff,.45);d.position.set(120,200,100);S.add(d);
const M=c=>new THREE.MeshLambertMaterial({color:c,side:2}),q=(x,y)=>[(x-700)*.29,(y-430)*.39];
function poly(a,h,c,y0){const s=new THREE.Shape(a.map(p=>{const r=q(...p);return new THREE.Vector2(r[0],-r[1])})),m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}),M(c));m.rotation.x=-Math.PI/2;m.position.y=y0||0;S.add(m)}
function wall(a,b,h,y,t,c){const p=q(...a),r=q(...b),dx=r[0]-p[0],dz=r[1]-p[1],m=new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(dx,dz)*.92,t,.5),M(c));m.position.set((p[0]+r[0])/2,y,(p[1]+r[1])/2);m.rotation.y=-Math.atan2(dz,dx);S.add(m)}
const WIN=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#f4f1ea';g.fillRect(0,0,128,128);g.fillStyle='#8d949c';g.fillRect(22,28,84,70);g.fillStyle='#1f5f9e';g.fillRect(26,32,76,62);g.fillStyle='#5d9bd1';g.fillRect(26,32,76,18);g.fillStyle='#dfe8f0';g.fillRect(62,32,4,62);g.fillStyle='#c9c4ba';g.fillRect(0,116,128,12);return c})();
function building(a,h,solar){h*=1.7;const fl=Math.max(2,Math.round(h/2.75));poly(a,.3,0xf4f1ea);
a.forEach((v,k)=>{const p=q(...v),r=q(...a[(k+1)%a.length]),dx=r[0]-p[0],dz=r[1]-p[1],L=Math.hypot(dx,dz);
const t=new THREE.CanvasTexture(WIN);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(Math.max(1,Math.round(L/3.2)),fl);
const add=(w,hh,d,m,y)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),m);o.position.set((p[0]+r[0])/2,y,(p[1]+r[1])/2);o.rotation.y=-Math.atan2(dz,dx);S.add(o)};
add(L,h,.6,new THREE.MeshLambertMaterial({map:t}),h/2);
for(let f=1;f<fl;f++)add(L+.5,.18,1,M(0xd8d2c4),f*h/fl);
add(L+.4,1,.9,M(0xffffff),h+.5)});
poly(a,.5,solar?0x34527a:0xbdb8ae,h-.2)}
function label(t,x,y,h){const c=document.createElement('canvas');c.width=256;c.height=56;const g=c.getContext('2d');g.fillStyle='#07131fcc';g.fillRect(0,0,256,56);g.fillStyle='#fff';g.font='bold 28px sans-serif';g.textAlign='center';g.fillText(t,128,38);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false})),p=q(x,y);s.scale.set(19,4.2,1);s.position.set(p[0],h,p[1]);S.add(s)}
const SOL=[[[685,325],[745,265],[890,335],[850,385]],[[510,850],[580,770],[885,915],[840,990]]],
FLAT=[[[865,395],[915,340],[1180,465],[1135,530]],[[330,745],[385,690],[510,760],[455,825]]],
EDGE=[[138,532],[583,268],[646,197],[682,186],[740,142],[1343,409],[1048,1128],[481,883],[207,681]];
poly([[0,0],[1382,0],[1382,1138],[0,1138]],.2,0x56704a,-.4);
poly(EDGE,.2,0x668a52,-.2);
poly([[150,532],[583,270],[700,345],[890,440],[1130,545],[1110,565],[880,480],[720,510],[690,620],[560,700],[540,770],[480,870],[220,670]],.3,0x9a968e);
poly([[570,700],[700,620],[720,520],[900,490],[1130,570],[1040,700],[1150,770],[1050,1000],[890,915],[580,765]],.4,0x4c8f45);
poly([[1040,700],[1140,590],[1215,620],[1150,765]],.5,0xbdb6a8);
poly([[860,675],[885,665],[1100,830],[1085,845]],.5,0xa8997a);

SOL.forEach(a=>building(a,11,1));FLAT.forEach((a,i)=>building(a,i===0?11:6));
EDGE.forEach((a,i)=>{if(i!==2&&i!==0)wall(a,EDGE[(i+1)%EDGE.length],6,3,1.2,0xe8e2d0)});
const FRONT=[[30,75],[200,0],[490,0],[635,250],[583,268],[230,495],[100,250]];
poly(FRONT,.2,0x8f887c,-.1);
poly([[0,45],[260,-30],[290,0],[0,95]],.4,0x50545a);
[[[345,295],[455,315],[380,365]],[[470,125],[560,140],[610,250],[560,255]],[[215,375],[345,375],[330,420],[255,440]],[[480,290],[490,250],[540,230],[570,260]]].forEach(a=>poly(a,.5,0x4c8f45));
building([[325,25],[460,0],[545,80],[440,115]],3);
FRONT.forEach((a,i)=>{if(i!==0&&i!==3&&i!==4)wall(a,FRONT[(i+1)%FRONT.length],6,3,1.2,0xe8e2d0)});
[[110,56],[135,48]].forEach(v=>{const p=q(...v),m=new THREE.Mesh(new THREE.BoxGeometry(1.5,6,1.5),M(0xc0392b));m.position.set(p[0],3,p[1]);S.add(m)});
[[320,130],[345,150],[370,170],[395,185],[420,200],[450,225],[345,120],[375,140],[405,158],[435,175],[460,215],[110,190],[130,230],[150,265],[180,200],[200,230],[235,260],[260,300],[280,335],[215,340]].forEach(v=>{const p=q(...v),m=new THREE.Mesh(new THREE.SphereGeometry(2.6,8,6),M(0x2e7a3e));m.position.set(p[0],3,p[1]);S.add(m)});
[[280,200,0x223344],[320,235,0x223344],[285,268,0xffffff],[305,292,0xffffff],[170,285,0xdddddd],[182,298,0xdddddd]].forEach(([x,y,c])=>{const p=q(x,y),m=new THREE.Mesh(new THREE.BoxGeometry(4,1.6,2),M(c));m.position.set(p[0],1,p[1]);m.rotation.y=-.6;S.add(m)});
function tree(x,y){const p=q(x,y),m=new THREE.Mesh(new THREE.ConeGeometry(2.2,5,7),M(0x1f5a32));m.position.set(p[0],3,p[1]);S.add(m)}
const inE=(x,y)=>EDGE.reduce((c,[a,b],i)=>{const [d,f]=EDGE[(i+1)%EDGE.length];return (b>y)!==(f>y)&&x<(d-a)*(y-b)/(f-b)+a?!c:c},false);
for(let y=20;y<1130;y+=34)for(let x=20;x<1370;x+=34){const left=x<470&&y>600||x<140&&y>250,right=x>1100&&y>500||x>900&&y<330,low=y>930&&x<1000;if((left||right||low)&&!(y<500&&x>60&&x<640&&y<560-.6*x+40)&&![[0,0],[20,0],[-20,0],[0,20],[0,-20]].some(([u,v])=>inE(x+u,y+v)))tree(x,y)}
[[720,585],[750,565],[790,540],[840,515],[1090,570],[700,240],[590,285]].forEach(v=>tree(...v));
(function(){const G=new THREE.Group();G.position.set(-46,0,12);G.rotation.y=-2.736;S.add(G);
function add(geo,c,x,y,z){const m=new THREE.Mesh(geo,M(c));m.position.set(x,y,z);G.add(m);return m}
const B=(w,h,d,c,x,y,z)=>add(new THREE.BoxGeometry(w,h,d),c,x,y,z);
B(27,14,16,0xf2f0ea,0,7,-1);
[-9.5,9.5].forEach(x=>{B(8,14,3,0xf2f0ea,x,7,8);for(let f=0;f<4;f++){B(7.2,1.7,.2,0x1f6fd1,x,2.4+f*3.2,9.55);for(let k=-3;k<=3;k++)B(.12,1.7,.1,0xdfe8f0,x+k,2.4+f*3.2,9.7)}B(8.4,.6,3.4,0xffffff,x,14.2,8)});
const R=8.6,A=.694;add(new THREE.CylinderGeometry(R,R,12,40,1,true,-A,2*A),0x3f95e6,0,8,2.9);
for(let f=0;f<=4;f++)add(new THREE.CylinderGeometry(R+.06,R+.06,.18,40,1,true,-A,2*A),0xdfefff,0,2+f*3,2.9);
for(let k=-5;k<=5;k++){const t=k*A/5;B(.12,12,.12,0xdfefff,Math.sin(t)*(R+.08),8,2.9+Math.cos(t)*(R+.08))}
B(10,2.4,2,0x1d2b3a,0,1.2,10);B(12,.5,4,0xffffff,0,2.7,10.5);
B(12.6,3,3.4,0xf7f5ef,0,15.5,9.8);
const c=document.createElement('canvas');c.width=1024;c.height=240;const g=c.getContext('2d');g.fillStyle='#f7f5ef';g.fillRect(0,0,1024,240);g.fillStyle='#14233c';g.textAlign='center';g.font='bold 92px serif';g.fillText('CITY UNIVERSITY',512,110);g.font='bold 38px serif';g.fillText('OF SCIENCE & INFORMATION TECHNOLOGY',512,190);
const s=new THREE.Mesh(new THREE.PlaneGeometry(12,2.8),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));s.position.set(0,15.5,11.55);G.add(s);
B(5,.15,13,0xb5524a,0,.8,18);
[-4,4].forEach(x=>{B(4,.2,12,0x4f9d45,x*1.6,.8,18);for(let z=13;z<=24;z+=2.2){B(.7,.8,.7,0xb5402f,x*.75,1.2,z);add(new THREE.SphereGeometry(.55,8,6),0x2e8b47,x*.75,2,z)}});
[5.5,8.5].forEach(x=>B(.8,5,.8,0x111111,x,2.5,15));B(2.4,2.6,.4,0x8a8d90,7,2.2,15);
[-1,1].forEach(s=>{const x=s*23.5;B(20,13,16,0xf2f0ea,x,6.5,-1);B(20.4,.6,16.4,0xffffff,x,13.2,-1);B(18,.3,12,0x34527a,x,13.65,-1);
for(let f=0;f<4;f++){B(19,1.6,.2,0x1f6fd1,x,2.2+f*3,7.1);B(19,1.6,.2,0x1f6fd1,x,2.2+f*3,-9.1)}
for(let k=-4;k<=4;k++)B(.35,12,.3,0xf2f0ea,x+k*2.1,6.2,7.25)});})();
(()=>{const add=(g,c,x,y,z)=>{const m=new THREE.Mesh(g,M(c));m.position.set(x,y,z);S.add(m);return m};
const r=add(new THREE.RingGeometry(21.5,22,64),0xffffff,46,.6,113);r.rotation.x=-Math.PI/2;add(new THREE.BoxGeometry(3,.1,15),0xc8a56a,46,.6,113)})();
label('Main Entrance',118,60,19.9);label('Main Building',540,455,26);label('Civil Engineering Block',700,880,20);label('P Block',790,325,20);label('Nursing & Pharmacy',1025,435,20);label('Cafeteria',728,185,14);label('Main Ground',860,720,8);label('Staff Block',420,757,12);label('Prayer Block',282,683,12);
let a=0,e=.85,r=360,P=null;
function draw(){if(walk){C.position.set(wx,3,wz);C.lookAt(wx+Math.sin(hd),3.6,wz+Math.cos(hd))}else{C.position.set(r*Math.cos(e)*Math.sin(a),r*Math.sin(e),r*Math.cos(e)*Math.cos(a));C.lookAt(0,0,0)}W.render(S,C)}
let walk=false,wx=-20,wz=-40,hd=.4;
function step(f,t){clearInterval(timer);walk=true;hd+=t;wx=Math.max(-200,Math.min(195,wx+Math.sin(hd)*f*.5));wz=Math.max(-180,Math.min(270,wz+Math.cos(hd)*f*.5));draw()}
const bar=document.getElementById('z');
function btn(t,label,fn){const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-label',label);b.onclick=fn;bar.prepend(b);return b}
btn('▶','Turn right',()=>step(0,-.25));btn('▼','Walk back',()=>step(-3,0));btn('▲','Walk forward',()=>step(3,0));btn('◀','Turn left',()=>step(0,.25));btn('🚶','Walk mode on or off',()=>{walk=!walk;draw()});
onkeydown=k=>{if(k.target.tagName==='SELECT')return;const m={ArrowUp:[2,0],ArrowDown:[-2,0],ArrowLeft:[0,.1],ArrowRight:[0,-.1]}[k.key];if(m){k.preventDefault();step(...m)}};
function size(){const H=document.body.clientHeight;W.setSize(innerWidth,H);C.aspect=innerWidth/H;C.updateProjectionMatrix();draw()}
const v=W.domElement;v.onpointerdown=k=>{P=k;v.setPointerCapture(k.pointerId)};v.onpointerup=v.onpointercancel=()=>P=null;
v.onpointermove=k=>{if(!P)return;if(walk){hd+=(k.clientX-P.clientX)*.006;P=k;draw();return}a-=(k.clientX-P.clientX)*.008;e=Math.min(1.5,Math.max(.15,e+(k.clientY-P.clientY)*.006));P=k;draw()};
function zoom(k){walk=false;r=Math.min(700,Math.max(70,r*k));draw()}
v.onwheel=k=>zoom(k.deltaY>0?1.1:.9);i.onclick=()=>zoom(.8);o.onclick=()=>zoom(1.25);const av=new THREE.Group();S.add(av);
function part(geo,c,x,y){const m=new THREE.Mesh(geo,M(c));m.position.set(x,y,0);av.add(m)}
part(new THREE.CylinderGeometry(.6,.6,1.6,10),0xd9342b,0,2);part(new THREE.SphereGeometry(.55,12,10),0xf0c39a,0,3.4);[-.3,.3].forEach(x=>part(new THREE.BoxGeometry(.35,1.2,.35),0x1d2b3a,x,.7));
draw=function(){av.visible=walk;if(walk){av.position.set(wx,.3,wz);av.rotation.y=hd;C.position.set(wx-Math.sin(hd)*13,8,wz-Math.cos(hd)*13);C.lookAt(wx,2.5,wz)}else{C.position.set(r*Math.cos(e)*Math.sin(a),r*Math.sin(e),r*Math.cos(e)*Math.cos(a));C.lookAt(0,0,0)}W.render(S,C)};
const box=document.createElement('div');box.style.cssText='position:absolute;left:12px;top:112px;background:#07131fdd;color:#fff;padding:8px;border-radius:8px;width:200px;max-height:55%;overflow:auto';box.id='pn';box.innerHTML='<b>Menu</b>';document.body.appendChild(box);
let timer=null,db=null;const data={};
const tour=document.createElement('a');tour.href='https://tour.panoee.com/iframe/64c26b7eb5bb4ad442bb4401';tour.target='_blank';tour.rel='noopener';tour.textContent='Open CUSIT Virtual Tour';tour.style.cssText='display:block;margin-top:10px;color:#2ee6e6';box.appendChild(tour);
const list=document.createElement('div');list.style.cssText='margin-top:8px';list.innerHTML='<b>See it in the virtual tour</b><br><small>When the tour opens, choose a place at the bottom</small>';
['Main building','Admission Office','AI LAB','IT LAB','Nursing','Main Ground'].forEach(n=>{const l=tour.cloneNode();l.textContent=n+' \u2197';l.style.marginTop='5px';list.appendChild(l)});box.appendChild(list);
const fx=document.createElement('div');fx.style.cssText='margin-top:10px';fx.innerHTML='<b>FixMate complaint</b><br><select id="cp" style="width:100%;margin-top:4px"><option value="main">Main Building</option><option value="cafe">Cafeteria</option><option value="south">Civil Engineering Block</option><option value="park">Parking</option></select><select id="cc" style="width:100%;margin-top:4px"><option>Electricity</option><option>Water</option><option>AC or fan</option><option>Internet</option><option>Furniture</option><option>Cleaning</option></select><button id="cs" style="width:100%;height:32px;margin:4px 0 0;font-size:13px">Submit</button><small id="cm"></small><div id="cl" style="font-size:12px"></div>';box.appendChild(fx);
const $=id=>document.getElementById(id),pins=[],spot={main:[-67,-4],cafe:[6,-76],south:[-17,125],park:[-99,8]},pn={main:'Main Building',cafe:'Cafeteria',south:'Civil Engineering Block',park:'Parking'};
$('cs').onclick=async()=>{if(!db){$('cm').textContent='Sign in required';return}try{await db.doc('complaints/c'+Date.now()).set({place:$('cp').value,cat:$('cc').value,at:Date.now()});$('cm').textContent='Complaint submitted'}catch(err){$('cm').textContent='Not submitted. Check access'}};
function complaints(list){pins.splice(0).forEach(m=>S.remove(m));$('cl').textContent='';list.sort((x,y)=>y.at-x.at);list.slice(0,20).forEach((c,n)=>{const p=spot[c.place];if(!p)return;const m=new THREE.Mesh(new THREE.ConeGeometry(1.2,3.5,8),M(0xff9800));m.rotation.x=Math.PI;m.position.set(p[0]+(n%5)*2.6-5,6,p[1]);S.add(m);pins.push(m);if(n<4){const d=document.createElement('div');d.textContent='\u25bc '+pn[c.place]+': '+c.cat;$('cl').appendChild(d)}});draw()}
(async()=>{const h=window.claude?await claude.use('db'):null;if(h)h.collection('complaints').onSnapshot(s=>complaints(s.docs.map(d=>({...d.data()}))),()=>{$('cm').textContent='Could not load complaints'})})();
const tg=document.createElement('button');tg.textContent='Menu';tg.style.cssText='position:absolute;right:12px;bottom:68px;width:auto;padding:0 14px;font-size:14px';document.body.appendChild(tg);
tg.onclick=()=>{box.hidden=!box.hidden};box.hidden=innerWidth<600;
(async()=>{db=window.claude?await claude.use('db'):null})();
onresize=size;size();
;
/* ---- part 2 ---- */
(()=>{
const el=(t,s,x,p)=>{const e=document.createElement(t);e.style.cssText=s;if(x)e.textContent=x;p.appendChild(e);return e};
const bs='width:auto;height:42px;padding:0 12px;font-size:14px;margin:3px';
const enter=el('button','position:absolute;right:12px;top:12px;'+bs,'🚪 Inside Main Building',document.body);
const O=el('div','position:fixed;inset:0;display:none;z-index:20;background:#bcd8ee','',document.body);
const R=new THREE.WebGLRenderer({antialias:true}),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(65,1,.1,200);
O.appendChild(R.domElement);sc.background=new THREE.Color(0xbcd8ee);sc.add(new THREE.HemisphereLight(0xffffff,0x777777,1));
const mat=c=>new THREE.MeshLambertMaterial({color:c});
function box(w,h,d,c,x,y,z,p){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);(p||sc).add(m);return m}
function sign(t,w,h,bg,x,y,z,ry){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';const L=t.split('|');g.font='bold 44px sans-serif';L.forEach((s,i)=>g.fillText(s,256,c.height*(i+1)/(L.length+1),490));const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(x,y,z);m.rotation.y=ry||0;sc.add(m)}
box(30,.2,80,0x9b9a96,0,-.1,-16);
for(let x=-8;x<=8;x+=4)for(let z=3;z>-9;z-=3.5)box(.6,.02,1.7,0x151515,x,.02,z);
[-11,11].forEach(x=>box(.3,6,60,0xeeece6,x,3,-24));
[-7,7].forEach(x=>box(8,6,.3,0xdedbd3,x,3,-18));box(6,1.4,.3,0xdedbd3,0,5.3,-18);
sign('LIBRARY',4,.8,'#5a2a20',0,5,-17.8);
/* library */
const lib=box(21.4,.04,26,0xc9a675,0,.02,-43);box(22,8,.3,0xeeece6,0,4,-56);
box(3,.05,16,0x5a2a20,0,1.1,-42);box(.6,1.1,14,0x5a2a20,0,.55,-42);
for(let z=-36;z>=-48;z-=2.4)[-2.3,2.3].forEach(x=>{box(.8,.15,.8,0x9b1c31,x,.7,z);box(.15,.9,.8,0x9b1c31,x*1.15,1.2,z)});
const bk=[0x1f6fd1,0xc0392b,0x2e8b57,0xf5d76e,0xeeeeee];
for(let z=-32;z>=-53;z-=3){[1.5,5.2].forEach((y,u)=>{box(.8,u?2.4:3,2.8,0x4a2218,-10.5,y,z);for(let r=0;r<3;r++)for(let k=0;k<6;k++)box(.1,.5,.3,bk[(k+r+u)%5],-10.05,y-.8+r*.75,z-1+k*.4)});
box(.1,1.6,2.2,0x9fd0e0,10.8,2,z);box(1.2,.15,2.4,0x6b2f22,10.2,1.1,z);box(.9,1.2,.12,0x6b2f22,10.3,1.6,z-1.3);
box(.1,.6,.9,0x111111,10.5,1.55,z);box(.6,.12,.6,0x9b1c31,9.1,.8,z);box(.1,.8,.1,0x111111,9.1,.4,z);box(.1,.7,.6,0x9b1c31,8.8,1.2,z)}
/* aakhir mein seerhiyan aur kitabein */
for(let i=0;i<10;i++)box(1.6,.15,.5,0x8a2a20,-2+i*.45,.3+i*.34,-54.5);box(10,2.4,.4,0x4a2218,0,5,-55.6);
for(let k=-22;k<=22;k++)box(.14,.6,.1,bk[(k+25)%5],k*.2,5,-55.3);
[-1,1].forEach(q=>{box(1.6,.3,24,0xeeece6,q*10,3.5,-43);box(.1,.1,24,0x8a2a20,q*9.2,4.6,-43);for(let z=-32;z>=-54;z-=2)box(.12,1,.12,0x8a2a20,q*9.2,4.1,z)});
/* lobby se library ka rasta: seerhiyan, darwaza, sheesha cabin, pillar */
for(let i=0;i<8;i++)box(2.4,.35*(i+1),.6,0x444444,-9.6,.175*(i+1),-20-i*.6);
box(.15,3,1.6,0x4a2218,-10.8,1.5,-27);box(2.4,3.4,3,0x7fb8d8,-6.5,1.7,-27);box(.8,6,.8,0xeeece6,5.5,3,-24);box(.7,.8,.7,0xbbbbbb,5.5,.4,-23);box(.5,.9,.5,0x2e7a3e,5.5,1.2,-23);
/* front wall, darwaza */
[-6.75,6.75].forEach(x=>box(9.1,6,.4,0xf2f0ea,x,3,6));box(4.4,2.4,.4,0xf2f0ea,0,4.8,6);
sign('MAIN BUILDING',4.2,.8,'#14233c',0,4.4,6.22);
const doors=[-1,1].map(s=>{const g=new THREE.Group();sc.add(g);const p=box(2.1,3.6,.12,0x7fb8d8,0,1.8,6,g);p.material.transparent=true;p.material.opacity=.65;box(.1,3.6,.2,0x222222,-s*1,1.8,6,g);box(.08,.8,.25,0xd9d9d9,-s*.8,1.6,6,g);g.position.x=s*1.1;g.s=s;return g});
/* reception desk */
box(7,1.3,1.2,0xc9b98e,0,.65,-10);box(7.3,.15,1.4,0xc98a3c,0,1.38,-10);box(7,.25,1.22,0x7d8fa8,0,.13,-9.98);
[.45,.75,1.05].forEach(y=>box(1.6,.14,.1,0x151515,0,y,-9.36));[-.85,.85].forEach(x=>box(.14,1.2,.1,0x151515,x,.7,-9.36));
/* kiosks, banners, seerhiyan, ceiling */
[-5.6,5.6].forEach(x=>{box(1.4,2.8,.4,0xf4f4f4,x,1.4,-11);box(1.1,1.7,.05,0x1f6fd1,x,1.7,-10.77)});
sign('PESHAWAR|CHAMPIONS',3.6,2.4,'#1d3a9e',-10.8,2.6,1.5,Math.PI/2);
sign('Imagine Cup|National Final',2.4,2,'#111111',10.8,1.6,1.5,-Math.PI/2);
[-1,1].forEach(s=>{for(let i=0;i<10;i++){box(2.2,.2,.7,0xcfccc4,s*9.8,.3+i*.4,-10-i*.7);box(.08,1,.08,0x8a2a20,s*8.7,.9+i*.4,-10-i*.7)}});
[-4,0,4].forEach(x=>box(.7,.5,22,0x1b1b1b,x,5.8,-6));[-2,2].forEach(x=>[0,-7,-13].forEach(z=>box(.3,.05,.3,0xffffff,x,5.9,z)));
/* Admission baen, Accountant daen */
function office(s,name,c){const x=s*10.8,ry=-s*Math.PI/2,z=-4;box(.15,3,1.6,c,x,1.5,z+1.4);box(.2,1.5,2.4,0x9fd0e0,x,2,z-1.2);box(.8,.15,2.6,0x8a5a2b,s*10.5,1.15,z-1.2);box(.4,.8,.6,0x2e5d46,s*11,1.8,z-1.2);sign(name,4,.8,'#14233c',s*10.7,3.9,z,ry)}
office(-1,'Admission Office',0x8a5a2b);
const g=box(.1,3,5,0x9fd0e0,-10,1.5,-5.2);g.material.transparent=true;g.material.opacity=.35;sign('WELCOME',2.4,.5,'#2456a0',-9.9,2.6,-5.2,Math.PI/2);office(1,'Accountant Office',0x6b4423);
/* character */
const man=new THREE.Group();sc.add(man);
box(.7,.9,.4,0x3f6f78,0,1.35,0,man);
const head=new THREE.Mesh(new THREE.SphereGeometry(.3,16,12),mat(0xd9a577));head.position.y=2.15;man.add(head);
box(.52,.2,.52,0x1a1210,0,2.4,0,man);
const limb=(x,y,len,c)=>{const g=new THREE.Group();g.position.set(x,y,0);man.add(g);box(.22,len,.24,c,0,-len/2,0,g);return g};
const legs=[-.18,.18].map(x=>limb(x,.9,.9,0x33454f)),arms=[-.47,.47].map(x=>limb(x,1.75,.8,0x3f6f78));
const bar=el('div','position:absolute;left:0;right:0;bottom:calc(10px + env(safe-area-inset-bottom,0px));text-align:center','',O);
const note=el('div','position:absolute;left:12px;right:12px;top:calc(62px + env(safe-area-inset-top,0px));background:#07131fdd;color:#fff;padding:8px 12px;border-radius:8px','',O);
const out=el('button','position:absolute;left:12px;top:calc(10px + env(safe-area-inset-top,0px));'+bs,'Go outside',O);
let x=0,z=15,h=Math.PI,path=[],step=0,open=0,id=0,done='';
function draw(){
man.position.set(x,0,z);man.rotation.y=h;const w=Math.sin(step)*.6;legs[0].rotation.x=w;legs[1].rotation.x=-w;arms[0].rotation.x=-w;arms[1].rotation.x=w;
doors.forEach(d=>d.position.x=d.s*(1.1+open*2));
let cx=x-Math.sin(h)*6,cz=z-Math.cos(h)*6;
if(z<6){cx=Math.max(-10,Math.min(10,cx));cz=Math.min(5.5,cz)}else cz=Math.max(6.8,cz);
cam.position.set(cx,3.4,cz);cam.lookAt(x,1.8,z);R.render(sc,cam)}
function move(nx,nz){nx=Math.max(-9.6,Math.min(9.6,nx));nz=Math.max(-53,Math.min(19,nz));
if((z+18)*(nz+18)<=0&&Math.abs(nx)>2.6)return false;
if((z-6)*(nz-6)<=0&&Math.abs(nx)>1.6)return false;
if(Math.abs(nz-6)<.5&&Math.abs(nx)>1.6)return false;
x=nx;z=nz;step+=.35;return true}
function tick(){if(O.style.display==='none')return;
const want=Math.abs(z-6)<4&&Math.abs(x)<3?1:0;open+=(want-open)*.12;
if(path.length){const[tx,tz]=path[0],dx=tx-x,dz=tz-z,D=Math.hypot(dx,dz);
if(D<.15){path.shift();if(!path.length){step=0;if(done)note.textContent=done}}else{h=Math.atan2(dx,dz);const s=Math.min(.11,D);move(x+dx/D*s,z+dz/D*s)}}
draw();id=requestAnimationFrame(tick)}
function go(px,pz,msg){const p=[];if(z>6)p.push([0,8],[0,3]);
if(z<-18)p.push([0,-16]);if(z<-13&&pz>-13)p.push([5,-13],[5,-7]);
if(pz<-18){if(z>-13)p.push([5,-7],[5,-13]);p.push([0,-17],[0,-20])}p.push([px,pz]);path=p;done=msg;note.textContent='Walking...'}
[['Lobby',()=>go(0,0,'This is the lobby. Admission Office on the left, Accountant on the right.')],['⬅ Admission Office',()=>go(-8.8,-4,'Admission Office (baen taraf)')],['Accountant ➡',()=>go(8.8,-4,'Accountant Office (daen taraf)')],['📚 Library',()=>go(4,-34,'Library: baen kitabein, daen computer desks.')]].forEach(([t,f])=>el('button',bs,t,bar).onclick=f);
el('br','','',bar);
function manual(f,t){path=[];h+=t;if(f)move(x+Math.sin(h)*f,z+Math.cos(h)*f)}
[['◀',0,.3],['▲',.8,0],['▼',-.8,0],['▶',0,-.3]].forEach(([t,f,r])=>el('button',bs,t,bar).onclick=()=>manual(f,r));
function size(){if(O.style.display==='none')return;R.setSize(O.clientWidth,O.clientHeight);cam.aspect=O.clientWidth/O.clientHeight;cam.fov=cam.aspect<1?85:65;cam.updateProjectionMatrix()}
addEventListener('resize',size);
const main=onkeydown;onkeydown=k=>{if(O.style.display==='none')return main(k);const f={ArrowUp:[.8,0],ArrowDown:[-.8,0],ArrowLeft:[0,.2],ArrowRight:[0,-.2]}[k.key];if(f){k.preventDefault();manual(...f)}if(k.key==='Escape')out.onclick()};
enter.onclick=()=>{cancelAnimationFrame(id);O.style.display='block';x=0;z=15;h=Math.PI;open=0;size();go(0,0,'This is the lobby. Admission Office on the left, Accountant on the right.');tick()};
out.onclick=()=>{O.style.display='none';cancelAnimationFrame(id)};
window.lobby={open:enter.onclick,btn:enter,bar};
})();
;
/* ---- part 3 ---- */
(()=>{
const B=[...SOL,...FLAT,[[480,420],[600,420],[600,505],[480,505]]].map(a=>a.map(v=>q(...v)));
B.push([[-15,-9],[15,-9],[15,-24],[-15,-24]].map(([x,z])=>[-46+x*Math.cos(-2.736)+z*Math.sin(-2.736),12-x*Math.sin(-2.736)+z*Math.cos(-2.736)]));
[-1,1].forEach(s=>B.push([[13,-9],[34,-9],[34,7],[13,7]].map(([x,z])=>[-46+s*x*Math.cos(-2.736)+z*Math.sin(-2.736),12-s*x*Math.sin(-2.736)+z*Math.cos(-2.736)])));
const inside=(x,z,a)=>a.reduce((c,[x1,z1],i)=>{const [x2,z2]=a[(i+1)%a.length];return (z1>z)!==(z2>z)&&x<(x2-x1)*(z-z1)/(z2-z1)+x1?!c:c},false);
const S0=2,key=(i,j)=>i+','+j,free=(i,j)=>i>=-100&&i<=97&&j>=-92&&j<=135&&!B.some(a=>[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([u,v])=>inside(i*S0+u,j*S0+v,a)));
function near(x,z){const i=Math.round(x/S0),j=Math.round(z/S0);for(let r=0;r<15;r++)for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++)if(free(i+u,j+v))return[i+u,j+v];return[i,j]}
function path(tx,tz){const s=near(wx,wz),g=near(tx,tz),prev={[key(...s)]:null},Q=[s];
for(let n=0;n<Q.length;n++){const[i,j]=Q[n];if(i===g[0]&&j===g[1])break;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const a=i+u,b=j+v,k=key(a,b);if(k in prev||!free(a,b)||(u&&v&&(!free(a,j)||!free(i,b))))continue;prev[k]=[i,j];Q.push([a,b])}}
if(!(key(...g)in prev))return null;const out=[];for(let c=g;c;c=prev[key(...c)])out.unshift([c[0]*S0,c[1]*S0]);return out}
const P=[['Main Building',-67,-4,'Darmiyan wala bara block.'],...['Admission Office','AI Lab','IT Lab'].map(n=>[n,-67,-4,'Inside the Main Building (approximate location).']),['Cafeteria',6,-76,'Near the gate, beside P Block.'],['Nursing & Pharmacy Block',84,20,'Nursing and Pharmacy block.'],['Civil Engineering Block',-17,125,'The solar-roof block below the ground.'],['Parking',-99,8,'Approximate location.'],['Staff Block',-72,105,'Beside the Civil Engineering Block.'],['Prayer Block',-104,94,'Prayer area.'],['P Block',-12,-55,'P Block.'],['Main Gate',-169,-144,'City University entrance.'],['Main Ground',46,113,'Sports field.']];
const add=(t,s,txt,par)=>{const e=document.createElement(t);e.style.cssText=s;if(txt)e.textContent=txt;par.appendChild(e);return e};
const w=add('div','margin:8px 0','',box);box.insertBefore(w,box.firstChild);
add('b','','Find a place',w);
const inp=add('input','width:100%;box-sizing:border-box;margin-top:4px;padding:6px','',w);inp.placeholder='Masalan: AI Lab';
const res=add('div','','',w),inf=add('small','display:block;margin-top:6px','',w);
const vl=add('label','display:block;font-size:12px','',w),vc=add('input','','',vl);vc.type='checkbox';vl.append(' Voice guidance');
let line=null,T=null;
const say=t=>{if(vc.checked&&window.speechSynthesis){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(t))}};
function stop(){clearInterval(T);if(line){S.remove(line);line=null}draw()}
function go([n,x,z,d]){stop();clearInterval(timer);const r=path(x,z);if(!r){inf.textContent='No route found';return}
let m=0;for(let i=1;i<r.length;i++)m+=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);
inf.textContent=n+': '+d+' Model par andazan '+Math.round(m)+' meter, '+Math.max(1,Math.round(m/75))+' minute.';
line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(r.map(([a,b])=>new THREE.Vector3(a,1,b))),new THREE.LineBasicMaterial({color:0xff1744}));S.add(line);
walk=true;[wx,wz]=r[0];let i=1,last='';say(n+' : walk this way');
T=timer=setInterval(()=>{if(!walk||i>=r.length){clearInterval(T);if(i>=r.length)say('Aap pohanch gaye');return}
const dx=r[i][0]-wx,dz=r[i][1]-wz,D=Math.hypot(dx,dz);if(D<.9){i++;return}
const nh=Math.atan2(dx,dz),t=Math.atan2(Math.sin(nh-hd),Math.cos(nh-hd)),turn=t>.6?'Bayein mudein':t<-.6?'Dayein mudein':'';if(turn&&turn!==last)say(turn);last=turn;
hd=nh;wx+=dx/D*.45;wz+=dz/D*.45;draw()},60)}
function list(){res.textContent='';const s=inp.value.trim().toLowerCase();if(!s)return;const f=P.filter(p=>p[0].toLowerCase().includes(s));if(!f.length)res.textContent='No place found';f.forEach(p=>{add('button','display:block;width:100%;height:auto;padding:6px;margin:4px 0 0;font-size:13px',p[0],res).onclick=()=>go(p)})}
inp.oninput=list;
add('button','width:100%;height:30px;margin:6px 0 0;font-size:12px','Raasta hatayein',w).onclick=()=>{clearInterval(timer);stop();inf.textContent=''};
const old=onkeydown;onkeydown=k=>{if(k.target.tagName!=='INPUT')old(k)};window.goTo=go;
})();
;
/* ---- part 4 ---- */
(()=>{
const legs=[av.children[2],av.children[3]];
legs.forEach(l=>{l.geometry.translate(0,-.6,0);l.position.y=1.3});
const arms=[-.8,.8].map(x=>{const g=new THREE.BoxGeometry(.28,1.3,.28);g.translate(0,-.55,0);const m=new THREE.Mesh(g,M(0xf0c39a));m.position.set(x,2.7,0);av.add(m);return m});
const pose=s=>{legs[0].rotation.x=s;legs[1].rotation.x=-s;arms[0].rotation.x=-s;arms[1].rotation.x=s};
let px=wx,pz=wz,phase=0,rest=0;const old=draw;
draw=function(){const d=Math.hypot(wx-px,wz-pz);px=wx;pz=wz;if(walk&&d>0){phase+=Math.min(d,1.5)*1.6;pose(Math.sin(phase)*.7);clearTimeout(rest);rest=setTimeout(()=>{pose(0);draw()},200)}old()};
const moves={'Walk forward':[.7,0],'Walk back':[-.7,0],'Turn left':[0,.07],'Turn right':[0,-.07]};
for(const[n,m]of Object.entries(moves)){const b=document.querySelector('[aria-label="'+n+'"]');let t=null;const end=()=>{clearInterval(t);t=null};
b.onclick=e=>{if(e.detail===0)step(...m)};b.style.touchAction='none';b.style.userSelect='none';
b.onpointerdown=e=>{end();b.setPointerCapture(e.pointerId);step(...m);t=setInterval(()=>step(...m),50);timer=null};
b.onpointerup=b.onpointercancel=b.onlostpointercapture=end;b.oncontextmenu=e=>e.preventDefault()}
})();
;
/* ---- part 5 ---- */
(()=>{
addEventListener('keydown',e=>{const k={KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'}[e.code];
if(!k||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT/.test(e.target.tagName))return;e.preventDefault();onkeydown({key:k,target:e.target,preventDefault(){}})});
const v=W.domElement;let s=null;
v.addEventListener('pointerdown',e=>s=[e.clientX,e.clientY]);
v.addEventListener('pointerup',e=>{if(!s||e.button!==0||Math.hypot(e.clientX-s[0],e.clientY-s[1])>6)return;
const b=v.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},C);
const t=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-.5),new THREE.Vector3());
if(t&&Math.abs(t.x)<195&&t.z>-175&&t.z<265)goTo(['Selected place',t.x,t.z,''])});
})();
