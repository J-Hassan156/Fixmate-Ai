/* ---- part 6 ---- */
(()=>{
function tex(base,dots,rep){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,256,256);
for(let i=0;i<2600;i++){g.fillStyle=dots[i%dots.length];g.fillRect(Math.random()*256,Math.random()*256,3,3)}
const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);return new THREE.MeshLambertMaterial({map:t,side:2})}
const grass=tex('#6cae4f',['#78bc58','#629f47','#84c463'],1/18),field=tex('#7a9c55',['#88aa60','#6d8d4b'],1/22),pave=tex('#cfc6b4',['#d9d1c0','#c2b8a4'],1/12),road=tex('#5b616b',['#666c76','#515761'],1/10),solar=tex('#2b4f86',['#35609f','#24436f'],1/6);
const swap={0x4c8f45:grass,0x668a52:grass,0x56704a:field,0x9a968e:pave,0x8f887c:pave,0x50545a:road,0x34527a:solar};
const leaves=[0x2f8f46,0x3fa352,0x257a3c,0x55ad4a].map(M),trunk=M(0x7a5232),ball=new THREE.IcosahedronGeometry(2.3,1),stem=new THREE.CylinderGeometry(.3,.45,2.4,6);
const all=[];S.traverse(o=>{if(o.isMesh&&!av.children.includes(o))all.push(o)});let n=0;
all.forEach(o=>{const c=o.material.color&&o.material.color.getHex(),type=o.geometry.type;
if(type==='ConeGeometry'&&c===0x1f5a32){o.geometry=ball;o.material=leaves[n++%4];o.position.y=3.6;o.scale.setScalar(.85+(n%5)*.08);const s=new THREE.Mesh(stem,trunk);s.position.set(o.position.x,1.2,o.position.z);S.add(s)}
else if(type==='ExtrudeGeometry'&&swap[c])o.material=swap[c];
else if(c===0x96938c)o.material=M(0xe9ddc6);else if(c===0x2456a0)o.material=M(0x3b7fc4);else if(c===0xa9674f)o.material=M(0xc9705a);
o.castShadow=type!=='ExtrudeGeometry'||o.geometry.parameters.options.depth>2;o.receiveShadow=true});
W.shadowMap.enabled=true;W.shadowMap.type=THREE.PCFSoftShadowMap;d.castShadow=true;d.position.set(140,220,120);
Object.assign(d.shadow.camera,{left:-290,right:290,top:290,bottom:-290,near:10,far:800});d.shadow.mapSize.set(2048,2048);d.shadow.bias=-.002;d.color.set(0xfff1d6);d.intensity=.55;
document.body.style.background='linear-gradient(#7fbdf0,#e8f4fc)';
const G=new THREE.Group(),gp=q(118,60);G.position.set(gp[0],0,gp[1]);G.rotation.y=.415;S.add(G);
const B=(w,hh,dd,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,hh,dd),M(c));m.position.set(x,y,z);m.castShadow=true;G.add(m)};
[-8,8].forEach(x=>{B(2.6,9,2.6,0xf3ead8,x,4.5,0);B(3.2,.8,3.2,0xb5402f,x,9.4,0);B(9,2.6,.8,0xd9b99b,x*1.8,1.3,0)});
B(19,2.6,1.8,0xb5402f,0,10.6,0);for(let x=-6;x<=6;x+=1.2)B(.25,3.6,.25,0x22303f,x,1.9,0);
B(4,3.6,4,0xf3ead8,13,1.8,4);B(4.8,.5,4.8,0xb5402f,13,3.85,4);
const c=document.createElement('canvas');c.width=768;c.height=96;const g=c.getContext('2d');g.fillStyle='#fff';g.font='bold 56px serif';g.textAlign='center';g.fillText('CITY UNIVERSITY',384,68);
[-1,1].forEach(s=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(17,2.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true}));m.position.set(0,10.6,s*.95);if(s<0)m.rotation.y=Math.PI;G.add(m)});
S.children.filter(o=>o.isMesh&&o.material.color&&o.material.color.getHex()===0xc0392b).forEach(o=>S.remove(o));
draw();
})();
;
/* ---- part 7 ---- */
(()=>{
const add=(g,c,x,y,z,par=av)=>{const m=new THREE.Mesh(g,M(c));m.position.set(x,y,z);m.castShadow=true;par.add(m);return m};
const ball=(r)=>new THREE.SphereGeometry(r,16,12),box=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
const head=av.children[1];head.scale.setScalar(1.35);head.position.y=3.6;
add(new THREE.SphereGeometry(.8,16,10,0,7,0,1.15),0x3a2416,0,3.68,-.04);
add(box(.9,.16,.5),0x3a2416,0,4.08,.48).rotation.z=.12;
[-.26,.26].forEach(x=>{add(ball(.14),0xffffff,x,3.66,.66);add(ball(.08),0x222222,x,3.65,.78);add(ball(.11),0xff9c9c,x*1.7,3.38,.61)});
add(new THREE.TorusGeometry(.2,.04,6,12,Math.PI),0xb03a3a,0,3.36,.72).rotation.z=Math.PI;
add(box(1.25,1.5,.6),0x1f6fd1,0,2.15,-.82);add(box(1,.5,.2),0xffb020,0,1.7,-1.18);
[-.4,.4].forEach(x=>add(box(.16,1.4,.12),0x164f99,x,2.3,.6));
const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,128);g.fillStyle='#14233c';g.textAlign='center';g.font='bold 56px sans-serif';g.fillText('CITY',128,58);g.fillText('UNI',128,112);
const t=new THREE.Mesh(new THREE.PlaneGeometry(1.05,.65),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));t.position.set(0,2.42,-1.13);t.rotation.y=Math.PI;av.add(t);
const fb=new THREE.Group();fb.position.set(1.15,.55,.7);av.add(fb);add(ball(.55),0xffffff,0,0,0,fb);
[[0,0,1],[0,1,0],[1,0,0],[0,0,-1],[-1,0,0]].forEach(v=>add(ball(.17),0x222222,v[0]*.45,v[1]*.45,v[2]*.45,fb));
let front=false,px=wx,pz=wz;const old=draw;
draw=function(){fb.rotation.x+=Math.min(Math.hypot(wx-px,wz-pz),2)*1.6;px=wx;pz=wz;old();if(walk&&front){C.position.set(wx+Math.sin(hd)*9,5,wz+Math.cos(hd)*9);C.lookAt(wx,3,wz);W.render(S,C)}};
const b=btn('😊','Show face',()=>{front=!front;walk=true;draw()});b.title='View face';
draw();
})();
;
/* ---- part 8 ---- */
(()=>{
while(av.children.length)av.remove(av.children[0]);
const add=(g,c,x,y,z,par=av)=>{const m=new THREE.Mesh(g,M(c));m.position.set(x,y,z);m.castShadow=true;par.add(m);return m};
const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cyl=(a,b,l)=>new THREE.CylinderGeometry(a,b,l,14),ball=r=>new THREE.SphereGeometry(r,18,14);
const limb=(x,y)=>{const g=new THREE.Group();g.position.set(x,y,0);av.add(g);return g};
const legs=[-.3,.3].map(x=>{const g=limb(x,2.4);add(cyl(.24,.19,2),0x2b3a55,0,-1,0,g);add(box(.42,.28,.75),0xffffff,0,-2.06,.14,g);add(box(.44,.08,.77),0xd9342b,0,-2.19,.14,g);return g});
add(cyl(.62,.5,1.7),0x1c2f57,0,3.2,0);add(box(.36,1.1,.1),0xffffff,0,3.5,.55);add(box(.12,.75,.08),0xb02a37,0,3.45,.62);add(cyl(.18,.18,.25),0xf0c39a,0,4.15,0);
const arms=[-.82,.82].map(x=>{const g=limb(x,3.9);add(cyl(.2,.16,1.35),0x1c2f57,0,-.65,0,g);add(ball(.2),0xf0c39a,0,-1.48,0,g);g.rotation.z=x*.14;return g});
add(ball(.66),0xf0c39a,0,4.85,0);add(new THREE.SphereGeometry(.71,18,10,0,7,0,1.2),0x2a1a10,0,4.9,-.05);add(box(.8,.18,.35),0x2a1a10,0,5.38,.42).rotation.z=.12;
[-.23,.23].forEach(x=>{add(ball(.11),0xffffff,x,4.86,.57);add(ball(.065),0x1b1b1b,x,4.86,.66);add(box(.24,.05,.05),0x2a1a10,x,5.05,.64)});
add(ball(.08),0xe5ad84,0,4.7,.66);add(new THREE.TorusGeometry(.17,.03,6,12,Math.PI),0xa8323a,0,4.56,.6).rotation.z=Math.PI;
add(box(.85,1.05,.38),0x1f8a9c,0,3.2,-.72);add(box(.65,.35,.12),0x14606d,0,2.9,-.97);
[-.34,.34].forEach(x=>add(box(.12,1.2,.08),0x14606d,x,3.45,.57));
const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,96);g.fillStyle='#14233c';g.textAlign='center';g.font='bold 48px sans-serif';g.fillText('CITY UNI',128,64);
const t=new THREE.Mesh(new THREE.PlaneGeometry(.72,.3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));t.position.set(0,3.42,-.92);t.rotation.y=Math.PI;av.add(t);
let px=wx,pz=wz,phase=0,rest=0;const old=draw,pose=s=>{legs[0].rotation.x=s;legs[1].rotation.x=-s;arms[0].rotation.x=-s;arms[1].rotation.x=s};
draw=function(){const d=Math.hypot(wx-px,wz-pz);px=wx;pz=wz;if(walk&&d>0){phase+=Math.min(d,1.5)*2.8;pose(Math.sin(phase)*.55);clearTimeout(rest);rest=setTimeout(()=>{pose(0);draw()},200)}old()};
draw();
})();
;
/* ---- part 9 ---- */
(()=>{
av.scale.setScalar(.38);
const tags=S.children.filter(o=>o.isSprite).map(o=>[o,o.scale.clone()]);
const old=draw;
draw=function(){tags.forEach(([o,s])=>o.scale.copy(s).multiplyScalar(walk?.3:1));old();if(walk){
const front=(C.position.x-wx)*Math.sin(hd)+(C.position.z-wz)*Math.cos(hd)>0,k=front?4:-6;
C.position.set(wx+Math.sin(hd)*k,front?2.4:3.2,wz+Math.cos(hd)*k);C.lookAt(wx,front?1.8:2.2,wz);W.render(S,C)}};
draw();
})();
