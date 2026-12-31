import type { ReactNode } from "react";

type P = { size?: number };

function Svg({ size = 22, stroke = 2.1, children }: P & { stroke?: number; children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

export const XIcon = (p: P) => (
  <Svg {...p} stroke={2.5}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);
export const CheckIcon = (p: P) => (
  <Svg {...p} stroke={2.6}>
    <path d="M5 12.5l4.5 4.5L19 7" />
  </Svg>
);
export const PlusIcon = (p: P) => (
  <Svg {...p} stroke={2.4}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
);
export const MinusIcon = (p: P) => (
  <Svg {...p} stroke={2.4}>
    <path d="M5 12h14" />
  </Svg>
);
export const BackIcon = (p: P) => (
  <Svg {...p} stroke={2.4}>
    <path d="M14.5 5.5L8 12l6.5 6.5" />
  </Svg>
);
export const ChevronIcon = (p: P) => (
  <Svg {...p} stroke={2.4}>
    <path d="M6 9.5l6 6 6-6" />
  </Svg>
);
export const ArrowOutIcon = (p: P) => (
  <Svg {...p} stroke={2.3}>
    <path d="M8 16L16.5 7.5M9.5 7h7.5v7.5" />
  </Svg>
);

export const UndoIcon = (p: P) => (
  <Svg {...p}>
    <path d="M9 14L4 9l5-5" />
    <path d="M4 9h10.5a5.5 5.5 0 010 11H11" />
  </Svg>
);

export const SwapIcon = (p: P) => (
  <Svg {...p}>
    <path d="M4 9h14l-3.5-3.5" />
    <path d="M20 15H6l3.5 3.5" />
  </Svg>
);

const heart = "M12 20.3s-7.8-4.7-7.8-10.4A4.4 4.4 0 0112 7.2a4.4 4.4 0 017.8 2.7c0 5.7-7.8 10.4-7.8 10.4z";
export const HeartIcon = ({ size = 22, filled = false }: P & { filled?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2.1} strokeLinejoin="round" aria-hidden>
    <path d={heart} />
  </svg>
);

export const InfoIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 11v5M12 8h.01" />
  </Svg>
);

const pip = (cx: number, cy: number) => <circle cx={cx} cy={cy} r="1.3" fill="currentColor" stroke="none" />;
export const DiceIcon = (p: P) => (
  <Svg {...p}>
    <rect x="4" y="4" width="16" height="16" rx="4" />
    {pip(9, 9)}
    {pip(15, 9)}
    {pip(12, 12)}
    {pip(9, 15)}
    {pip(15, 15)}
  </Svg>
);

export const PinIcon = (p: P) => (
  <Svg {...p}>
    <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z" />
    <circle cx="12" cy="10" r="2.3" />
  </Svg>
);

export const BookIcon = (p: P) => (
  <Svg {...p}>
    <path d="M5 4.5h9.5a3 3 0 013 3V20H8a3 3 0 01-3-3z" />
    <path d="M5 17a3 3 0 013-3h9.5" />
  </Svg>
);

export const PlayIcon = (p: P) => (
  <Svg {...p}>
    <rect x="3.5" y="5.5" width="17" height="13" rx="3.5" />
    <path d="M10.5 9.3v5.4l4.4-2.7z" fill="currentColor" />
  </Svg>
);

export const ShareIcon = (p: P) => (
  <Svg {...p}>
    <path d="M12 15V4M7.5 8.5L12 4l4.5 4.5" />
    <path d="M5 13v5a2 2 0 002 2h10a2 2 0 002-2v-5" />
  </Svg>
);

export const SearchIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4 4" />
  </Svg>
);

export const WeekIcon = (p: P) => (
  <Svg {...p}>
    <rect x="4" y="5.5" width="16" height="14.5" rx="3" />
    <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M8 14h3M8 17h6" />
  </Svg>
);

/** A plate with a fork and a knife: the Decide tab. */
export const PlateIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="4.8" />
    <path d="M3.5 4.5v4.2c0 1 .7 1.6 1.5 1.6s1.5-.6 1.5-1.6V4.5M5 10.3v9.2M19.8 19.5v-6.2M19.8 13.3c-1.5 0-2.1-1.4-2.1-3.9 0-2.7.8-4.9 2.1-4.9z" />
  </Svg>
);

/** Stacked lunch tins: the work mode. */
export const BoxIcon = (p: P) => (
  <Svg {...p}>
    <path d="M8 7V5.2C8 4 8.9 3.5 9.8 3.5h4.4c.9 0 1.8.5 1.8 1.7V7" />
    <rect x="4" y="7" width="16" height="6.5" rx="2" />
    <rect x="5" y="13.5" width="14" height="6.5" rx="2" />
    <path d="M12 9.2v2" />
  </Svg>
);

export const DumbbellIcon = (p: P) => (
  <Svg {...p} stroke={2.5}>
    <path d="M9 12h6M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5" />
  </Svg>
);

export const FridgeIcon = (p: P) => (
  <Svg {...p}>
    <rect x="6" y="3.5" width="12" height="17" rx="2.5" />
    <path d="M6 10h12M9 6v1.5M9 12.5V15" />
  </Svg>
);

export const ClockIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </Svg>
);

export const HeatIcon = (p: P) => (
  <Svg {...p}>
    <path d="M8 4.5c-1.8 2 1.8 3.5 0 6M12.5 4.5c-1.8 2 1.8 3.5 0 6M17 4.5c-1.8 2 1.8 3.5 0 6M4 14h16M6 14c0 3.5 2.5 5.5 6 5.5s6-2 6-5.5" />
  </Svg>
);

export const SlidersIcon = (p: P) => (
  <Svg {...p}>
    <path d="M4 8h8M18 8h2M4 16h2M12 16h8" />
    <circle cx="15" cy="8" r="2.6" />
    <circle cx="9" cy="16" r="2.6" />
  </Svg>
);
