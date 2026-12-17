// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import {act} from "react";
import {createRoot,type Root} from "react-dom/client";
import PendingInvitations from "./PendingInvitations";
import {apiRequest} from "./auth";
vi.mock("./auth",()=>({apiRequest:vi.fn()}));
let root:Root,container:HTMLDivElement;
const invitation={id:"invite/one",organization_id:"org-1",organization_name:"Comercio",organization_slug:"comercio",role:"cashier" as const,note:null,created_at:"2026-12-17T10:00:00Z"};
beforeEach(()=>{container=document.createElement("div");document.body.appendChild(container);root=createRoot(container);vi.mocked(apiRequest).mockImplementation(async(path:string)=>path==="/api/auth/invitations"?{invitations:[invitation]} as never:undefined as never)});
afterEach(async()=>{await act(async()=>root.unmount());container.remove();vi.restoreAllMocks()});
describe("PendingInvitations",()=>{
 it("loads invitations and responds through apiRequest",async()=>{
  await act(async()=>root.render(<PendingInvitations/>));
  const toggle=container.querySelector<HTMLButtonElement>('button[aria-controls="pending-invitations-panel"]')!;
  await act(async()=>toggle.click());
  expect(apiRequest).toHaveBeenCalledWith("/api/auth/invitations");
  expect(container.textContent).toContain("Comercio");
  const reject=Array.from(container.querySelectorAll("button")).find(b=>b.textContent==="Rechazar")!;
  await act(async()=>reject.click());
  expect(apiRequest).toHaveBeenLastCalledWith("/api/auth/invitations/invite%2Fone/respond",{method:"POST",body:JSON.stringify({accept:false})});
  expect(container.textContent).not.toContain("Comercio");
 });
});
