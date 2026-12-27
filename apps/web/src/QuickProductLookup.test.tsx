// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import QuickProductLookup from "./QuickProductLookup";
vi.mock("./BarcodeScanner",()=>({default:({onDetected,onClose,scanCount,statusMessage}:{onDetected:(code:string)=>void;onClose:()=>void;scanCount?:number;statusMessage?:string})=>
 createElement("div",{role:"dialog","aria-modal":"true"},
  createElement("p",{"aria-live":"polite"},`Agregados: ${scanCount ?? 0} ${statusMessage ?? ""}`),
  createElement("button",{type:"button",onClick:()=>onDetected("750123")},"Simular lectura"),
  createElement("button",{type:"button",onClick:onClose},"Cerrar"))}));
let container:HTMLDivElement,root:Root;
const ORG="11111111-2222-4333-8444-555555555555",BRANCH="22222222-3333-4444-8555-666666666666",WAREHOUSE="33333333-4444-4555-8666-777777777777";
const product={product_id:"00000000-0000-4000-8000-000000000001",is_active:true,sku:"SKU-1",barcode:"750123",name:"Café molido",unit:"bolsa",quantity_mode:"fractional",price_usd:"4.2500",available_quantity:"0.000",cost_usd:"0.7500"};
const json=(body:unknown)=>new Response(JSON.stringify(body),{status:200,headers:{"Content-Type":"application/json"}});
const settle=()=>act(async()=>{await new Promise(r=>setTimeout(r,0));});
async function render(status:"current"|"stale"|"unavailable",rate:string|null,options:{autoAddOnScan?:boolean;continuousScan?:boolean;onScanAdd?:(value:unknown)=>boolean|void;lockedBranchId?:string;lockedWarehouseId?:string;fxStateOverride?:{commercial_enabled:boolean;authorization:{id:string;rate:string;expires_at:string}|null}|null}={}){await act(async()=>{root.render(<QuickProductLookup organizationId={ORG} exchangeRate={rate} exchangeRateStatus={status} {...options}/>);});await settle();await settle();}
async function search(){const input=container.querySelector<HTMLInputElement>("#quick-product-search");if(!input)throw Error("lookup input missing");const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value")?.set;await act(async()=>{setter?.call(input,"750123");input.dispatchEvent(new Event("input",{bubbles:true}));});await act(async()=>{await new Promise(r=>setTimeout(r,220));});await settle();}
beforeEach(()=>{container=document.createElement("div");document.body.appendChild(container);root=createRoot(container);window.localStorage.clear();vi.stubGlobal("fetch",vi.fn());});
afterEach(async()=>{vi.useRealTimers();await act(async()=>root.unmount());container.remove();vi.unstubAllGlobals();window.localStorage.clear();});
describe("QuickProductLookup",()=>{
 it("does not autofocus the search field on coarse-pointer devices after loading a warehouse",async()=>{
  vi.stubGlobal("matchMedia",vi.fn((query:string)=>({
   matches:query==="(pointer: coarse)",media:query,onchange:null,
   addListener:vi.fn(),removeListener:vi.fn(),addEventListener:vi.fn(),
   removeEventListener:vi.fn(),dispatchEvent:vi.fn(()=>false),
  })));
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]}))
   .mockResolvedValueOnce(json({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true}]}));
  await render("unavailable",null);
  expect(window.matchMedia("(pointer: coarse)").matches).toBe(true);
  expect(document.activeElement).not.toBe(container.querySelector("#quick-product-search"));
 });

 it("renders Agotado and a current BCV conversion without exposing cost_usd",async()=>{
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]})).mockResolvedValueOnce(json({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true}]})).mockResolvedValueOnce(json({items:[product],nextCursor:null,limit:30}));
  await render("current","36.50000000");expect(document.activeElement).toBe(container.querySelector("#quick-product-search"));await search();expect(container.textContent).toContain("Café molido");expect(container.textContent).toContain("US$ 4,25");expect(container.textContent).toContain("Bs. 155,13");expect(container.textContent).toContain("Agotado");expect(container.textContent).not.toContain("0,75");expect(container.textContent).not.toContain("cost_usd");
  const url=String(vi.mocked(fetch).mock.calls[2]?.[0]);expect(url).toContain("limit=30");expect(url).toContain("active_only=true");expect(url).toContain("sort=relevance");
  expect(fetch).toHaveBeenCalledTimes(3);
  expect(vi.mocked(fetch).mock.calls.slice(0,2).map(call=>String(call[0]))).toEqual([expect.stringContaining("/branches"),expect.stringContaining("/warehouses")]);
 });
 it.each(["stale","unavailable"] as const)("does not convert with %s BCV status",async status=>{
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]})).mockResolvedValueOnce(json({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true}]})).mockResolvedValueOnce(json({commercial_enabled:false,authorization:null})).mockResolvedValueOnce(json({items:[product],nextCursor:null,limit:30}));
  await render(status,"36.50000000");await search();expect(container.textContent).toContain(status==="stale"?"Tasa BCV desactualizada":"Tasa BCV no disponible");expect(container.textContent).not.toContain("Bs. 155,13");
 });
 it("filters inactive warehouses and presents a selector for multiple active warehouses",async()=>{
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]})).mockResolvedValueOnce(json({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true},{id:"44444444-5555-4666-8777-888888888888",code:"closed",name:"Cerrado",is_active:false},{id:"55555555-6666-4777-8888-999999999999",code:"second",name:"Secundario",is_active:true}]}));
  await render("unavailable",null);const select=container.querySelector<HTMLSelectElement>(".quick-lookup-scope select");expect(select).not.toBeNull();expect([...select!.options].map(o=>o.textContent)).toEqual(["Selecciona un almacén","Principal","Secundario"]);
 });

 it("does not show an empty-result message during the debounce window",async()=>{
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]})).mockResolvedValueOnce(json({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true}]})).mockResolvedValueOnce(json({commercial_enabled:false,authorization:null})).mockResolvedValueOnce(json({items:[],nextCursor:null,limit:30}));
  await render("unavailable",null);
  vi.useFakeTimers();
  const input=container.querySelector<HTMLInputElement>("#quick-product-search")!;
  const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value")?.set;
  await act(async()=>{setter?.call(input,"sin-coincidencia");input.dispatchEvent(new Event("input",{bubbles:true}));});
  expect(container.textContent).not.toContain("No se encontraron productos activos.");
  await act(async()=>{await vi.advanceTimersByTimeAsync(199);});
  expect(container.textContent).not.toContain("No se encontraron productos activos.");
  await act(async()=>{await vi.advanceTimersByTimeAsync(1);});
  expect(container.textContent).toContain("No se encontraron productos activos.");
  vi.useRealTimers();
 });
 it("remains usable when localStorage access throws",async()=>{
  vi.spyOn(Storage.prototype,"getItem").mockImplementation(()=>{throw new Error("storage blocked");});
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]})).mockResolvedValueOnce(json({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true},{id:"55555555-6666-4777-8888-999999999999",code:"second",name:"Secundario",is_active:true}]}));
  await render("unavailable",null);
  expect(container.querySelector(".quick-lookup-scope select")).not.toBeNull();
  expect(container.textContent).not.toContain("storage blocked");
 });
 it("opens the scanner and immediately searches without a duplicate debounce request",async()=>{
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]})).mockResolvedValueOnce(json({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true}]})).mockResolvedValueOnce(json({items:[product],nextCursor:null,limit:30}));
  await render("current","36.50000000");
  const scan=container.querySelector<HTMLButtonElement>(".quick-lookup-scan-button")!;
  expect(scan.disabled).toBe(false);await act(async()=>scan.click());
  expect(container.querySelector('[role="dialog"]')).not.toBeNull();
  await act(async()=>container.querySelector<HTMLButtonElement>('[role="dialog"] button')!.click());
  await settle();
  expect(container.querySelector<HTMLInputElement>("#quick-product-search")!.value).toBe("750123");
  expect(container.querySelector('[role="dialog"]')).toBeNull();expect(fetch).toHaveBeenCalledTimes(3);
  const url=String(vi.mocked(fetch).mock.calls[2]?.[0]);expect(url).toContain("q=750123");expect(url).toContain("sort=relevance");
  await act(async()=>{await new Promise(resolve=>setTimeout(resolve,230));});expect(fetch).toHaveBeenCalledTimes(3);
 });
 it("disables Escanear without an active warehouse",async()=>{
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]})).mockResolvedValueOnce(json({warehouses:[]}));
  await render("unavailable",null);expect(container.querySelector<HTMLButtonElement>(".quick-lookup-scan-button")?.disabled).toBe(true);
 });

 it("skips branch, warehouse and contingency fetches with locked scope and a null FX override while search and scan remain enabled",async()=>{
  vi.mocked(fetch).mockResolvedValueOnce(json({items:[product],nextCursor:null,limit:30})).mockResolvedValueOnce(json({items:[product],nextCursor:null,limit:30}));
  await render("unavailable",null,{lockedBranchId:BRANCH,lockedWarehouseId:WAREHOUSE,fxStateOverride:null});
  expect(container.querySelector<HTMLInputElement>("#quick-product-search")?.disabled).toBe(false);
  expect(container.querySelector<HTMLButtonElement>(".quick-lookup-scan-button")?.disabled).toBe(false);
  expect(container.textContent).not.toContain("Esta sucursal no tiene almacenes activos.");
  await search();
  expect(container.textContent).toContain("Café molido");
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(String(vi.mocked(fetch).mock.calls[0]?.[0])).toContain("/inventory?");
  await act(async()=>container.querySelector<HTMLButtonElement>(".quick-lookup-scan-button")!.click());
  await act(async()=>container.querySelector<HTMLButtonElement>('[role="dialog"] button')!.click());
  await settle();
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(String(vi.mocked(fetch).mock.calls[1]?.[0])).toContain("/inventory?");
 });
 it("uses a supplied active contingency rate without fetching FX when the BCV rate is unavailable",async()=>{
  const expiresAt=new Date(Date.now()+60*60*1000).toISOString();
  vi.mocked(fetch).mockResolvedValueOnce(json({items:[product],nextCursor:null,limit:30}));
  await render("unavailable",null,{lockedBranchId:BRANCH,lockedWarehouseId:WAREHOUSE,fxStateOverride:{commercial_enabled:true,authorization:{id:"fx-override",rate:"50.00000000",expires_at:expiresAt}}});
  await search();
  expect(container.textContent).toContain("Bs. 212,50");
  expect(container.textContent).toContain("tasa manual de contingencia (no oficial BCV)");
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(String(vi.mocked(fetch).mock.calls[0]?.[0])).toContain("/inventory?");
 });
 it("uses an active branch contingency rate when the BCV rate is unavailable",async()=>{
  const expiresAt=new Date(Date.now()+60*60*1000).toISOString();
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]}))
   .mockResolvedValueOnce(json({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true}]}))
   .mockResolvedValueOnce(json({commercial_enabled:true,authorization:{id:"fx-1",rate:"50.00000000",expires_at:expiresAt}}))
   .mockResolvedValueOnce(json({items:[product],nextCursor:null,limit:30}));
  await render("unavailable",null);await search();
  expect(container.textContent).toContain("Bs. 212,50");
  expect(container.textContent).toContain("tasa manual de contingencia (no oficial BCV)");
  expect(container.querySelector(".quick-lookup-fx-warning")).not.toBeNull();
  expect(container.textContent).toContain("Válida hasta");
  expect(fetch).toHaveBeenCalledTimes(4);
  expect(vi.mocked(fetch).mock.calls.slice(0,3).map(call=>String(call[0]))).toEqual([
   expect.stringContaining("/branches"),
   expect.stringContaining("/warehouses"),
   expect.stringContaining("/fx-contingency"),
  ]);
 });
 it("ignores an expired branch contingency authorization",async()=>{
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]}))
   .mockResolvedValueOnce(json({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true}]}))
   .mockResolvedValueOnce(json({commercial_enabled:true,authorization:{id:"fx-expired",rate:"50.00000000",expires_at:new Date(Date.now()-60_000).toISOString()}}))
   .mockResolvedValueOnce(json({items:[product],nextCursor:null,limit:30}));
  await render("unavailable",null);await search();
  expect(container.textContent).not.toContain("Bs. 212,50");
  expect(container.textContent).toContain("Tasa BCV no disponible; conversión suspendida");
  expect(container.textContent).not.toContain("tasa manual de contingencia");
 });
 it("always prefers a current official BCV rate over a manual contingency rate",async()=>{
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]}))
   .mockResolvedValueOnce(json({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true}]}))
   .mockResolvedValueOnce(json({items:[product],nextCursor:null,limit:30}));
  await render("current","36.50000000");await search();
  expect(container.textContent).toContain("Bs. 155,13");
  expect(container.textContent).not.toContain("tasa manual de contingencia");
  expect(fetch).toHaveBeenCalledTimes(3);
 });


 it("does not auto-agregar when the per-screen toggle is disabled",async()=>{
  const onScanAdd=vi.fn();
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]}))
   .mockResolvedValueOnce(json({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true}]}))
   .mockResolvedValueOnce(json({items:[{...product,available_quantity:"2.000"}],nextCursor:null,limit:30}));
  await render("current","36.50000000",{autoAddOnScan:false,onScanAdd});
  await act(async()=>container.querySelector<HTMLButtonElement>(".quick-lookup-scan-button")!.click());
  await act(async()=>container.querySelector<HTMLButtonElement>('[role="dialog"] button')!.click());
  await settle();
  expect(onScanAdd).not.toHaveBeenCalled();
  expect(container.querySelector<HTMLInputElement>("#quick-product-search")!.value).toBe("750123");
 });


 it("auto-agrega una coincidencia exacta escaneada, limpia el campo y devuelve el foco",async()=>{
  const onScanAdd=vi.fn();
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]}))
   .mockResolvedValueOnce(json({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true}]}))
   .mockResolvedValueOnce(json({items:[{...product,available_quantity:"2.000"}],nextCursor:null,limit:30}));
  await render("current","36.50000000",{autoAddOnScan:true,onScanAdd});
  await act(async()=>container.querySelector<HTMLButtonElement>(".quick-lookup-scan-button")!.click());
  await act(async()=>container.querySelector<HTMLButtonElement>('[role="dialog"] button')!.click());
  await settle();
  expect(onScanAdd).toHaveBeenCalledTimes(1);
  expect(onScanAdd).toHaveBeenCalledWith(expect.objectContaining({sku:"SKU-1"}));
  expect(container.querySelector<HTMLInputElement>("#quick-product-search")!.value).toBe("");
  expect(document.activeElement).toBe(container.querySelector("#quick-product-search"));
  expect(container.textContent).toContain("agregado al carrito");
 });
 it("does not auto-agregar agotados",async()=>{
  const onScanAdd=vi.fn();
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]}))
   .mockResolvedValueOnce(json({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true}]}))
   .mockResolvedValueOnce(json({items:[product],nextCursor:null,limit:30}));
  await render("current","36.50000000",{autoAddOnScan:true,onScanAdd});
  await act(async()=>container.querySelector<HTMLButtonElement>(".quick-lookup-scan-button")!.click());
  await act(async()=>container.querySelector<HTMLButtonElement>('[role="dialog"] button')!.click());
  await settle();
  expect(onScanAdd).not.toHaveBeenCalled();
  expect(container.textContent).toContain("agotado");
  expect(container.querySelector<HTMLInputElement>("#quick-product-search")!.value).toBe("750123");
 });


 it("does not auto-agregar during a manual text debounce",async()=>{
  const onScanAdd=vi.fn();
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]}))
   .mockResolvedValueOnce(json({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true}]}))
   .mockResolvedValueOnce(json({items:[{...product,available_quantity:"2.000"}],nextCursor:null,limit:30}));
  await render("current","36.50000000",{autoAddOnScan:true,onScanAdd});
  await search();
  expect(onScanAdd).not.toHaveBeenCalled();
 });
 it("rejects multiple exact scan matches without adding either product",async()=>{
  const onScanAdd=vi.fn();
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]}))
   .mockResolvedValueOnce(json({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true}]}))
   .mockResolvedValueOnce(json({items:[{...product,available_quantity:"2.000"},{...product,product_id:"00000000-0000-4000-8000-000000000002",sku:"SKU-2",available_quantity:"3.000"}],nextCursor:null,limit:30}));
  await render("current","36.50000000",{autoAddOnScan:true,onScanAdd});
  await act(async()=>container.querySelector<HTMLButtonElement>(".quick-lookup-scan-button")!.click());
  await act(async()=>container.querySelector<HTMLButtonElement>('[role="dialog"] button')!.click());
  await settle();
  expect(onScanAdd).not.toHaveBeenCalled();
  expect(container.textContent).toContain("varias coincidencias exactas");
 });


 it("ignores an obsolete scan response after the cashier starts typing manually",async()=>{
  const onScanAdd=vi.fn();
  let resolveInventory: ((response:Response)=>void) | undefined;
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]}))
   .mockResolvedValueOnce(json({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true}]}))
   .mockImplementationOnce(()=>new Promise<Response>(resolve=>{resolveInventory=resolve;}));
  await render("current","36.50000000",{autoAddOnScan:true,onScanAdd});
  await act(async()=>container.querySelector<HTMLButtonElement>(".quick-lookup-scan-button")!.click());
  await act(async()=>container.querySelector<HTMLButtonElement>('[role="dialog"] button')!.click());
  const input=container.querySelector<HTMLInputElement>("#quick-product-search")!;
  const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value")?.set;
  await act(async()=>{setter?.call(input,"manual");input.dispatchEvent(new Event("input",{bubbles:true}));});
  await act(async()=>{resolveInventory?.(json({items:[{...product,available_quantity:"2.000"}],nextCursor:null,limit:30}));});
  await settle();
  expect(onScanAdd).not.toHaveBeenCalled();
 });


 it("keeps the scan input and reports when the current cart cannot accept another unit",async()=>{
  const onScanAdd=vi.fn(() => false);
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]}))
   .mockResolvedValueOnce(json({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true}]}))
   .mockResolvedValueOnce(json({items:[{...product,available_quantity:"2.000"}],nextCursor:null,limit:30}));
  await render("current","36.50000000",{autoAddOnScan:true,onScanAdd});
  await act(async()=>container.querySelector<HTMLButtonElement>(".quick-lookup-scan-button")!.click());
  await act(async()=>container.querySelector<HTMLButtonElement>('[role="dialog"] button')!.click());
  await settle();
  expect(onScanAdd).toHaveBeenCalledTimes(1);
  expect(container.querySelector<HTMLInputElement>("#quick-product-search")!.value).toBe("750123");
  expect(container.textContent).toContain("no se agregó");
 });

 it("processes continuous scans FIFO despite a slow first response and counts only successful additions",async()=>{
  const onScanAdd=vi.fn();
  let resolveFirst:((response:Response)=>void)|undefined,resolveSecond:((response:Response)=>void)|undefined;
  vi.mocked(fetch).mockResolvedValueOnce(json({branches:[{id:BRANCH,name:"Central",slug:"central"}]}))
   .mockResolvedValueOnce(json({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true}]}))
   .mockImplementationOnce(()=>new Promise<Response>(resolve=>{resolveFirst=resolve;}))
   .mockImplementationOnce(()=>new Promise<Response>(resolve=>{resolveSecond=resolve;}));
  await render("current","36.50000000",{autoAddOnScan:true,continuousScan:true,onScanAdd});
  await act(async()=>container.querySelector<HTMLButtonElement>(".quick-lookup-scan-button")!.click());
  const scan=container.querySelector<HTMLButtonElement>('[role="dialog"] button')!;
  await act(async()=>{scan.click();scan.click();});
  expect(fetch).toHaveBeenCalledTimes(3);
  await act(async()=>{resolveFirst?.(json({items:[{...product,available_quantity:"2.000"}],nextCursor:null,limit:30}));});
  await settle();
  expect(fetch).toHaveBeenCalledTimes(4);
  await act(async()=>{resolveSecond?.(json({items:[{...product,price_usd:"0.0000",available_quantity:"2.000"}],nextCursor:null,limit:30}));});
  await settle();
  expect(onScanAdd).toHaveBeenCalledTimes(1);
  expect(container.textContent).toContain("Agregados: 1");
  expect(container.textContent).toContain("no tiene un precio válido (> 0)");
 });

});
