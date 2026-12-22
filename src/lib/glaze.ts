import { useSyncExternalStore } from "react";
import type { GlazeFinishId } from "@/components/site/tileVoxels";

/**
 * The glaze the whole site is wearing. Picking a tile in the 3D scene writes
 * data-glaze on <html>; styles.css turns that into colours.
 */
let current: GlazeFinishId = "cobalt";
const listeners = new Set<() => void>();

export function setGlaze(next: GlazeFinishId): void {
  if (next === current) return;
  current = next;
  document.documentElement.dataset["glaze"] = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useGlaze(): GlazeFinishId {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => "cobalt",
  );
}
