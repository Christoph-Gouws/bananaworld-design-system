// The gallery page: draws the one surface named by ?surface=<id>, then marks the page ready (data-render-ready) once timed
// parts have settled. An id with no entry marks the page data-render-missing, and render-surfaces.mjs skips it.
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { GalleryLinkPending } from "./next-link";
import { SURFACES, type GallerySurface } from "./surfaces";
import "./gallery.css";

function useSettled(ms: number): boolean {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(true), ms);
    return () => clearTimeout(timer);
  }, [ms]);
  return settled;
}

function Surface({ entry }: { entry: GallerySurface }) {
  const settled = useSettled(entry.settleMs ?? 0);
  return (
    <GalleryLinkPending.Provider value={entry.linksWaiting ?? false}>
      <div data-surface={entry.surface ?? "browser"} {...(settled ? { "data-render-ready": "" } : {})}>
        {entry.draw()}
      </div>
    </GalleryLinkPending.Provider>
  );
}

const id = new URLSearchParams(globalThis.location.search).get("surface") ?? "";
const entry = Object.hasOwn(SURFACES, id) ? SURFACES[id] : undefined;
const root = document.getElementById("root")!;
if (!entry) root.setAttribute("data-render-missing", id);
else {
  if (entry.theme) document.documentElement.setAttribute("data-theme", entry.theme);
  createRoot(root).render(
    <StrictMode>
      <Surface entry={entry} />
    </StrictMode>,
  );
}
