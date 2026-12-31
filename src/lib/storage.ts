import { useEffect, useState } from "react";

const PREFIX = "sho-el-8ada:v2:";

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Saved objects keep their values, but pick up fields added in newer versions of the app. */
function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    const saved = JSON.parse(raw) as unknown;
    if (isObject(fallback)) return isObject(saved) ? ({ ...fallback, ...saved } as T) : fallback;
    return Array.isArray(saved) === Array.isArray(fallback) ? (saved as T) : fallback;
  } catch {
    return fallback;
  }
}

/** useState that survives reloads. Storage failures (private mode, quota) are ignored. */
export function usePersisted<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => read(key, fallback));
  useEffect(() => {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* not fatal */
    }
  }, [key, value]);
  return [value, setValue] as const;
}
