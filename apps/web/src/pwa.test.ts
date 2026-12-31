// @vitest-environment node
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
type MockResponse = { status: number; type: string; clone: () => MockResponse };
const read=(path:string)=>readFileSync(new URL(path,import.meta.url),"utf8");
describe("PWA shell security",()=>{
 it("validates manifest fields, references, and actual PNG dimensions",()=>{
  const m=JSON.parse(read("../public/manifest.webmanifest"));
  expect(m).toMatchObject({name:"Abasto 7 de Oro",short_name:"7 de Oro",description:"Punto de venta e inventario independiente",start_url:"/",scope:"/",display:"standalone",background_color:"#f7f5f0",theme_color:"#11110f",lang:"es"});
  expect(m.icons.map((i:{src:string})=>i.src)).toEqual(expect.arrayContaining(["/icon-192.png","/icon-512.png","/icon-maskable-512.png","/apple-touch-icon.png","/favicon.svg"]));
  for(const [name,size] of [["icon-192.png",192],["icon-512.png",512],["icon-maskable-512.png",512],["apple-touch-icon.png",180]] as const){const png=readFileSync(new URL("../public/"+name,import.meta.url));expect(png.subarray(1,4).toString()).toBe("PNG");expect(png.readUInt32BE(16)).toBe(size);expect(png.readUInt32BE(20)).toBe(size);}
 });
 it("preserves restrictive CSP, noindex, and no-cache headers",()=>{
  const h=read("../public/_headers");
  expect(h).toContain("default-src 'none'");
  expect(h).toContain("connect-src 'self'");
  expect(h).toContain("manifest-src 'self'");
  expect(h).toContain("worker-src 'self'");
  expect(h).toContain("X-Robots-Tag: noindex, nofollow, noarchive, noai, noimageai");
  expect(h).toContain("/sw.js\n  Cache-Control: no-cache, no-store, must-revalidate");
  expect(h).toContain("/manifest.webmanifest\n  Cache-Control: no-cache");
 });
 it("asks crawlers not to index the application origin",()=>{
  const robots=read("../public/robots.txt");
  expect(robots).toContain("User-agent: *");
  expect(robots).toContain("Disallow: /");
  for (const bot of ["GPTBot", "ChatGPT-User", "OAI-SearchBot", "CCBot", "ClaudeBot", "anthropic-ai", "Google-Extended", "Bytespider", "PerplexityBot", "Applebot-Extended", "Amazonbot", "Meta-ExternalAgent"]) {
   expect(robots).toContain(`User-agent: ${bot}\nDisallow: /`);
  }
  const index = read("../index.html");
  expect(index).toContain('<meta name="robots" content="noindex, nofollow, noarchive, noai, noimageai" />');
 });
 it("registers the worker after load only outside Preview",()=>{
  const m=read("./main.tsx");
  expect(m).toContain('"serviceWorker" in navigator && !__MICRO_APP_IS_PREVIEW__');
  expect(m).toContain('window.addEventListener("load"');
  expect(m).toContain('navigator.serviceWorker.register("/sw.js").catch');
 });
 it("uses cache-first for hashed assets and stale-while-revalidate for shell icons",()=>{
  const w=read("../public/sw.js");
  expect(w).toContain('const hashedAsset=url.pathname.startsWith("/assets/")');
  expect(w).toContain("if(hit)return hit;");
  expect(w).toContain("if(hashedAsset){");
  expect(w).toContain("const refresh=update();");
  expect(w).toContain('url.pathname==="/manifest.webmanifest"');
  expect(w).toContain('url.pathname==="/favicon.svg"');
 });
 it("prunes the two oldest hashed assets on cache miss and keeps shell files",async()=>{
  const worker=read("../public/sw.js");
  const entries=new Map<string,MockResponse>();
  for(let i=1;i<=41;i++){const path=`https://micro-app.test/assets/old-${String(i).padStart(2,"0")}.js`;entries.set(path,{status:200,type:"basic",clone(){return this;}});}
  entries.set("https://micro-app.test/index.html",{status:200,type:"basic",clone(){return this;}});
  entries.set("https://micro-app.test/manifest.webmanifest",{status:200,type:"basic",clone(){return this;}});
  const cache={
   async keys(){return [...entries.keys()].map(url=>({url}));},
   async match(request:{url:string}){return entries.get(request.url);},
   async put(request:{url:string},response:MockResponse){entries.set(request.url,response);},
   async delete(entry:{url:string}){return entries.delete(entry.url);}
  };
  const cachesMock={async open(){return cache;},async keys(){return ["micro-app-shell-v1"];},async delete(){return true;},async match(){return undefined;}};
  let fetchCalls=0;
  const fetchMock=async():Promise<MockResponse & {ok:boolean}>=>{
 fetchCalls++;
 const res:MockResponse & {ok:boolean}={ok:true,status:200,type:"basic",clone():MockResponse{return res;}};
 return res;
};
  const listeners=new Map<string,(event:any)=>void>();
  const selfMock={location:{origin:"https://micro-app.test"},addEventListener(type:string,listener:(event:any)=>void){listeners.set(type,listener);},skipWaiting:async()=>{},clients:{claim:async()=>{}}};
  runInNewContext(worker,{self:selfMock,caches:cachesMock,fetch:fetchMock,URL,Response,Promise});
  const dispatch=async()=>{
   let response:Promise<unknown>|undefined;
   const pending:Promise<unknown>[]=[];
   let active=true;
   listeners.get("fetch")!({request:{url:"https://micro-app.test/assets/new-42.js",method:"GET",mode:"no-cors"},respondWith(value:Promise<unknown>){response=value;},waitUntil(value:Promise<unknown>){if(!active)throw new Error("InvalidStateError");pending.push(value);}});
   active=false;
   const result=await response!;
   await Promise.all(pending);
   return result;
  };
  await dispatch();
  expect(entries.has("https://micro-app.test/assets/new-42.js")).toBe(true);
  const assets=[...entries.keys()].filter(key=>new URL(key).pathname.startsWith("/assets/"));
  expect(assets).toHaveLength(40);
  expect(entries.has("https://micro-app.test/assets/old-01.js")).toBe(false);
  expect(entries.has("https://micro-app.test/assets/old-02.js")).toBe(false);
  expect(entries.has("https://micro-app.test/index.html")).toBe(true);
  expect(entries.has("https://micro-app.test/manifest.webmanifest")).toBe(true);
  expect(fetchCalls).toBe(1);
  await dispatch();
  expect(fetchCalls).toBe(1);
 });
 it("excludes private and external requests from service worker interception",()=>{
  const w=read("../public/sw.js");
  expect(w).toContain('request.method!=="GET"');
  expect(w).toContain('url.origin!==self.location.origin');
  expect(w).toContain('url.searchParams.has("auth_error")');
  expect(w).toContain('/(?:api|auth)');
  expect(w).toContain('request.mode==="navigate"');
  expect(w).toContain("micro-app-shell-v1");
 });
});
