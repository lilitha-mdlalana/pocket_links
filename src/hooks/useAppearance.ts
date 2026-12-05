import { useColorMode } from "@chakra-ui/react";
import { useCallback, useEffect, useState } from "react";

export type Appearance = "system" | "light" | "dark";
const KEY = "pocketlinks:appearance";

// Light, dark, or follow the device. Chakra stores the resolved mode; this
// remembers whether the visitor chose "system" so it keeps following it.
export function useAppearance(): [Appearance, (a: Appearance) => void] {
  const { setColorMode } = useColorMode();
  const [appearance, setAppearance] = useState<Appearance>("system");

  useEffect(() => {
    const saved = window.localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark" || saved === "system") setAppearance(saved);
  }, []);

  const choose = useCallback(
    (next: Appearance) => {
      setAppearance(next);
      setColorMode(next);
      try {
        window.localStorage.setItem(KEY, next);
      } catch {
        // Private mode: the choice still applies until the tab closes.
      }
    },
    [setColorMode],
  );

  return [appearance, choose];
}
