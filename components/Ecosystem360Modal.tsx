"use client";
import { useEffect, useRef, useState } from "react";
import { Viewer } from "@photo-sphere-viewer/core";
import { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";
import { AutorotatePlugin } from "@photo-sphere-viewer/autorotate-plugin";
import "@photo-sphere-viewer/core/index.css";
import "@photo-sphere-viewer/markers-plugin/index.css";
import { ECOSYSTEMS, type EcosystemId, type Hotspot } from "../data/panoramas";

type Status = "checking" | "ready" | "missing";
const glass = "bg-white/60 backdrop-blur-md border border-white/50 text-[#111111] shadow-sm";

export default function Ecosystem360Modal({ id, onClose }: { id: EcosystemId; onClose: () => void }) {
  const eco = ECOSYSTEMS[id];
  const box = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [status, setStatus] = useState<Status>("checking");
  const [spot, setSpot] = useState<Hotspot | null>(null);
  const mapHref = `/atlas.html#aimag=${encodeURIComponent(eco.aimag)}`;

  // Escape key, scroll lock, initial focus
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    return () => { removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  // Is the panorama file there yet?
  useEffect(() => {
    let alive = true;
    setStatus("checking"); setSpot(null);
    fetch(eco.src, { method: "HEAD" })
      .then((r) => alive && setStatus(r.ok && (r.headers.get("content-type") ?? "").startsWith("image") ? "ready" : "missing"))
      .catch(() => alive && setStatus("missing"));
    return () => { alive = false; };
  }, [eco.src]);

  // Photo Sphere Viewer
  useEffect(() => {
    if (status !== "ready" || !box.current) return;
    const viewer = new Viewer({
      container: box.current,
      panorama: eco.src,
      navbar: false,
      defaultZoomLvl: 35,
      minFov: 35,
      maxFov: 100,
      mousewheelCtrlKey: false,
      touchmoveTwoFingers: false,
      loadingTxt: "",
      plugins: [
        [MarkersPlugin, {
          markers: eco.hotspots.map((h) => ({
            id: h.id,
            position: { yaw: h.yaw, pitch: h.pitch },
            html: '<span class="psv-spot"></span>',
            size: { width: 28, height: 28 },
            anchor: "center center",
            tooltip: h.title,
          })),
        }],
        [AutorotatePlugin, { autorotateSpeed: "0.5rpm", autostartDelay: 1500, autostartOnIdle: false }],
      ],
    });
    const markers = viewer.getPlugin<MarkersPlugin>(MarkersPlugin);
    markers.addEventListener("select-marker", ({ marker }) => setSpot(eco.hotspots.find((h) => h.id === marker.id) ?? null));
    markers.addEventListener("unselect-marker", () => setSpot(null));
    return () => viewer.destroy();
  }, [status, eco]);

  return (
    <div role="dialog" aria-modal="true" aria-label={`${eco.aimag} 360° view`} className="fixed inset-0 z-[100] bg-[#F4F6F4] font-[Inter,system-ui,sans-serif]">
      {status === "ready" && <div ref={box} className="absolute inset-0" />}
      {status === "checking" && <p className="absolute inset-0 grid place-items-center text-sm text-[#111111]/60">Loading 360° view…</p>}
      {status === "missing" && (
        <div className="absolute inset-0 grid place-items-center p-6">
          <div className="max-w-md rounded-3xl border border-black/10 bg-white p-8 text-center text-[#111111] shadow-sm">
            <span className="inline-block rounded-full bg-[#2F4534]/10 px-3 py-1 text-xs font-semibold text-[#2F4534]">360° view coming soon</span>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em]">{eco.aimag}</h2>
            <p className="mt-2 text-[#111111]/70">{eco.ecosystem}. We’re still adding this panorama. In the meantime, you can find {eco.aimag} on the 3D map.</p>
            <a href={mapHref} className="mt-6 inline-block rounded-full bg-[#2F4534] px-6 py-3 font-medium text-white transition hover:scale-[1.02]">Jump to {eco.aimag} on the 3D Map</a>
          </div>
        </div>
      )}

      <div className={`absolute left-4 top-4 z-10 rounded-full px-4 py-2 text-sm font-medium md:left-6 md:top-6 ${glass}`}>{eco.aimag} • {eco.ecosystem}</div>
      <button ref={closeBtn} onClick={onClose} className={`absolute right-4 top-4 z-10 rounded-full px-4 py-2 text-sm font-medium transition hover:scale-[1.03] md:right-6 md:top-6 ${glass}`}>Close (ESC)</button>

      {status === "ready" && (
        <>
          <a href={mapHref} className={`absolute bottom-4 left-4 z-10 rounded-full px-5 py-3 text-sm font-medium transition hover:scale-[1.03] md:bottom-6 md:left-6 ${glass}`}>Open on 3D Map</a>
          <p className="pointer-events-none absolute bottom-24 left-1/2 z-10 -translate-x-1/2 text-xs text-white/90 drop-shadow md:bottom-7">
            Drag to look around · scroll to zoom · tap a dot · {eco.credit}
          </p>
          {spot && (
            <aside className={`absolute bottom-20 right-4 z-10 max-w-sm rounded-2xl p-5 md:bottom-6 md:right-6 ${glass} bg-white/80`} aria-live="polite">
              <button onClick={() => setSpot(null)} aria-label="Dismiss" className="absolute right-3 top-2 text-lg opacity-60 hover:opacity-100">×</button>
              <h3 className="pr-6 text-lg font-semibold tracking-[-0.02em]">{spot.title}</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-[#111111]/80">{spot.fact}</p>
              <a href={spot.lesson} className="mt-3 inline-block text-sm font-semibold text-[#2F4534] underline-offset-4 hover:underline">Read Lesson →</a>
            </aside>
          )}
        </>
      )}
    </div>
  );
}
