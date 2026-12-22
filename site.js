(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const rm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const hd=$(".hd");addEventListener("scroll",()=>hd.classList.toggle("sc",scrollY>20),{passive:true});
$(".mb").addEventListener("click",e=>{const o=document.body.classList.toggle("nav");e.currentTarget.setAttribute("aria-expanded",o)});
$("nav").addEventListener("click",e=>{if(e.target.closest("a")){document.body.classList.remove("nav");$(".mb").setAttribute("aria-expanded","false")}});
/* glass highlight + 3D tilt */
addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;const t=e.target;if(!t.closest)return;
const g=t.closest(".glass");if(g){const r=g.getBoundingClientRect();g.style.setProperty("--mx",e.clientX-r.left+"px");g.style.setProperty("--my",e.clientY-r.top+"px")}
const c=!rm&&t.closest(".card,.lcard,.hc");if(c){const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.setProperty("--ry",x*9+"deg");c.style.setProperty("--rx",-y*9+"deg")}
const h=$(".hero");if(h&&!rm){const r=h.getBoundingClientRect(),st=$(".stage");if(st&&e.clientY>r.top&&e.clientY<r.bottom){st.style.setProperty("--sry",((e.clientX/innerWidth)-.5)*22+"deg");st.style.setProperty("--srx",-((e.clientY-r.top)/r.height-.5)*16+"deg")}}},{passive:true});
document.addEventListener("pointerout",e=>{const c=e.target.closest&&e.target.closest(".card,.lcard,.hc");if(c&&!c.contains(e.relatedTarget)){c.style.setProperty("--rx","0deg");c.style.setProperty("--ry","0deg")}});
/* parallax */
const bgs=$$(".bgs");let tk=0;const par=()=>{tk=0;const y=scrollY;bgs.forEach(b=>{b.style.transform=`translate3d(0,${y*.3}px,0) scale(1.08)`});};
if(!rm)addEventListener("scroll",()=>{if(!tk)tk=requestAnimationFrame(par)},{passive:true});par();
/* slideshow */
$$("[data-bgs]").forEach(b=>{const im=$$("img",b);if(im.length<2||rm)return;let i=0;setInterval(()=>{im[i].classList.remove("on");i=(i+1)%im.length;im[i].classList.add("on")},6500)});
/* reveal + counters */
const count=el=>{const t=el.dataset.count,n=parseFloat(t.replace(/,/g,"")),sf=t.replace(/[0-9.,]/g,"");if(isNaN(n)||rm)return;let st=null;const f=ts=>{st=st||ts;const p=Math.min((ts-st)/1400,1);el.textContent=Math.round(n*p).toLocaleString("en-US")+sf;if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add("in");if(x.target.dataset.count)count(x.target);io.unobserve(x.target)}}),{threshold:.1});
$$(".reveal,[data-count]").forEach(x=>io.observe(x));
/* saved listings */
const getS=()=>{try{return JSON.parse(localStorage.getItem("rs_saved"))||[]}catch(e){return[]}},setS=a=>{try{localStorage.setItem("rs_saved",JSON.stringify(a))}catch(e){}};
const paintSave=r=>$$("[data-save]",r).forEach(b=>{b.textContent=getS().includes(b.dataset.save)?"Saved":"Save"});paintSave(document);
/* marketplace filter */
const mk=$("#mk");let cat="";
const apply=()=>{if(!mk)return;const q=$("#q").value.trim().toLowerCase(),mn=parseFloat($("#pmin").value)||0,mx=parseFloat($("#pmax").value)||Infinity,so=$("#sort").value,sv=$("#saved").checked,sd=getS(),g=$("#lg");
const cards=$$(".lcard",g);cards.forEach(c=>{const p=+c.dataset.price;c.hidden=!((!q||c.dataset.q.includes(q))&&(!cat||c.dataset.cat===cat)&&p>=mn&&p<=mx&&(!sv||sd.includes(c.dataset.id)))});
cards.sort((a,b)=>so==="lo"?a.dataset.price-b.dataset.price:so==="hi"?b.dataset.price-a.dataset.price:b.dataset.ts-a.dataset.ts).forEach(c=>g.append(c));
const n=cards.filter(c=>!c.hidden).length;$("#count").textContent=n+(n===1?" listing":" listings");$("#none").hidden=n>0};
if(mk){["q","pmin","pmax","sort","saved"].forEach(i=>$("#"+i).addEventListener("input",apply));apply()}
/* modal listing (Facebook-Marketplace style) */
const mod=$("#mod"),inner=$(".inner",mod);let open=false;
const showMod=h=>{inner.innerHTML=h;mod.hidden=false;open=true;document.body.style.overflow="hidden";paintSave(inner);mod.scrollTop=0};
const hideMod=()=>{mod.hidden=true;open=false;document.body.style.overflow="";inner.innerHTML=""};
async function openListing(href){try{const r=await fetch(href+(href.includes("?")?"&":"?")+"partial=1",{redirect:"follow"});if(!r.ok)throw 0;const h=await r.text();showMod(h);history.pushState({m:1},"",href)}catch(e){location.href=href}}
addEventListener("popstate",()=>{if(open)hideMod()});
const closeMod=()=>{if(history.state&&history.state.m)history.back();else hideMod()};
/* lightbox */
const lbx=$("#lbx");let grp=[],gi=0;const lbShow=()=>{$("img",lbx).src=grp[gi]};
/* global clicks */
document.addEventListener("click",e=>{const t=e.target;
const lc=t.closest("a.lcard");if(lc&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&e.button===0){e.preventDefault();openListing(lc.getAttribute("href"));return}
if(t.closest("[data-close]")||t===mod){closeMod();return}
const cp=t.closest("[data-cat]");if(cp&&cp.classList.contains("chip")){cat=cp.dataset.cat;$$("[data-cat].chip").forEach(c=>c.classList.toggle("on",c===cp));apply();return}
const sc=t.closest("[data-sec]");if(sc){const s=sc.dataset.sec;$$("[data-sec]").forEach(c=>c.classList.toggle("on",c===sc));$$(".gsec").forEach(g=>g.hidden=s!=="all"&&g.dataset.s!==s);return}
const d=t.closest("[data-dir]"),go=t.closest("[data-go]");if(d||go){const dt=t.closest(".detail"),car=$(".car",dt),n=+car.dataset.n;let i=+(car.dataset.i||0);i=d?(i+ +d.dataset.dir+n)%n:+go.dataset.go;car.dataset.i=i;$(".trk",car).style.transform=`translateX(-${i*100}%)`;const c=$(".ct b",car);if(c)c.textContent=i+1;$$(".thumbs button",dt).forEach((b,k)=>b.classList.toggle("on",k===i));return}
const sv=t.closest("[data-save]");if(sv){const id=sv.dataset.save;let a=getS();a=a.includes(id)?a.filter(x=>x!==id):[...a,id];setS(a);paintSave(document);if(mk)apply();return}
const sh=t.closest("[data-share]");if(sh){const u=location.origin+sh.dataset.url;if(navigator.share)navigator.share({title:sh.dataset.title,url:u}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(u).then(()=>{sh.textContent="Link copied"});return}
const gb=t.closest(".gsec .gi");if(gb){grp=$$(".gi",gb.closest(".gsec")).map(x=>x.dataset.src);gi=grp.indexOf(gb.dataset.src);lbShow();lbx.hidden=false;document.body.style.overflow="hidden";return}
if(t.closest("[data-lbc]")||t===lbx){lbx.hidden=true;document.body.style.overflow=open?"hidden":"";return}
const lb=t.closest("[data-lb]");if(lb){gi=(gi+ +lb.dataset.lb+grp.length)%grp.length;lbShow()}});
addEventListener("keydown",e=>{if(e.key==="Escape"){if(!lbx.hidden){lbx.hidden=true;document.body.style.overflow=open?"hidden":""}else if(open)closeMod()}
if(!lbx.hidden&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){gi=(gi+(e.key==="ArrowRight"?1:-1)+grp.length)%grp.length;lbShow()}});
/* swipe on carousel */
let sx=null;document.addEventListener("pointerdown",e=>{if(e.target.closest(".car"))sx=e.clientX});
document.addEventListener("pointerup",e=>{if(sx===null)return;const dx=e.clientX-sx;sx=null;if(Math.abs(dx)>45){const car=e.target.closest&&e.target.closest(".car");if(car){const b=$(`[data-dir="${dx<0?1:-1}"]`,car);if(b)b.click()}}});
/* contractors search */
const cq=$("#cq");if(cq)cq.addEventListener("input",()=>{const q=cq.value.trim().toLowerCase();$$("#cg .card").forEach(c=>c.hidden=!!q&&!c.dataset.q.includes(q))});
/* WhatsApp forms */
document.addEventListener("submit",e=>{const f=e.target.closest("form[data-wa]");if(!f)return;e.preventDefault();
const lines=[f.dataset.title||"Enquiry"];$$("input,select,textarea",f).forEach(i=>{if(i.name&&i.type!=="submit")lines.push(i.name+": "+i.value)});
window.open(`https://wa.me/${f.dataset.wa}?text=${encodeURIComponent(lines.join("\n"))}`,"_blank","noopener")});
/* calculator */
const cf=$("#calc");if(cf){const rt=JSON.parse(cf.dataset.rates),fm=x=>"$"+Math.round(x).toLocaleString("en-US");
const E=cf.elements,run=()=>{const ty=E.namedItem("type").value,n=+E.namedItem("size").value||0,fi=E.namedItem("fin").value,r=+rt[ty+fi]||0,tot=n*r,u=ty==="w"?"m":"m²",L=["Basic","Standard","Premium"][fi-1],tp=E.namedItem("type"),T=tp.options[tp.selectedIndex].text.split(" (")[0];
$("#res").innerHTML=`<span>Estimated cost</span><span class="big">${fm(tot)}</span><p>${n}${u} × ${fm(r)} per ${u} (${L})</p><p>Materials ${fm(tot*.55)} · Labour ${fm(tot*.30)} · Finishes ${fm(tot*.10)} · Contingency ${fm(tot*.05)}</p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${cf.dataset.wa}?text=${encodeURIComponent(`Hello, I need a quotation.\nProject: ${T}\nSize: ${n}${u}\nFinish: ${L}\nEstimate: ${fm(tot)}`)}">Request formal quotation</a>`};
cf.addEventListener("input",run);cf.addEventListener("submit",e=>e.preventDefault());run()}
/* cookie notice */
const ck=$("#ck");try{if(!localStorage.getItem("rs_ck"))ck.hidden=false}catch(e){}
$("button",ck).addEventListener("click",()=>{ck.hidden=true;try{localStorage.setItem("rs_ck","1")}catch(e){}});
})();
