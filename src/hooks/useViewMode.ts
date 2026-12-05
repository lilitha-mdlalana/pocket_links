import { useCallback, useEffect, useState } from "react";

export type ViewMode = "list" | "grid";
const KEY = "pocketlinks:view";

// List or grid, remembered across pages and visits.
export function useViewMode(): [ViewMode, (mode: ViewMode) => void] {
  const [mode, setMode] = useState<ViewMode>("list");

  useEffect(() => {
    const saved = window.localStorage.getItem(KEY);
    if (saved === "grid" || saved === "list") setMode(saved);
  }, []);

  const update = useCallback((next: ViewMode) => {
    setMode(next);
    try {
      window.localStorage.setItem(KEY, next);
    } catch {
      // Storage can be unavailable (private mode); the choice still applies to this page.
    }
  }, []);

  return [mode, update];
}
