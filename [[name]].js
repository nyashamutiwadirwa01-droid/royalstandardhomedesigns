import {S} from "../../lib/store.mjs";
export async function onRequestGet({request,env,waitUntil}){
const n=new URL(request.url).pathname.slice(5);
if(!/^[a-z0-9]+\.(jpg|png|webp|gif|avif)$/i.test(n))return new Response("Not found",{status:404});
const cache=caches.default;const hit=await cache.match(request);if(hit)return hit;
let r=null;try{r=await S(env).img("img/"+n)}catch(e){}
if(!r)return new Response("Not found",{status:404});
const res=new Response(r.data,{headers:{"content-type":r.metadata?.contentType||"image/jpeg","cache-control":"public, max-age=31536000, immutable","x-content-type-options":"nosniff"}});
waitUntil(cache.put(request,res.clone()));return res}
