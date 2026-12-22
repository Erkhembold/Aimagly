"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import GEO from "../data/atlasGeo.json";
import R from "../data/atlasRegions.json";
import { useLang } from "../lib/i18n";

// Port of the original public/atlas.html 3D map: same boundaries, extrusion heights,
// camera model, picking and Relief / NDVI / Risk layers. The engine is bundled (no CDN).
const RISK_C = { high: "#DC2626", watch: "#D97706", ok: "#16A34A" };
const RELIEF_C = ["#cfd4dc", "#c3c9d2", "#b7bec9", "#abb3bf", "#9fa8b5"];
const ndviC = (v) => (v < 0.14 ? "#d9c9a3" : v < 0.24 ? "#c9c77c" : v < 0.34 ? "#9dbd62" : v < 0.44 ? "#5ea853" : "#2f7d3b");
const DEFAULT_SEL = 13; // Ömnögovi, as in the original
const LAYERS = ["relief", "ndvi", "risk"];

export default function Atlas3D() {
  const { lang, t } = useLang();
  const stageRef = useRef(null);
  const api = useRef(null);
  const [sel, setSel] = useState(DEFAULT_SEL);
  const [layer, setLayer] = useState("relief");
  const [failed, setFailed] = useState(false);
  const state = useRef({ sel, layer });
  state.current = { sel, layer };

  useEffect(() => {
    const el = stageRef.current;
    let raf = 0, ren, onResize, ro;
    try {
      ren = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      ren.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      el.prepend(ren.domElement);
      const sc = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 500);
      // Light intensities are scaled by PI to match the original look on the current three.js lighting model.
      sc.add(new THREE.HemisphereLight(0xffffff, 0x8b95a5, 0.85 * Math.PI));
      const d = new THREE.DirectionalLight(0xffffff, 0.4 * Math.PI);
      d.position.set(-20, 30, 10);
      sc.add(d);
      const P = ([x, y]) => new THREE.Vector2((x - 103.8) * 0.685, y - 46.8);
      const meshes = [];
      R.forEach((r, i) => {
        const shapes = GEO[i].map((poly) => {
          const s = new THREE.Shape(poly[0].map(P));
          s.holes = poly.slice(1).map((h) => new THREE.Path(h.map(P)));
          return s;
        });
        const g = new THREE.ExtrudeGeometry(shapes, { depth: 0.3 + r.h * 0.16, bevelEnabled: false });
        g.rotateX(-Math.PI / 2);
        const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial());
        m.userData.i = i;
        m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 30), new THREE.LineBasicMaterial({ color: 0xffffff })));
        g.computeBoundingBox();
        m.userData.c = g.boundingBox.getCenter(new THREE.Vector3());
        sc.add(m);
        meshes.push(m);
      });

      let yaw = 0, pitch = 0.95, dist = 30, goal = 30, wheel = false, down = null, moved = 0;
      const at = new THREE.Vector3(), to = new THREE.Vector3();
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const home = () => { to.set(0, 0, 0); yaw = 0; pitch = 0.95; goal = Math.max(26, 32 / cam.aspect); };
      const paint = () => {
        const { sel: s, layer: l } = state.current;
        meshes.forEach((m, i) => {
          const r = R[i], on = i === s;
          m.material.color.set(on ? "#22a85a" : l === "ndvi" ? ndviC(r.v) : l === "risk" ? RISK_C[r.risk] : RELIEF_C[r.h - 1]);
          m.position.y = on ? 0.6 : 0;
        });
      };
      const focus = (i) => { to.copy(meshes[i].userData.c); goal = 14; };
      const zoom = (f) => { goal = Math.max(8, Math.min(80, goal * f)); };
      const size = () => {
        const w = el.clientWidth, h = el.clientHeight;
        if (!w || !h) return;
        ren.setSize(w, h);
        cam.aspect = w / h;
        cam.updateProjectionMatrix();
      };
      onResize = size;
      window.addEventListener("resize", size);
      ro = new ResizeObserver(size);
      ro.observe(el);
      size(); home(); dist = goal; paint();

      const c = ren.domElement, ray = new THREE.Raycaster();
      c.style.display = "block";
      c.onpointerdown = (e) => { down = [e.clientX, e.clientY]; moved = 0; wheel = true; c.setPointerCapture(e.pointerId); };
      c.onpointermove = (e) => {
        if (!down) return;
        const dx = e.clientX - down[0], dy = e.clientY - down[1];
        moved += Math.abs(dx) + Math.abs(dy);
        yaw -= dx * 0.006;
        pitch = Math.max(0.45, Math.min(1.45, pitch + dy * 0.005));
        down = [e.clientX, e.clientY];
      };
      c.onpointercancel = () => { down = null; };
      c.onpointerup = (e) => {
        down = null;
        if (moved > 6) return;
        const b = c.getBoundingClientRect();
        ray.setFromCamera({ x: ((e.clientX - b.left) / b.width) * 2 - 1, y: 1 - ((e.clientY - b.top) / b.height) * 2 }, cam);
        const h = ray.intersectObjects(meshes)[0];
        if (h) { const i = h.object.userData.i; setSel(i); focus(i); }
      };
      c.onpointerleave = () => { wheel = false; };
      c.addEventListener("wheel", (e) => { if (wheel) { e.preventDefault(); zoom(e.deltaY > 0 ? 1.08 : 0.93); } }, { passive: false });

      api.current = { paint, focus, zoom, home };
      const loop = () => {
        const k = calm ? 1 : 0.08;
        at.lerp(to, k);
        dist += (goal - dist) * k;
        cam.position.set(at.x + dist * Math.cos(pitch) * Math.sin(yaw), at.y + dist * Math.sin(pitch), at.z + dist * Math.cos(pitch) * Math.cos(yaw));
        cam.lookAt(at);
        ren.render(sc, cam);
        raf = requestAnimationFrame(loop);
      };
      loop();

      // Deep link from lessons: /map?aimag=Selenge
      const want = R.findIndex((r) => r.n === new URLSearchParams(location.search).get("aimag"));
      if (want >= 0) { setSel(want); state.current.sel = want; paint(); focus(want); }
    } catch (e) {
      setFailed(true);
    }
    return () => {
      cancelAnimationFrame(raf);
      if (onResize) window.removeEventListener("resize", onResize);
      if (ro) ro.disconnect();
      if (ren) { ren.dispose(); ren.domElement.remove(); }
      api.current = null;
    };
  }, []);

  useEffect(() => { api.current?.paint(); }, [sel, layer]);

  const r = R[sel];
  const name = lang === "mn" ? r.mn : r.n;
  const sub = lang === "mn" ? r.n : r.mn;
  const riskLabel = { high: t("map.riskHigh"), watch: t("map.riskWatch"), ok: t("map.riskOk") }[r.risk];
  const pts = [0.3, 0.3, 0.35, 0.55, 0.8, 1.15, 1.5, 1.55, 1.2, 0.75, 0.4, 0.3].map((m, x) => `${x * 30},${68 - Math.min(r.v * m, 0.8) * 80}`).join(" ");
  const pill = (on) => `rounded-full border border-[var(--line)] px-4 py-2 text-sm font-medium transition ${on ? "bg-[var(--sage)] text-white" : "bg-[var(--pill)] hover:opacity-80"}`;
  const choose = (i) => { setSel(i); api.current?.focus(i); };

  return (
    <section aria-label="3D map" className="grid border-b border-[var(--line)] md:grid-cols-[1fr_380px]">
      <div className="relative h-[70vh] min-h-[480px] overflow-hidden md:h-[calc(100vh-64px)] md:max-h-[820px]">
        <div ref={stageRef} className="absolute inset-0 touch-pan-y" />
        {failed && <p className="absolute left-6 top-[45%] max-w-sm">{t("map.fail")}</p>}
        <div className="pointer-events-none absolute left-6 top-5 max-w-[440px]">
          <h1 className="text-[clamp(1.75rem,3.4vw,2.6rem)] font-semibold leading-[1.05] tracking-[-0.04em]">{t("map.title")}</h1>
          <p className="mt-3 text-sm opacity-70">{t("map.intro")}</p>
        </div>
        <select aria-label={t("map.pick")} value={sel} onChange={(e) => choose(+e.target.value)} className="absolute right-4 top-4 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm">
          {R.map((x, i) => <option key={x.n} value={i}>{lang === "mn" ? x.mn : x.n}</option>)}
        </select>
        <div className="absolute bottom-5 left-6 flex flex-wrap gap-1.5">
          {LAYERS.map((l) => <button key={l} aria-pressed={layer === l} onClick={() => setLayer(l)} className={pill(layer === l)}>{t(`layer.${l === "ndvi" ? "green" : l}`)}</button>)}
          <button aria-label={t("map.zoomIn")} onClick={() => api.current?.zoom(0.8)} className={pill(false)}>+</button>
          <button aria-label={t("map.zoomOut")} onClick={() => api.current?.zoom(1.25)} className={pill(false)}>−</button>
          <button onClick={() => api.current?.home()} className={pill(false)}>{t("map.reset")}</button>
        </div>
        <div className="absolute bottom-5 right-4 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-xs">
          {layer === "risk" ? (
            <><span style={{ color: RISK_C.high }}>■ {t("map.high")}</span> <span style={{ color: RISK_C.watch }}>■ {t("map.watch")}</span> <span style={{ color: RISK_C.ok }}>■ {t("map.ok")}</span></>
          ) : layer === "ndvi" ? t("map.legendNdvi") : t("map.legendRelief")}
        </div>
      </div>

      <aside aria-live="polite" className="overflow-auto border-t border-[var(--line)] p-6 md:max-h-[820px] md:border-l md:border-t-0">
        <h2 className="text-3xl font-semibold tracking-[-0.03em]">{name}</h2>
        <p className="text-sm opacity-60">{sub}</p>
        <span className="mt-3 inline-block rounded-md border px-2 py-0.5 text-xs font-bold" style={{ color: RISK_C[r.risk], borderColor: RISK_C[r.risk] }}>{riskLabel}</span>
        <dl className="my-5 grid grid-cols-2 border-t border-[var(--line)]">
          {[[t("map.meanNdvi"), r.v.toFixed(2), true], [t("map.area"), `${r.area.toLocaleString("en")} km²`, true], [t("map.capital"), r.cap], [t("map.terrain"), r.t]].map(([k, v, big]) => (
            <div key={k} className="border-b border-[var(--line)] py-3 pr-2">
              <dt className="text-xs opacity-60">{k}</dt>
              <dd className={`font-semibold ${big ? "text-xl" : "text-base"}`}>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs opacity-60">{t("map.curve")}</p>
        <svg viewBox="-4 0 338 72" width="100%" role="img" aria-label={t("map.curve")}><polyline points={pts} fill="none" stroke={RISK_C[r.risk]} strokeWidth="2" /></svg>
        <h3 className="mt-5 font-semibold">{t("map.landmarks")}</h3>
        <ol className="mt-2 list-decimal pl-5 text-sm">{r.lm.map((x) => <li key={x} className="border-b border-[var(--line)] py-1.5">{x}</li>)}</ol>
        <a href="/lessons?lesson=satellite-ndvi" className="mt-5 inline-block rounded-full bg-[var(--sage)] px-5 py-2.5 text-sm font-medium text-white">{t("map.analysis")}</a>
        <p className="mt-6 text-xs opacity-55">{t("map.prototype")}</p>
      </aside>
    </section>
  );
}
