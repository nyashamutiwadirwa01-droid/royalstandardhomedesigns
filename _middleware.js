import {load} from "../lib/store.mjs";
import {route} from "../lib/render.mjs";
const PAGES=new Set(["/","/about","/services","/marketplace","/gallery","/contractors","/calculator","/contact","/privacy-policy","/terms-of-service","/cookie-policy","/disclaimer","/sitemap.xml","/robots.txt"]);
export async function onRequest({request,env,next}){
const u=new URL(request.url),p=u.pathname.replace(/\/+$/,"")||"/";
if((request.method==="GET"||request.method==="HEAD")&&(PAGES.has(p)||p.startsWith("/marketplace/"))){
 try{return route(await load(env),u)}catch(e){return new Response("Site is starting up. Please refresh.",{status:503})}}
return next()}
