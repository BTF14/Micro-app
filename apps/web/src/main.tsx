import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import ErrorBoundary from "./ErrorBoundary";
import "./styles.css";

try {
  document.documentElement.dataset.theme = window.localStorage.getItem("micro-app:theme") === "dark" ? "dark" : "light";
} catch {
  document.documentElement.dataset.theme = "light";
}

const root = document.getElementById("root");

if (!root) {
  throw new Error("No se encontró el contenedor raíz de Micro app.");
}

createRoot(root).render(
  <React.StrictMode>
    <ErrorBoundary><App /></ErrorBoundary>
  </React.StrictMode>,
);

if (typeof navigator !== "undefined" && "serviceWorker" in navigator && !__MICRO_APP_IS_PREVIEW__) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("/sw.js").catch(() => {
      // PWA registration is progressive enhancement; never block application startup.
    });
  }, { once: true });
}
