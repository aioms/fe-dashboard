import { useSyncExternalStore } from "react";

function getDarkModeSnapshot() {
  if (typeof document === "undefined") return false;
  return document.documentElement.dataset.mode === "dark" ||
    document.documentElement.classList.contains("dark");
}

function subscribeToDarkMode(onChange: () => void) {
  if (typeof document === "undefined" || typeof MutationObserver === "undefined") {
    return () => undefined;
  }

  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "data-mode"],
  });

  return () => observer.disconnect();
}

export default function useInventoryAnalysisDarkMode() {
  return useSyncExternalStore(subscribeToDarkMode, getDarkModeSnapshot, () => false);
}
