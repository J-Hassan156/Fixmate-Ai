(()=>{const g=i=>document.getElementById(i);
if(sessionStorage.getItem("fm_tok")){const a=document.createElement("a");a.href="dashboard.html";a.textContent="Dashboard";a.className="btn";a.style.cssText="display:grid;place-items:center;text-decoration:none";g("top").appendChild(a)}
const box=document.createElement("div");
[["Water leak","Plumbing"],["Light or fan not working","Electrical"],["No internet","IT & Network"],["Broken furniture","Furniture"],["Area needs cleaning","Cleanliness"],["Classroom problem, room no: ","Other"]].forEach(([t,c])=>{const b=document.createElement("button");b.type="button";b.className="chip";b.innerHTML=icon(c)+" "+t;
b.onclick=()=>{g("rc").value=c;g("rc").dispatchEvent(new Event("change"));g("rd").value=t;g("rd").dispatchEvent(new Event("input"))};box.appendChild(b)});
g("rd").before(box);
const h=location.hash.match(/^#report=(.+)/);if(h&&sessionStorage.getItem("fm_tok"))addEventListener("load",()=>{g("rb").click();setTimeout(()=>{g("rc").value=decodeURIComponent(h[1]);g("rc").dispatchEvent(new Event("change"))},500)})})();
