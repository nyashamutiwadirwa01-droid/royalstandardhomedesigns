import {S,load,checkPw,setPw,mkToken,okToken,rnd} from "../../lib/store.mjs";
import {TEXT} from "../../lib/defaults.mjs";
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{"content-type":"application/json","cache-control":"no-store"}});
const EXT={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif","image/avif":"avif"};
export async function onRequest({request:req,env}){
const p=new URL(req.url).pathname.replace(/^\/api\//,"").replace(/\/$/,"");
try{
if(p==="login"&&req.method==="POST"){const b=await req.json().catch(()=>({}));await new Promise(r=>setTimeout(r,500));
 return (await checkPw(env,String(b.password||"")))?J({token:await mkToken(env)}):J({error:"Wrong password"},401)}
if(p==="content"&&req.method==="GET")return J({data:await load(env,true),text:TEXT});
if(!(await okToken(env,req.headers.get("authorization"))))return J({error:"Unauthorized"},401);
if(p==="content"&&req.method==="PUT"){const raw=await req.text();if(raw.length>2_000_000)return J({error:"Too large"},413);
 const b=JSON.parse(raw);if(!b||typeof b!=="object"||Array.isArray(b))return J({error:"Bad data"},400);
 b.updated=new Date().toISOString();await S(env).setJSON("content",b);return J({ok:true,updated:b.updated})}
if(p==="upload"&&req.method==="POST"){const ct=(req.headers.get("content-type")||"").split(";")[0].trim(),ext=EXT[ct];
 if(!ext)return J({error:"Unsupported image type"},415);const buf=await req.arrayBuffer();
 if(buf.byteLength>6_000_000)return J({error:"Image too large"},413);
 const name=Date.now().toString(36)+rnd(3)+"."+ext;await S(env).set("img/"+name,buf,{metadata:{contentType:ct}});return J({url:"/img/"+name})}
if(p==="password"&&req.method==="POST"){const b=await req.json().catch(()=>({}));
 if(String(b.password||"").length<8)return J({error:"Use at least 8 characters"},400);await setPw(env,String(b.password));return J({ok:true})}
return J({error:"Not found"},404)}catch(e){return J({error:e&&e.message&&e.message.includes("KV binding")?"KV binding RS is missing. See README step 3.":"Server error"},500)}}
