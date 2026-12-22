import {DEFAULTS,TEXT,LEGAL} from "./defaults.mjs";
const enc=new TextEncoder();
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
export const rnd=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const eq=(a,b)=>{a=String(a);b=String(b);let r=a.length^b.length;const l=Math.max(a.length,b.length);for(let i=0;i<l;i++)r|=(a.charCodeAt(i)||0)^(b.charCodeAt(i)||0);return r===0};
export const S=env=>{const k=env&&env.RS;if(!k)throw new Error("KV binding RS is missing");return{
 get:(key,o={})=>k.get(key,o.cacheTtl?{type:o.type==="json"?"json":"text",cacheTtl:o.cacheTtl}:{type:o.type==="json"?"json":"text"}),
 setJSON:(key,v)=>k.put(key,JSON.stringify(v)),
 set:(key,buf,o={})=>k.put(key,buf,{metadata:o.metadata}),
 img:async key=>{const r=await k.getWithMetadata(key,{type:"arrayBuffer",cacheTtl:3600});return r&&r.value?{data:r.value,metadata:r.metadata}:null}}};
const isObj=v=>v&&typeof v==="object"&&!Array.isArray(v);
export function merge(d,s){if(!isObj(d)||!isObj(s))return s===undefined?d:s;const o={...d};for(const k of Object.keys(s))o[k]=isObj(d[k])&&isObj(s[k])?merge(d[k],s[k]):s[k];return o}
export async function load(env,fresh){let s=null;try{s=await S(env).get("content",{type:"json",cacheTtl:fresh?0:60})}catch(e){}
const d=merge(structuredClone(DEFAULTS),s||{});d.text=merge(TEXT,d.text||{});d.legal=merge(LEGAL,d.legal||{});return d}
async function hp(pw,salt){const k=await crypto.subtle.importKey("raw",enc.encode(pw),"PBKDF2",false,["deriveBits"]);return hex(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:enc.encode(salt),iterations:100000},k,256))}
async function sig(sec,x){const k=await crypto.subtle.importKey("raw",enc.encode(sec),{name:"HMAC",hash:"SHA-256"},false,["sign"]);return hex(await crypto.subtle.sign("HMAC",k,enc.encode(x)))}
async function auth(env){let a=null;try{a=await S(env).get("auth",{type:"json"})}catch(e){}
if(!a||!a.secret){a={...(a||{}),secret:rnd(32)};await S(env).setJSON("auth",a)}return a}
export async function checkPw(env,pw){const a=await auth(env);if(a.hash)return eq(await hp(pw,a.salt),a.hash);return eq(pw,env.ADMIN_PASSWORD||"Royalhomes12")}
export async function setPw(env,pw){const a=await auth(env);a.salt=rnd(16);a.hash=await hp(pw,a.salt);await S(env).setJSON("auth",a)}
export async function mkToken(env){const a=await auth(env),exp=String(Date.now()+1000*60*60*12);return exp+"."+await sig(a.secret,exp)}
export async function okToken(env,h){const t=String(h||"").replace(/^Bearer /,""),[exp,sg]=t.split(".");if(!exp||!sg||Number(exp)<Date.now())return false;const a=await auth(env);return eq(await sig(a.secret,exp),sg)}
