// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
const read=(path:string)=>readFileSync(new URL(path,import.meta.url),"utf8");
describe("PWA shell security",()=>{
 it("validates manifest fields, references, and actual PNG dimensions",()=>{
  const m=JSON.parse(read("../public/manifest.webmanifest"));
  expect(m).toMatchObject({name:"Micro app",short_name:"Micro app",description:"Punto de venta e inventario independiente",start_url:"/",scope:"/",display:"standalone",background_color:"#f6f7f4",theme_color:"#172b2a",lang:"es"});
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
