import {PAGES} from "./defaults.mjs";
export const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=v=>parseFloat(String(v||"").replace(/[^0-9.]/g,""))||0;
const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60);
const lurl=l=>`/marketplace/${l.id}-${slug(l.title)}`;
const JS=o=>JSON.stringify(o).replace(/</g,"\\u003c");
const abs=(o,u)=>!u?"":/^https?:/.test(u)?u:o+u;
const wa=(d,m)=>`https://wa.me/${d.settings.whatsapp}?text=${encodeURIComponent(m)}`;
const paras=s=>String(s||"").split(/\n{2,}/).filter(x=>x.trim()).map(x=>`<p>${esc(x.trim()).replace(/\n/g,"<br>")}</p>`).join("");
const fmt=v=>{const t=Date.parse(v);return t?new Date(t).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}):""};
const navLabel=(d,k)=>d.pages[k]?.nav||k;
function md(txt,v){const t=String(txt).replace(/\{(\w+)\}/g,(m,k)=>v[k]??m);let out="",ul=[];
const fl=()=>{if(ul.length){out+="<ul>"+ul.join("")+"</ul>";ul=[]}};
for(const ln of t.split("\n")){const l=ln.trim();if(!l){fl();continue}
if(l.startsWith("## ")){fl();out+=`<h2>${esc(l.slice(3))}</h2>`}else if(l.startsWith("- "))ul.push(`<li>${esc(l.slice(2))}</li>`);else{fl();out+=`<p>${esc(l)}</p>`}}
fl();return out}
const resp=(body,status=200,type="text/html;charset=utf-8",cache=true)=>new Response(body,{status,headers:{"content-type":type,"cache-control":"public, max-age=0, must-revalidate","x-content-type-options":"nosniff","referrer-policy":"strict-origin-when-cross-origin","x-frame-options":"SAMEORIGIN"}});

function org(d,o){const s=d.settings;return {"@context":"https://schema.org","@type":"HomeAndConstructionBusiness","name":s.name,"url":o.origin+"/","description":s.tagline,"telephone":"+"+s.whatsapp,"email":s.email||undefined,"image":abs(o.origin,s.ogImage||d.pages.home.bg[0])||undefined,"address":{"@type":"PostalAddress","streetAddress":s.address,"addressCountry":"ZW"},"areaServed":"Zimbabwe","sameAs":[s.facebook,s.instagram,s.tiktok].filter(Boolean)}}
function crumbs(d,o,key,name){const items=[{"@type":"ListItem","position":1,"name":"Home","item":o.origin+"/"}];if(key!=="home")items.push({"@type":"ListItem","position":2,"name":name||navLabel(d,key),"item":o.origin+o.path});return {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":items}}

function layout(d,o){const s=d.settings,pg=d.pages[o.key]||{},name=s.name;
const title=o.metaTitle||pg.metaTitle||`${pg.title||navLabel(d,o.key)} | ${name}`;
const desc=(o.metaDesc||pg.metaDesc||pg.sub||s.tagline||"").slice(0,160);
const img=abs(o.origin,o.img||s.ogImage||(d.pages[o.key]?.bg||[])[0]||d.pages.home.bg[0]);
const canon=o.origin+(o.path==="/"?"/":o.path);
const ld=[org(d,o),...(o.key==="home"?[{"@context":"https://schema.org","@type":"WebSite","name":name,"url":o.origin+"/"}]:[]),...(o.ld||[])];
const main=Object.keys(PAGES).filter(k=>!PAGES[k].legal);
return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(canon)}">
<meta name="robots" content="${o.noindex?"noindex, follow":"index, follow, max-image-preview:large"}"><meta name="theme-color" content="#050b1c">
<meta property="og:type" content="${o.ogType||"website"}"><meta property="og:site_name" content="${esc(name)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(canon)}">${img?`<meta property="og:image" content="${esc(img)}">`:""}<meta property="og:locale" content="en_ZW">
<meta name="twitter:card" content="${img?"summary_large_image":"summary"}"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}">${img?`<meta name="twitter:image" content="${esc(img)}">`:""}
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap"><link rel="stylesheet" href="/assets/site.css?v=1">
${ld.map(x=>`<script type="application/ld+json">${JS(x)}</script>`).join("")}</head>
<body class="p-${o.key}"><div class="amb" aria-hidden="true"><i></i><i></i><i></i></div><a class="skip" href="#main">Skip to content</a>
<header class="hd"><div class="hdi glass"><a class="brand" href="/">${esc(name)}</a><button class="mb" type="button" aria-expanded="false" aria-label="Toggle menu">Menu</button>
<nav aria-label="Main">${main.map(k=>`<a href="${PAGES[k].path}"${o.key===k?' aria-current="page"':""}>${esc(navLabel(d,k))}</a>`).join("")}<a class="btn sm" href="${wa(d,"Hello, I would like a quotation.")}" target="_blank" rel="noopener">Get a quote</a></nav></div></header>
<main id="main">${o.body}</main>
<footer class="ft"><div class="fti glass"><div><b class="brand">${esc(name)}</b><p>${esc(d.text["footer.about"])}</p><p>${esc(s.phone)}${s.email?`<br>${esc(s.email)}`:""}<br>${esc(s.address)}</p></div>
<div><b>Explore</b>${main.map(k=>`<a href="${PAGES[k].path}">${esc(navLabel(d,k))}</a>`).join("")}</div>
<div><b>Legal</b>${Object.keys(PAGES).filter(k=>PAGES[k].legal).map(k=>`<a href="${PAGES[k].path}">${esc(navLabel(d,k))}</a>`).join("")}${[["Facebook",s.facebook],["Instagram",s.instagram],["TikTok",s.tiktok]].filter(x=>x[1]).map(x=>`<a href="${esc(x[1])}" target="_blank" rel="noopener me">${x[0]}</a>`).join("")}</div></div>
<p class="copy">© ${new Date().getFullYear()} ${esc(name)}. All rights reserved.</p></footer>
<div id="mod" class="mod" hidden role="dialog" aria-modal="true" aria-label="Listing details"><div class="sheet glass"><button class="x" type="button" data-close>Close</button><div class="inner"></div></div></div>
<div id="lbx" class="mod lbx" hidden role="dialog" aria-modal="true" aria-label="Photo viewer"><button class="x" type="button" data-lbc>Close</button><button class="ar l" type="button" data-lb="-1">Prev</button><img alt=""><button class="ar r" type="button" data-lb="1">Next</button></div>
<div id="ck" class="glass" hidden><span>${esc(d.text["cookie.text"])}</span> <a href="/cookie-policy">Cookie Policy</a><button class="btn sm" type="button">OK</button></div>
<script src="/assets/site.js?v=1" defer></script></body></html>`}

const hero=(d,key,x={})=>{const pg=d.pages[key],bg=pg.bg||[];return `<section class="hero${x.tall?" tall":""}"><div class="bgs" data-bgs>${bg.map((src,i)=>`<img src="${esc(src)}" alt=""${i?' loading="lazy"':' fetchpriority="high"'} decoding="async" class="${i?"":"on"}">`).join("")}</div><div class="shade"></div><div class="hi"><div class="hc glass" data-tilt><h1>${esc(pg.title)}</h1>${pg.sub?`<p class="lead">${esc(pg.sub)}</p>`:""}${x.cta||""}</div>${x.stage||""}</div></section>`};
const sec=(title,intro,inner,cls="")=>`<section class="sec reveal ${cls}"><div class="wrap">${title?`<div class="sh"><h2>${esc(title)}</h2>${intro?`<p>${esc(intro)}</p>`:""}</div>`:""}${inner}</div></section>`;
const svcard=(d,x)=>`<article class="card glass">${x.img?`<div class="ci"><img src="${esc(x.img)}" alt="${esc(x.title)}" loading="lazy" decoding="async"></div>`:""}<div class="cb"><h3>${esc(x.title)}</h3><p>${esc(x.desc)}</p><a class="btn sm" href="${wa(d,"Hello, I need: "+x.title)}" target="_blank" rel="noopener">${esc(d.text["services.request"])}</a></div></article>`;
const lcard=l=>`<a class="lcard glass" href="${lurl(l)}" data-id="${esc(l.id)}" data-cat="${esc(l.cat)}" data-price="${num(l.price)}" data-ts="${Date.parse(l.date)||0}" data-q="${esc((l.title+" "+l.location+" "+l.cat+" "+l.desc).toLowerCase())}"><div class="ph">${l.images[0]?`<img src="${esc(l.images[0])}" alt="${esc(l.title)}" loading="lazy" decoding="async">`:""}${l.status==="sold"?'<span class="badge">Sold</span>':""}</div><div class="lb"><b class="pr">${esc(l.price)}</b><h3>${esc(l.title)}</h3><span>${esc(l.location)}</span></div></a>`;
const faqs=d=>d.faq.length?sec(d.text["faq.title"],"",`<div class="faq">${d.faq.map(f=>`<details class="glass"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</div>`):"";
const faqLd=d=>d.faq.length?[{"@context":"https://schema.org","@type":"FAQPage","mainEntity":d.faq.map(f=>({"@type":"Question","name":f.q,"acceptedAnswer":{"@type":"Answer","text":f.a}}))}]:[];
const reviews=d=>d.reviews.length?sec(d.text["home.reviewsTitle"],"",`<div class="grid">${d.reviews.map(r=>`<figure class="card glass"><div class="cb"><blockquote>“${esc(r.t)}”</blockquote><figcaption><b>${esc(r.n)}</b>${r.r?`<br><span>${esc(r.r)}</span>`:""}</figcaption></div></figure>`).join("")}</div>`):"";
const process=d=>sec(d.text["home.processTitle"],"",`<ol class="steps">${d.process.map((p,i)=>`<li class="card glass"><span class="no">${String(i+1).padStart(2,"0")}</span><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p></li>`).join("")}</ol>`);
const band=d=>sec(d.text["home.ctaTitle"],d.text["home.ctaText"],`<div class="cta"><a class="btn" href="/calculator">Cost calculator</a><a class="btn ghost" href="${wa(d,"Hello, I would like a quotation.")}" target="_blank" rel="noopener">WhatsApp us</a></div>`,"band");
const sorted=d=>[...d.listings].sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0));

function detail(d,l,h){const s=d.settings,phone=(l.phone||s.phone||"").replace(/[^0-9+]/g,""),specs=String(l.specs||"").split("\n").map(x=>x.split(/:(.*)/s)).filter(x=>x[1]&&x[1].trim());
const url=`${d.__origin||""}${lurl(l)}`;
return `<article class="detail" data-id="${esc(l.id)}"><div class="gl"><div class="car" data-n="${l.images.length}"><div class="trk">${l.images.length?l.images.map((src,i)=>`<img src="${esc(src)}" alt="${esc(l.title)} photo ${i+1}"${i?' loading="lazy"':""} decoding="async">`).join(""):'<div class="noimg"></div>'}</div>${l.images.length>1?`<button class="cb2 p" type="button" data-dir="-1" aria-label="Previous photo">Prev</button><button class="cb2 n" type="button" data-dir="1" aria-label="Next photo">Next</button><span class="ct"><b>1</b> / ${l.images.length}</span>`:""}</div>${l.images.length>1?`<div class="thumbs">${l.images.map((src,i)=>`<button type="button"${i?"":' class="on"'} data-go="${i}" aria-label="Show photo ${i+1}"><img src="${esc(src)}" alt="" loading="lazy"></button>`).join("")}</div>`:""}</div>
<div class="gi2"><span class="tag">${esc(l.cat)}</span>${l.status==="sold"?'<span class="tag sold">Sold</span>':""}<${h}>${esc(l.title)}</${h}><div class="pr big">${esc(l.price)}</div><p class="mut">${esc(l.location)}${fmt(l.date)?` · Listed ${fmt(l.date)}`:""}</p>
<div class="acts"><a class="btn" href="${wa(d,`Hello, I am interested in "${l.title}" (${l.price}). ${url}`)}" target="_blank" rel="noopener">Message seller</a>${phone?`<a class="btn ghost" href="tel:${esc(phone)}">Call</a>`:""}<button class="btn ghost" type="button" data-save="${esc(l.id)}">Save</button><button class="btn ghost" type="button" data-share data-url="${esc(lurl(l))}" data-title="${esc(l.title)}">Share</button></div>
<h4>Description</h4>${paras(l.desc)}${specs.length?`<h4>Details</h4><dl class="specs">${specs.map(x=>`<div><dt>${esc(x[0].trim())}</dt><dd>${esc(x[1].trim())}</dd></div>`).join("")}</dl>`:""}<h4>Seller</h4><p>${esc(l.seller||s.name)}</p></div></article>`}

function page(d,key,o){const t=d.text,s=d.settings,pg=d.pages[key];let body="",ld=[crumbs(d,o,key)],extra={};
const waq=wa(d,"Hello, I would like a quotation.");
if(key==="home"){
 const cta=`<div class="cta"><a class="btn" href="/marketplace">${esc(t["home.cta1"])}</a><a class="btn ghost" href="${waq}" target="_blank" rel="noopener">${esc(t["home.cta2"])}</a></div>`;
 const stage=d.stats.length?`<div class="stage">${d.stats.slice(0,3).map((x,i)=>`<div class="pn glass" style="--z:${(i+1)*45}"><b data-count="${esc(x.n)}">${esc(x.n)}</b><span>${esc(x.l)}</span></div>`).join("")}</div>`:"";
 const latest=sorted(d).filter(l=>l.status!=="sold").slice(0,6),gimgs=d.gallery.flatMap(g=>(g.images||[]).map(src=>({src,n:g.name}))).slice(0,6);
 body=hero(d,"home",{tall:1,cta,stage})+sec(t["home.servicesTitle"],t["home.servicesIntro"],`<div class="grid">${d.services.slice(0,4).map(x=>svcard(d,x)).join("")}</div><p class="more"><a class="btn ghost" href="/services">${esc(t["home.viewAll"])}</a></p>`)
 +(latest.length?sec(t["home.marketTitle"],t["home.marketIntro"],`<div class="lg">${latest.map(lcard).join("")}</div><p class="more"><a class="btn ghost" href="/marketplace">${esc(t["home.viewAll"])}</a></p>`):"")
 +(gimgs.length?sec(t["home.galleryTitle"],"",`<div class="mas">${gimgs.map(g=>`<a class="gi" href="/gallery"><img src="${esc(g.src)}" alt="${esc(g.n)} project" loading="lazy" decoding="async"></a>`).join("")}</div><p class="more"><a class="btn ghost" href="/gallery">${esc(t["home.viewAll"])}</a></p>`):"")
 +process(d)+reviews(d)+band(d);
}else if(key==="about"){
 body=hero(d,key)+sec("","",`<div class="prose glass pad">${paras(t["about.body"])}</div>`)+sec(t["about.valuesTitle"],"",`<div class="grid">${[1,2,3].map(i=>`<article class="card glass"><div class="cb"><h3>${esc(t["about.v"+i+"t"])}</h3><p>${esc(t["about.v"+i+"d"])}</p></div></article>`).join("")}</div>`)+process(d)+reviews(d)+faqs(d)+band(d);ld=[...ld,...faqLd(d)];
}else if(key==="services"){
 body=hero(d,key)+sec("",t["services.intro"],`<div class="grid">${d.services.map(x=>svcard(d,x)).join("")}</div>`)+band(d);
 ld.push({"@context":"https://schema.org","@type":"ItemList","itemListElement":d.services.map((x,i)=>({"@type":"ListItem","position":i+1,"item":{"@type":"Service","name":x.title,"description":x.desc,"provider":{"@type":"Organization","name":s.name}}}))});
}else if(key==="marketplace"){
 const cats=[...new Set(d.listings.map(l=>l.cat))];
 body=hero(d,key)+`<section class="sec"><div class="wrap"><p class="intro">${esc(t["marketplace.intro"])}</p><div class="mk" id="mk"><aside class="side glass pad"><label>Search<input id="q" type="search" placeholder="Search listings"></label><fieldset><legend>Category</legend><div class="chips"><button type="button" class="chip on" data-cat="">All</button>${cats.map(c=>`<button type="button" class="chip" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}</div></fieldset><div class="two"><label>Min price<input id="pmin" type="number" min="0" placeholder="0"></label><label>Max price<input id="pmax" type="number" min="0" placeholder="Any"></label></div><label>Sort by<select id="sort"><option value="new">Newest first</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option></select></label><label class="chk"><input type="checkbox" id="saved"> Show saved only</label></aside>
<div><p class="count" id="count" aria-live="polite"></p><div class="lg" id="lg">${sorted(d).map(lcard).join("")}</div><p class="none" id="none" hidden>${esc(t["marketplace.empty"])}</p></div></div></div></section>`
 +sec(t["marketplace.sellTitle"],t["marketplace.sellText"],`<div class="cta"><a class="btn" href="${wa(d,"Hello, I would like to list an item on the marketplace.")}" target="_blank" rel="noopener">${esc(t["marketplace.sellBtn"])}</a></div>`,"band");
 ld.push({"@context":"https://schema.org","@type":"CollectionPage","name":pg.title,"url":o.origin+o.path});
}else if(key==="gallery"){
 const secs=d.gallery.filter(g=>g.images&&g.images.length);
 body=hero(d,key)+sec("",t["gallery.intro"],secs.length?`<div class="chips center" id="gtabs"><button type="button" class="chip on" data-sec="all">All</button>${secs.map(g=>`<button type="button" class="chip" data-sec="${esc(g.id)}">${esc(g.name)}</button>`).join("")}</div>`+secs.map(g=>`<section class="gsec" data-s="${esc(g.id)}"><h2>${esc(g.name)}</h2>${g.desc?`<p class="mut">${esc(g.desc)}</p>`:""}<div class="mas">${g.images.map((src,i)=>`<button type="button" class="gi" data-src="${esc(src)}" aria-label="Open ${esc(g.name)} photo ${i+1}"><img src="${esc(src)}" alt="${esc(g.name)} project photo ${i+1}" loading="lazy" decoding="async"></button>`).join("")}</div></section>`).join(""):`<p class="mut center">${esc(t["gallery.empty"])}</p>`)+band(d);
}else if(key==="contractors"){
 body=hero(d,key)+sec("",t["contractors.intro"],`<input id="cq" class="search" type="search" placeholder="Search by name, trade or location"><div class="grid" id="cg">${d.contractors.map(c=>`<article class="card glass" data-q="${esc((c.name+" "+c.trade+" "+c.location).toLowerCase())}"><div class="cb"><h3>${esc(c.name)}</h3><span class="tag">${esc(c.trade)}</span><p>${esc(c.location)}</p><a class="btn sm" href="${wa(d,`Hello, I would like to contact ${c.name} (${c.trade})`)}" target="_blank" rel="noopener">Contact</a></div></article>`).join("")}</div>`)
 +sec(t["contractors.regTitle"],t["contractors.regText"],`<form class="glass pad form" data-wa="${esc(s.whatsapp)}" data-title="Supplier or contractor registration"><label>Company name<input name="Company" required></label><label>What you supply or do<input name="Offers" required></label><label>Phone<input name="Phone" type="tel" required></label><button class="btn" type="submit">Send on WhatsApp</button></form>`);
}else if(key==="calculator"){
 body=hero(d,key)+sec("",t["calculator.intro"],`<form id="calc" class="glass pad form" data-rates="${esc(JSON.stringify(d.rates))}" data-wa="${esc(s.whatsapp)}"><label>Project type<select name="type"><option value="b">New house build (per m²)</option><option value="r">Renovation (per m²)</option><option value="w">Perimeter wall (per metre)</option></select></label><label>Size (m² or metres)<input name="size" type="number" min="1" value="120"></label><label>Finish level<select name="fin"><option value="1">Basic</option><option value="2" selected>Standard</option><option value="3">Premium</option></select></label><div class="res" id="res" aria-live="polite"></div><p class="mut">${esc(t["calculator.note"])}</p></form>`);
}else if(key==="contact"){
 body=hero(d,key)+sec("",t["contact.intro"],`<div class="two-col"><div class="glass pad"><h2>Contact details</h2><p>Phone: <a href="tel:+${esc(s.whatsapp)}">${esc(s.phone)}</a></p><p>WhatsApp: <a href="${waq}" target="_blank" rel="noopener">${esc(s.phone)}</a></p>${s.email?`<p>Email: <a href="mailto:${esc(s.email)}">${esc(s.email)}</a></p>`:""}<p>Address: ${esc(s.address)}</p>${s.hours?`<p>Hours: ${esc(s.hours)}</p>`:""}<p><a class="btn ghost" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}" target="_blank" rel="noopener">Open in Google Maps</a></p></div>
<form class="glass pad form" data-wa="${esc(s.whatsapp)}" data-title="Quotation request"><h2>${esc(t["contact.formTitle"])}</h2><label>Name<input name="Name" required></label><label>Phone<input name="Phone" type="tel" required></label><label>Service<select name="Service">${d.services.map(x=>`<option>${esc(x.title)}</option>`).join("")}<option>Other</option></select></label><label>Project details<textarea name="Details" rows="4" required></textarea></label><button class="btn" type="submit">Send on WhatsApp</button></form></div>`)+faqs(d);
 ld=[...ld,...faqLd(d),{"@context":"https://schema.org","@type":"ContactPage","name":pg.title,"url":o.origin+o.path}];
}else{ // legal
 const v={name:s.name,phone:s.phone,email:s.email||"the details on our Contact page",address:s.address,site:o.origin};
 body=hero(d,key)+sec("","",`<div class="prose glass pad legal"><p class="mut">Last updated: ${esc(s.legalDate)}</p>${md(d.legal[key==="privacy"?"privacy":key==="terms"?"terms":key==="cookies"?"cookies":"disclaimer"],v)}</div>`);
}
return layout(d,{...o,key,body,ld,...extra})}

function listingRoute(d,o,u){const id=(o.path.split("/")[2]||"").split("-")[0],l=d.listings.find(x=>x.id===id);
if(!l)return resp(notFound(d,o),404);
d.__origin=o.origin;
if(u.searchParams.get("partial")==="1")return resp(detail(d,l,"h2"),200,"text/html;charset=utf-8",false);
const want=lurl(l);if(o.path!==want)return Response.redirect(u.origin+want,301);
const body=`<div class="pad-top"></div><section class="sec"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/marketplace">Marketplace</a> / <span>${esc(l.title)}</span></nav><div class="glass pad">${detail(d,l,"h1")}</div></div></section>`
+(()=>{const sim=sorted(d).filter(x=>x.id!==l.id&&x.cat===l.cat).slice(0,4);return sim.length?sec("Similar listings","",`<div class="lg">${sim.map(lcard).join("")}</div>`):""})();
const ld=[crumbs(d,o,"marketplace",l.title),{"@context":"https://schema.org","@type":"Product","name":l.title,"description":l.desc,"image":l.images.map(x=>abs(o.origin,x)),"category":l.cat,"offers":{"@type":"Offer","price":String(num(l.price)),"priceCurrency":d.settings.currency||"USD","availability":l.status==="sold"?"https://schema.org/SoldOut":"https://schema.org/InStock","url":o.origin+want,"seller":{"@type":"Organization","name":l.seller||d.settings.name}}}];
return resp(layout(d,{...o,key:"marketplace",path:want,body,ld,img:l.images[0],ogType:"product",metaTitle:`${l.title} – ${l.price} | ${l.location} | ${d.settings.name}`,metaDesc:`${l.title} for ${l.price} in ${l.location}. ${l.desc}`}))}

function notFound(d,o){return layout(d,{...o,key:"home",noindex:1,metaTitle:"Page not found | "+d.settings.name,body:`<div class="pad-top"></div>${sec("Page not found","The page you are looking for does not exist or has moved.",`<div class="cta"><a class="btn" href="/">Go to home</a><a class="btn ghost" href="/marketplace">Marketplace</a></div>`)}`})}

function sitemap(d,o){const last=(d.updated||new Date().toISOString()).slice(0,10);
let x=`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n`;
for(const [k,v] of Object.entries(PAGES)){x+=`<url><loc>${esc(o.origin+v.path)}</loc><lastmod>${last}</lastmod><changefreq>${v.legal?"yearly":"weekly"}</changefreq><priority>${k==="home"?"1.0":v.legal?"0.3":"0.8"}</priority>`;
 if(k==="gallery")for(const src of d.gallery.flatMap(g=>g.images||[]).slice(0,500))x+=`<image:image><image:loc>${esc(abs(o.origin,src))}</image:loc></image:image>`;
 x+=`</url>\n`}
for(const l of d.listings){x+=`<url><loc>${esc(o.origin+lurl(l))}</loc><lastmod>${(Date.parse(l.date)?new Date(l.date).toISOString():d.updated||new Date().toISOString()).slice(0,10)}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority>${l.images.slice(0,10).map(i=>`<image:image><image:loc>${esc(abs(o.origin,i))}</image:loc><image:title>${esc(l.title)}</image:title></image:image>`).join("")}</url>\n`}
return x+"</urlset>"}

export function route(d,u){const p=u.pathname.replace(/\/+$/,"")||"/",o={origin:(d.settings.siteUrl||u.origin).replace(/\/$/,""),path:p};
if(p==="/robots.txt")return resp(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${o.origin}/sitemap.xml\n`,200,"text/plain;charset=utf-8");
if(p==="/sitemap.xml")return resp(sitemap(d,o),200,"application/xml;charset=utf-8");
const key=Object.keys(PAGES).find(k=>PAGES[k].path===p);
if(key)return resp(page(d,key,o));
if(p.startsWith("/marketplace/"))return listingRoute(d,o,u);
return resp(notFound(d,o),404)}
