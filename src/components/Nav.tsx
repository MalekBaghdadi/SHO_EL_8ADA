import type { Tab } from "../lib/router";
import { HeartIcon, PlateIcon, SearchIcon, WeekIcon } from "./Icons";

const TABS: { tab: Tab; label: string; Icon: typeof PlateIcon }[] = [
  { tab: "decide", label: "Decide", Icon: PlateIcon },
  { tab: "browse", label: "Browse", Icon: SearchIcon },
  { tab: "week", label: "My week", Icon: WeekIcon },
  { tab: "saved", label: "Saved", Icon: HeartIcon },
];

export default function Nav({ current }: { current: Tab }) {
  return (
    <nav className="nav" aria-label="Main">
      {TABS.map(({ tab, label, Icon }) => (
        <a key={tab} href={tab === "decide" ? "#/" : `#/${tab}`} aria-current={current === tab ? "page" : undefined}>
          <Icon size={24} />
          {label}
        </a>
      ))}
    </nav>
  );
}
