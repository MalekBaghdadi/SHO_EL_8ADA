import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource/lalezar/arabic-400.css";
import "./index.css";
import App from "./App";
import { keepUpdated } from "./lib/update";

// Photos were re-shot in version 3; drop the copies older versions kept.
if ("caches" in window) void caches.delete("photos");

keepUpdated();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
