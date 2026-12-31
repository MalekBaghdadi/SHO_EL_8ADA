import { useEffect } from "react";
import type { Mode } from "../types";
import { usePersisted } from "./storage";

export type Theme = "auto" | "light" | "dark";

/** Puts the theme and mode on <html>, and colors the browser bar to match the header. */
export function useTheme(mode: Mode) {
  const [theme, setTheme] = usePersisted<Theme>("theme", "auto");
  useEffect(() => {
    const root = document.documentElement;
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      root.dataset.theme = theme === "auto" ? (system.matches ? "dark" : "light") : theme;
      root.dataset.mode = mode;
      const band = getComputedStyle(root).getPropertyValue("--band").trim();
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", band);
    };
    apply();
    system.addEventListener("change", apply);
    return () => system.removeEventListener("change", apply);
  }, [theme, mode]);
  return [theme, setTheme] as const;
}
