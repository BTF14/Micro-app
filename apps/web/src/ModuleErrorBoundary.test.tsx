// @vitest-environment jsdom
import { act, createElement, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModuleErrorBoundary } from "./App";

let container: HTMLDivElement;
let root: Root;

function ViewHarness() {
  const [view, setView] = useState("broken");
  return createElement("div", null,
    createElement("button", { type: "button", onClick: () => setView("healthy") }, "Cambiar vista"),
    createElement(ModuleErrorBoundary, {
      key: view,
      children: view === "broken" ? createElement(BrokenModule) : createElement("p", null, "Módulo recuperado"),
    }),
  );
}

function BrokenModule(): never {
  throw new Error("fallo de módulo simulado");
}

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.restoreAllMocks();
});

describe("ModuleErrorBoundary", () => {
  it("clears a recoverable module error when the view key changes", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => root.render(createElement(ViewHarness)));
    expect(container.textContent).toContain("No se pudo cargar este módulo");
    await act(async () => {
      container.querySelector("button")?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(container.textContent).toContain("Módulo recuperado");
    expect(container.textContent).not.toContain("No se pudo cargar este módulo");
  });
});
