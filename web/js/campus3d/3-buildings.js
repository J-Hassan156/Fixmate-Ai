/* ---- part 10 ---- */
(()=>{
const G=new THREE.Group();G.position.set(-46,0,12);G.rotation.y=-2.736;S.add(G);
const add=(g,c,x,y,z,par=G)=>{const m=new THREE.Mesh(g,M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;par.add(m);return m};
const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
[0,1,2,3,4].forEach(i=>{const r=14-i*1.6;add(new THREE.CylinderGeometry(r,r,.35,48,1,false,Math.PI/2,Math.PI),i%2?0xbfbab0:0xf4f1ea,0,.35+i*.35,-9)});
const path=add(new THREE.RingGeometry(15,19,48,1,0,Math.PI),0xc9c3b6,0,.62,-9);path.rotation.x=-Math.PI/2;
add(box(12,9,.3),0x14324f,0,6,-9.2);for(let x=-6;x<=6;x+=2)add(box(.15,9,.1),0xaecbe0,x,6,-9.4);for(let y=3;y<=10;y+=2.2)add(box(12,.15,.1),0xaecbe0,0,y,-9.4);
[0x1f9bb4,0xd9342b,0x14324f,0xffb020].forEach((c,i)=>add(box(2.2,4.5,.15),c,-17-i*2.2,2.6,-9.35));
const bench=(x,z,ry,par)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;par.add(g);add(box(3,.2,.9),0x9b6a3c,0,1,0,g);add(box(3,.8,.18),0x9b6a3c,0,1.55,-.4,g);[-1.2,1.2].forEach(a=>add(box(.2,.9,.7),0x33373d,a,.55,0,g))};
[-18,-24,-30].forEach(x=>{add(new THREE.CylinderGeometry(.4,.6,4,8),0x7a5232,x,2,-19);add(new THREE.IcosahedronGeometry(3.4,1),0x2f8f46,x,5.6,-19);bench(x,-22,Math.PI,G)});
[[720,585],[750,565],[790,540],[840,515]].forEach(v=>{const p=q(...v);bench(p[0]+1,p[1]+4,0,S)});
const kurta=[0xffffff,0x8fa9c4,0x8a8f99,0xd8cfa8,0x2b2b33];let n=0;
const person=(x,z,sit)=>{const c=kurta[n++%5],y=sit?.5:1.5;add(new THREE.CylinderGeometry(.35,sit?.65:.35,sit?.9:1.5,8),c,x,y+.3,z,S);add(new THREE.SphereGeometry(.34,10,8),0xd9a57c,x,y+(sit?1.05:1.4),z,S)};
[[-22,64],[-10,66],[2,70],[-18,76],[-4,80],[10,84],[-12,90]].forEach(([x,z],i)=>{for(let k=0;k<3+i%2;k++){const t=k*6.28/(3+i%2);person(x+Math.cos(t)*1.3,z+Math.sin(t)*1.3,true)}});
[[-28,62],[-26,70],[6,62],[14,74]].forEach(v=>person(...v,false));
draw();
})();
;
/* ---- part 11 ---- */
(()=>{
const G=new THREE.Group();G.position.set(6.5,0,-93.5);G.rotation.y=-.536;S.add(G);
const add=(w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;G.add(m);return m};
add(20,.2,32,0xf3d9d6,-10.2,.6,0);add(20,.2,32,0xd6e4f3,10.2,.6,0);
const chair=(x,z,s)=>{add(.9,.15,.9,0x2f3b4c,x,1.25,z);add(.9,.9,.12,0x2f3b4c,x,1.75,z+s*.4);add(.18,.55,.18,0x444444,x,.95,z)};
[-1,1].forEach(side=>{let n=0;[-4,1.5,7,12.5].forEach(z=>[4,10,16].forEach(x=>{const cx=x*side;add(2.6,.15,1.8,0xa9743f,cx,1.7,z);add(.25,1,.25,0x444444,cx,1.15,z);
[[-.7,-1],[.7,-1],[-.7,1],[.7,1]].forEach(([a,s])=>{if(n++<48)chair(cx+a,z+s*1.5,s)})}))});
const sign=(t,c,w,x,y,z)=>{const cv=document.createElement('canvas');cv.width=512;cv.height=96;const g=cv.getContext('2d');g.fillStyle=c;g.fillRect(0,0,512,96);g.fillStyle='#fff';g.font='bold 54px sans-serif';g.textAlign='center';g.fillText(t,256,66);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*96/512),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:2}));m.position.set(x,y,z);G.add(m)};
[['CHAI','#8a5a2b',-10.5],['KHANA','#b5402f',-3.5],['JUICE','#2e8b57',3.5],['SNACKS','#1f6fd1',10.5]].forEach(([t,c,x])=>{add(5,1.8,2,0xf1ede4,x,1.6,-13);[-2.3,2.3].forEach(s=>add(.2,4,.2,0x444444,x+s,2.7,-12.2));add(5.6,.3,3,parseInt(c.slice(1),16),x,4.8,-13);sign(t,c,4.6,x,4.2,-11.4)});
[[-7.6,'FEMALE','#b0456b'],[7.6,'MALE','#2456a0']].forEach(([x,t,c])=>{[-3,3].forEach(s=>add(.2,3.6,.2,0x444444,x+s,2.4,15.6));sign(t,c,7,x,4.4,15.6)});
sign('CAFETERIA','#14233c',14,0,6.6,-15);sign('CUSIT CAFE','#b5402f',24,0,8.6,16);[-12.3,12.3].forEach(x=>add(.5,11,.5,0x333333,x,5.5,16));[-6.5,6.5].forEach(x=>add(.25,6,.25,0x444444,x,3.6,-15.1));
add(.3,1.2,26,0xe8e2d0,0,1.3,1);
draw();
})();
;
/* ---- part 12 ---- */
(()=>{
const G=new THREE.Group();G.position.set(6.5,0,-93.5);G.rotation.y=-.536;S.add(G);
const add=(g,c,x,y,z,par=G)=>{const m=new THREE.Mesh(g,M(c));m.position.set(x,y,z);m.castShadow=true;par.add(m);return m};
const cyl=(a,b,l)=>new THREE.CylinderGeometry(a,b,l,14),box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),ball=r=>new THREE.SphereGeometry(r,12,10);
const arms=[],steam=[];
[[-10.5,0x8a5a2b],[-3.5,0xb5402f],[3.5,0x2e8b57],[10.5,0x1f6fd1]].forEach(([x,c],i)=>{
add(cyl(.55,.65,2.6),0xffffff,x,2,-14.6);add(box(.8,1.3,.1),c,x,2.3,-14);add(ball(.5),0xd9a57c,x,3.8,-14.6);add(cyl(.55,.4,.8),0xffffff,x,4.45,-14.6);
[-1,1].forEach(s=>{const a=new THREE.Group();a.position.set(x+s*.7,3.1,-14.5);G.add(a);add(box(.25,.25,1.4),0xffffff,0,-.2,.65,a);add(ball(.18),0xd9a57c,0,-.2,1.4,a);arms.push(a)});
if(i===0){add(ball(.55),0xb8bcc2,x,3,-13);add(box(.7,.15,.2),0xb8bcc2,x+.65,3.1,-13);[-1.6,-1].forEach(d=>add(cyl(.22,.18,.45),0xffffff,x+d,2.75,-12.5))}
if(i===1){add(cyl(.8,.7,.8),0x777d85,x,2.9,-13);add(cyl(.65,.65,.1),0xe0a030,x,3.32,-13)}
if(i===2){add(cyl(.35,.45,1),0xffa520,x,3,-13);[[-1.5,0xff8c00],[-1,0xe23b2e],[1.2,0xf5d300],[1.7,0x6cbf3c]].forEach(([d,f])=>add(ball(.28),f,x+d,2.8,-12.6))}
if(i===3){add(cyl(.95,.75,.3),0x2b2b2b,x,2.65,-13);[-.4,0,.4].forEach(d=>add(cyl(.25,.25,.15),0xd9922e,x+d,2.87,-13+Math.abs(d)*.5))}
if(i!==2)[0,1,2].forEach(k=>{const m=add(ball(.2),0xffffff,x,3.6,-13);m.castShadow=false;m.userData={x,k};steam.push(m)})});
let t=0;setInterval(()=>{if(document.hidden||(walk?Math.hypot(wx-6,wz+93)>60:r>220))return;t+=.15;
arms.forEach((a,i)=>a.rotation.x=Math.sin(t*5+i*1.7)*.25);
steam.forEach(m=>{const f=(t*.7+m.userData.k/3)%1;m.position.set(m.userData.x+Math.sin(t*3+m.userData.k)*.25,3.6+f*1.8,-13);m.scale.setScalar(1-f*.8)});draw()},150);
draw();
})();
;
/* ---- part 13 ---- */
(()=>{
const G=new THREE.Group();G.position.set(6.5,0,-93.5);G.rotation.y=-.536;S.add(G);
const add=(g,c,x,y,z,par)=>{const m=new THREE.Mesh(g,M(c));m.position.set(x,y,z);m.castShadow=true;par.add(m);return m};
const box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cyl=(a,b,l)=>new THREE.CylinderGeometry(a,b,l,12),ball=r=>new THREE.SphereGeometry(r,12,10);
function student(shirt,sit,scarf){const g=new THREE.Group();G.add(g);
const hip=sit?1.5:1.7;
const legs=[-.25,.25].map(x=>{const l=new THREE.Group();l.position.set(x,hip,0);g.add(l);if(sit){add(box(.3,.3,.9),0x2b3a55,0,0,.45,l);add(box(.28,1,.28),0x2b3a55,0,-.5,.85,l)}else add(box(.3,1.6,.3),0x2b3a55,0,-.8,0,l);return l});
add(cyl(.45,.4,1.4),shirt,0,hip+.7,0,g);add(ball(.45),0xd9a57c,0,hip+1.8,0,g);add(ball(.48),scarf||0x2a1a10,0,hip+1.95,-.12,g);
const arm=new THREE.Group();arm.position.set(.6,hip+1.2,0);g.add(arm);add(box(.2,.2,1),shirt,0,-.2,.45,arm);add(ball(.15),0xd9a57c,0,-.2,1,arm);
add(box(.2,1.1,.2),shirt,-.6,hip+.65,0,g);return{g,arm,legs}}
const tray=par=>{const t=new THREE.Group();par.add(t);add(box(1.2,.1,.8),0x8a5a2b,0,0,0,t);add(cyl(.3,.25,.12),0xffffff,-.2,.12,0,t);add(ball(.22),0xe0a030,-.2,.25,0,t);add(cyl(.15,.12,.35),0x6fc3df,.35,.22,0,t);return t};
const eater=student(0x1c2f57,true);eater.g.position.set(3.3,0,-5.4);tray(G).position.set(3.5,1.85,-4.1);
const buyer=student(0x2e8b57,false);buyer.g.position.set(3.5,0,-10.6);buyer.g.rotation.y=Math.PI;
const note=add(box(.45,.04,.25),0x39a845,0,-.05,1.15,buyer.arm),bag=tray(buyer.arm);bag.position.set(0,-.1,1.3);
const girl=student(0x8e3b76,false,0x222233),gt=tray(girl.g);gt.position.set(0,2.8,.9);
let t=0;setInterval(()=>{if(document.hidden||(walk?Math.hypot(wx-6,wz+93)>60:r>220))return;t+=.15;
eater.arm.rotation.x=-Math.max(0,Math.sin(t*2.5))*1.1;
const paying=t%6<3;note.visible=paying;bag.visible=!paying;buyer.arm.rotation.x=Math.sin(t*3)*.12;
const c=(t%14)/14,going=c<.5,f=going?c*2:2-c*2;
girl.g.position.set(-7,0,-10.6+f*6.6);girl.g.rotation.y=going?0:Math.PI;gt.visible=going;
girl.legs[0].rotation.x=Math.sin(t*6)*.5;girl.legs[1].rotation.x=-Math.sin(t*6)*.5},150);
girl.g.position.set(-7,0,-7);draw();
})();
