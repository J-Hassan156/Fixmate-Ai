/* dashboard map: real Leaflet map with complaint pins; drawn sample map in demo mode */
(()=>{const C={pending:"#FF9A00",in_progress:"#2EE6E6",resolved:"#4ADE80",rejected:"#F87171"};
let map,layer,fitted=false;
window.drawMap=(list,demo)=>{const box=document.getElementById("map");
if(demo){const at=[[330,170],[505,235],[420,300],[300,265]];
const pin=(c,i)=>{const[x,y]=at[i%4];return `<g transform="translate(${x} ${y})"><title>${esc(c.category)}: ${esc(c.building_name)}</title><ellipse rx="14" ry="5" fill="#000" opacity=".5"/><path d="M0 0C-6-14-17-20-17-32a17 17 0 0 1 34 0C17-20 6-14 0 0z" fill="${C[c.status]}"/><circle cy="-32" r="6" fill="#02070D"/></g>`};
const area="M260 120C330 60 390 130 450 100S560 130 560 185S620 260 540 300S470 390 400 345S270 370 260 300S190 190 260 120Z";
box.innerHTML=`<svg viewBox="0 0 800 440" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block" role="img" aria-label="Sample campus map">
<rect width="800" height="440" fill="#07131F"/><g fill="none" stroke="#1D3348" stroke-width="7" stroke-linecap="round"><path d="M-20 80C160 110 250 20 420 40S700 120 830 70M-20 330C120 300 200 420 380 400S640 330 830 380M120-20C150 120 60 260 150 460M640-20C590 130 720 250 660 460"/><path stroke-width="3" d="M0 190L190 210M560 190L800 210M400 0L430 100M380 350L360 440M150 100L260 150M600 300L740 440"/></g>
<path d="${area}" fill="#34D39944" stroke="#2EE6E6" stroke-width="5" style="filter:drop-shadow(0 0 10px #2EE6E6)"/>
<g fill="none" stroke="#A7F3D0" stroke-opacity=".3">${[.8,.6,.4,.2].map(k=>`<path d="${area}" transform="translate(${400*(1-k)} ${225*(1-k)}) scale(${k})" vector-effect="non-scaling-stroke"/>`).join("")}</g>
${list.map(pin).join("")}</svg>`;return}
if(!window.L){box.textContent="Map could not load. Check your internet connection.";return}
if(!map){map=L.map(box).setView([34.0151,71.5249],11);L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap contributors"}).addTo(map);layer=L.layerGroup().addTo(map)}
layer.clearLayers();const pts=[];
list.forEach(c=>{if(c.latitude==null)return;const p=[c.latitude,c.longitude];pts.push(p);L.circleMarker(p,{radius:10,color:"#fff",weight:2,fillColor:C[c.status],fillOpacity:1}).bindPopup(`<b>${esc(c.category)}</b><br>${esc(c.description)}`).addTo(layer)});
if(pts.length&&!fitted){map.fitBounds(pts,{maxZoom:18,padding:[40,40]});fitted=true}}})();
