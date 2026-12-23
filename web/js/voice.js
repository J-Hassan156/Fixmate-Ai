(()=>{
const R=window.SpeechRecognition||window.webkitSpeechRecognition,g=i=>document.getElementById(i);
document.head.insertAdjacentHTML("beforeend",`<style>.vb{position:fixed;z-index:2500;right:20px;bottom:90px;width:64px;height:64px;border-radius:50%;border:0;background:#2EE6E6;cursor:pointer;box-shadow:0 8px 24px #0006}.vb svg{width:30px;height:30px;fill:none;stroke:#062440;stroke-width:2;stroke-linecap:round}
.vp{position:fixed;z-index:2500;right:20px;bottom:166px;width:min(300px,85vw);background:#fff;color:#062440;border-radius:16px;border-top:5px solid #00ADB5;padding:14px;box-shadow:0 12px 30px #0004}.vp button,.vp select{font:inherit;margin-top:8px;padding:6px 10px}
@media(prefers-reduced-motion:no-preference){.vb.on{animation:pulse 1s infinite}@keyframes pulse{50%{box-shadow:0 0 0 16px #ff9a0033}}}</style>`);
document.body.insertAdjacentHTML("beforeend",`<div class="vp" hidden><div aria-live="polite">Press the mic and tell me the problem.</div><select aria-label="Voice language"><option value="en-US">English</option><option value="ur-PK">اردو</option></select> <button type="button" hidden>Fill report</button></div><button type="button" class="vb" aria-label="Talk to the assistant"><svg viewBox="0 0 24 24"><path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>`);
const mic=document.querySelector(".vb"),box=document.querySelector(".vp"),out=box.querySelector("div"),lang=box.querySelector("select"),go=box.querySelector("button");
let rec,last;
const say=t=>{out.textContent=t;if(window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=lang.value;speechSynthesis.speak(u)}};
async function ask(text){out.textContent="Thinking…";go.hidden=true;
const r=await fetch("/api/assistant",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+sessionStorage.getItem("fm_tok")},body:JSON.stringify({description:text.length<10?text.padEnd(10,"."):text})}).catch(()=>null);
if(!r||!r.ok)return say("Sorry, I could not reach the assistant.");
const a=await r.json();last={...a,text};say(a.reply);go.hidden=!a.report}
mic.onclick=()=>{box.hidden=false;
if(!sessionStorage.getItem("fm_tok"))return say("Please sign in first.");
if(!R)return say("Voice input is not supported in this browser. Try Chrome.");
if(rec)return rec.stop();
speechSynthesis.cancel();rec=new R();rec.lang=lang.value;mic.classList.add("on");out.textContent="Listening…";
rec.onresult=e=>ask(e.results[0][0].transcript);
rec.onerror=()=>out.textContent="I could not hear you. Check microphone permission.";
rec.onend=()=>{mic.classList.remove("on");rec=null};rec.start()};
go.onclick=()=>{if(!g("rb")){sessionStorage.setItem("fm_say",last.text);location.href="index.html#report="+encodeURIComponent(last.category);return}
g("rb").click();fill(last.category,last.text);box.hidden=true};
function fill(c,t){g("rc").value=c;g("rc").dispatchEvent(new Event("change"));g("rd").value=t;g("rd").dispatchEvent(new Event("input"))}
const saved=sessionStorage.getItem("fm_say"),h=location.hash.match(/^#report=(.+)/);
if(g("rd")&&saved&&h){sessionStorage.removeItem("fm_say");addEventListener("load",()=>setTimeout(()=>fill(decodeURIComponent(h[1]),saved),900))}
})();
