import { useSyncExternalStore } from "react";

const QUERY = "(hover: hover) and (pointer: fine)";

/** True for a mouse or trackpad. A phone fires mouseenter on tap but never
 * mouseleave, so hover-keyed motion there would start and never stop. */
export function useCanHover(): boolean {
  return useSyncExternalStore(
    (callback) => {
      const mediaQuery = window.matchMedia(QUERY);
      mediaQuery.addEventListener("change", callback);
      return () => mediaQuery.removeEventListener("change", callback);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
