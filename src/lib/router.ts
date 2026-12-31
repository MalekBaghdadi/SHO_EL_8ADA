import { useEffect, useState } from "react";

export type Tab = "decide" | "browse" | "week" | "saved";
export interface Route {
  tab: Tab;
  dish?: string;
  /** The dish was just chosen, so celebrate it. */
  picked?: boolean;
}

const TABS: Tab[] = ["decide", "browse", "week", "saved"];
let lastTab: Tab = "decide";
let depth = 0; // screens we opened ourselves, so "back" never leaves the app

function parse(): Route {
  const [first, id] = location.hash.replace(/^#\/?/, "").split("/");
  if ((first === "dish" || first === "pick") && id) {
    return { tab: lastTab, dish: decodeURIComponent(id), picked: first === "pick" };
  }
  lastTab = TABS.includes(first as Tab) ? (first as Tab) : "decide";
  return { tab: lastTab };
}

export function go(path: string) {
  depth++;
  location.hash = `#/${path}`;
}

/** Close the dish page. On a shared link there is nothing behind it, so open the tab instead. */
export function back() {
  if (depth > 0) {
    depth--;
    history.back();
  } else {
    location.replace(`#/${lastTab === "decide" ? "" : lastTab}`);
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const onChange = () => setRoute(parse());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}
