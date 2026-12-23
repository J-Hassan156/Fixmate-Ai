const CAT={"Electrical":["#F59E0B","M13 2 4 14h7l-1 8 9-12h-7z"],
"Plumbing":["#0EA5E9","M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"],
"HVAC":["#06B6D4","M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"],
"IT & Network":["#6366F1","M2 9a15 15 0 0 1 20 0M5 13a10 10 0 0 1 14 0M8.5 16.5a5 5 0 0 1 7 0M12 20h.01"],
"Furniture":["#B45309","M7 3v10h11M7 13v8M18 13v8"],
"Cleanliness":["#10B981","M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"],
"Security":["#EF4444","M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6z"],
"Other":["#64748B","M5 12h.01M12 12h.01M19 12h.01"]};
const icon=k=>{const[c,d]=CAT[k]||CAT.Other;return `<span class="ic" style="background:${c}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></span>`};
document.head.insertAdjacentHTML("beforeend",`<style>.ic{display:inline-grid;place-items:center;width:44px;height:44px;border-radius:12px;flex:none}.ic svg{width:24px;height:24px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}</style>`);

/* welcome message + entrance animations */
document.head.insertAdjacentHTML("beforeend",`<style>
@media(prefers-reduced-motion:no-preference){
@keyframes up{from{opacity:0;transform:translateY(24px)}}@keyframes hi{0%,100%{opacity:0;transform:translate(-50%,-30px)}10%,88%{opacity:1;transform:translate(-50%,0)}}
@keyframes wave{25%{transform:rotate(18deg)}75%{transform:rotate(-12deg)}}@keyframes drop{from{opacity:0;transform:translateY(-14px) scale(.8)}}
.wel section>*,.wel .stage{animation:up .6s ease backwards}.wel section>:nth-child(2){animation-delay:.1s}.wel section>:nth-child(3){animation-delay:.2s}.wel section>:nth-child(4){animation-delay:.3s}.wel section>:nth-child(5){animation-delay:.4s}.wel .stage{animation-delay:.3s}
.intro .card,.intro .hero,.intro section,.intro .row{animation:up .6s ease backwards}.intro .card:nth-child(2){animation-delay:.08s}.intro .card:nth-child(3){animation-delay:.16s}.intro .card:nth-child(4){animation-delay:.24s}.intro .ic{animation:drop .5s .35s ease backwards}
.hello{animation:hi 4s ease forwards}.hello em{display:inline-block;animation:wave .6s .4s 3}
.btn,.card,.pick a,.chip{transition:transform .15s,box-shadow .15s}.btn:hover,.card:hover,.pick a:hover,.chip:hover{transform:translateY(-3px)}}
.hello{position:fixed;z-index:4000;top:18px;left:50%;transform:translate(-50%,0);background:#062440;color:#fff;border-bottom:4px solid #FF9A00;border-radius:16px;padding:14px 24px;font:700 17px Montserrat,system-ui,sans-serif;box-shadow:0 12px 30px #06244055;pointer-events:none;width:max-content;max-width:90vw;text-align:center}
.hello em{font-style:normal;margin-right:8px}</style>`);
(()=>{let u=null;try{u=JSON.parse(sessionStorage.getItem("fm_user")||"null")}catch{}
const demo=new URLSearchParams(location.search).get("demo");
if(!u&&demo===null)return;
if(u&&sessionStorage.getItem("fm_hello"))return;
if(u)sessionStorage.setItem("fm_hello","1");
const d=document.createElement("div");d.className="hello";d.setAttribute("role","status");d.innerHTML="<em>👋</em>";
d.append("Welcome"+(u&&u.full_name?", "+u.full_name:"")+"! Good to see you.");document.body.appendChild(d);setTimeout(()=>d.remove(),4000)})();
document.body.classList.add("intro");setTimeout(()=>document.body.classList.remove("intro"),2500);

/* very dark theme + logo popup */
document.head.insertAdjacentHTML("beforeend",`<style>
:root{--bg:#02070D;--card:#08121C;--bd:#15283A;--mu:#8CA3B8;--tx:#D5E2EE;--hd:#fff;--n1:#0F2030}
body{background:#02070D!important;color:#D5E2EE}.app,.top{--bg:#02070D!important;--card:#08121C!important;--bd:#15283A!important;--n1:#0F2030!important;--hd:#fff!important;--tx:#D5E2EE!important}
.top,header{background:#02070D!important;color:#fff!important}.app,.rail,#map{background:#02070D!important}
section,.tile,.row,.pick a,.vp,.lp,.det,.empty{background:#08121C!important;color:#D5E2EE!important;border-color:#15283A!important}
.wel{background:#02070D!important}h1,h2,h3{color:#fff}header a{color:#2EE6E6!important}.ring span{background:#08121C}.ring b{color:#fff}
.row button,.row select,select,input,textarea,.chip,.top .btn:not(.c),.det .btn:not(.p){background:#0F2030!important;color:#fff!important;border-color:#24435C!important}
.staff [data-s=in_progress]{background:#007C83!important}.staff [data-s=resolved]{background:#16743F!important}.pill{color:#fff}
header img{height:52px!important}
.splash{position:fixed;inset:0;z-index:5000;display:grid;place-items:center;background:#02070D;pointer-events:none;animation:gone .5s 1.8s forwards}
.splash img{width:min(560px,88vw);padding:50px;box-sizing:border-box;background:radial-gradient(closest-side,#fff 62%,#ffffffc0 78%,transparent);animation:pop .8s cubic-bezier(.2,1.6,.4,1) both}
@keyframes pop{from{transform:scale(.3);opacity:0}}@keyframes gone{to{opacity:0;visibility:hidden}}
@media(prefers-reduced-motion:reduce){.splash{display:none}}</style>`);
if(!sessionStorage.getItem("fm_splash")){sessionStorage.setItem("fm_splash","1");
document.body.insertAdjacentHTML("beforeend",'<div class="splash" aria-hidden="true"><img src="assets/fixmate-logo.png" alt=""></div>');setTimeout(()=>document.querySelector(".splash")?.remove(),2500)}

/* flat pin logo: no glow or backing needed on dark */
document.head.insertAdjacentHTML("beforeend",`<style>.top img.fm,header img.fm,.wel img.fm,.splash img{background:none!important;filter:none!important;padding:0!important;border-radius:0!important}
.top img.fm,header img.fm{height:52px!important;width:auto!important}.wel img.fm{width:min(340px,100%)!important}.side header img.fm{display:none}</style>`);
