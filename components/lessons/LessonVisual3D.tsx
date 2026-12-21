"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const CONTROL: Record<string, string> = { "climate-warming": "Warming (°C)", "grassland-roots": "Root visibility", "soil-salinity": "Water level", "satellite-ndvi": "Orbit speed", "land-rehabilitation": "Restoration stage" };

export default function LessonVisual3D({ id }: { id: string }) {
  const host = useRef<HTMLDivElement>(null);
  const value = useRef(0.5);
  const [v, setV] = useState(0.5);
  const [failed, setFailed] = useState(false);
  value.current = v;

  useEffect(() => {
    const el = host.current!;
    let gl: THREE.WebGLRenderer;
    try { gl = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { setFailed(true); return; }
    const scene = new THREE.Scene(), world = new THREE.Group(), cam = new THREE.PerspectiveCamera(40, 16 / 10, 0.1, 50);
    cam.position.set(0, 4, 7); cam.lookAt(0, 0, 0);
    const sun = new THREE.DirectionalLight(0xffffff, 0.8); sun.position.set(3, 5, 4);
    scene.add(world, sun, new THREE.AmbientLight(0xffffff, 0.55));
    const add = (g: THREE.BufferGeometry, color: number, x = 0, y = 0, z = 0, opacity = 1) => {
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color, opacity, transparent: true }));
      m.position.set(x, y, z); world.add(m); return m;
    };
    const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
    let update = (n: number, t: number) => {};
    if (id === "climate-warming") {
      add(box(6, 0.3, 4), 0x8aa98f, 0, -1.15);
      add(new THREE.ConeGeometry(2, 2.6, 24), 0x8b7d6b, 0, 0.3);
      const snow = add(new THREE.ConeGeometry(0.93, 1.2, 24), 0xffffff, 0, 1.02);
      update = (n) => { const s = 1 - n * 0.75; snow.scale.setScalar(s); snow.position.y = 1.62 - 0.6 * s; };
    } else if (id === "grassland-roots") {
      add(box(4, 2, 2), 0xb9986f, 0, -0.6, 0, 0.35); add(box(4, 0.2, 2), 0x6f9c5c, 0, 0.5);
      const roots = Array.from({ length: 36 }, (_, i) => {
        const r = add(new THREE.CylinderGeometry(0.035, 0.01, 0.8 + (i % 4) * 0.25, 5), 0x4a2f1b, -1.8 + (i % 9) * 0.45, -0.2 - (i % 4) * 0.12, -0.7 + Math.floor(i / 9) * 0.47);
        r.rotation.z = ((i % 3) - 1) * 0.35; return r;
      });
      update = (n) => roots.forEach((r) => ((r.material as THREE.Material).opacity = n));
    } else if (id === "soil-salinity") {
      add(new THREE.CylinderGeometry(2.6, 2.6, 0.3, 40), 0xb9986f, 0, -0.8);
      const crust = add(new THREE.RingGeometry(1, 2.4, 40), 0xffffff, 0, -0.63); crust.rotation.x = -Math.PI / 2;
      const water = add(new THREE.CylinderGeometry(1, 1, 0.2, 40), 0x3b82a6, 0, -0.55, 0, 0.9);
      update = (n) => { const s = 0.5 + n * 1.9; water.scale.set(s, 1, s); };
    } else if (id === "satellite-ndvi") {
      for (let x = -5; x <= 5; x++) for (let z = -3; z <= 3; z++) {
        const h = 0.3 + Math.abs(Math.sin(x * 0.7) * Math.cos(z * 0.9));
        add(box(0.48, h, 0.48), h > 0.8 ? 0x2f4534 : h > 0.55 ? 0x6f9c5c : 0xd8c48a, x * 0.5, -1 + h / 2, z * 0.5);
      }
      const sat = add(box(0.7, 0.2, 0.3), 0x555555), beam = add(new THREE.ConeGeometry(0.6, 2, 24, 1, true), 0x8fe0a0, 0, 0, 0, 0.3);
      let a = 0, last = 0;
      update = (n, t) => { a += Math.min(t - last, 0.1) * n * 2; last = t; sat.position.set(Math.sin(a) * 2.2, 1.9, 0); beam.position.set(sat.position.x, 0.85, 0); };
    } else {
      const steps = [0, 1, 2].map((i) => add(box(1.5, 0.5 + i * 0.5, 2.4), 0xb9986f, -1.6 + i * 1.6, -1 + (0.5 + i * 0.5) / 2));
      const tufts = Array.from({ length: 36 }, (_, i) => add(new THREE.ConeGeometry(0.09, 0.35, 5), 0x3f7a4a, -2.1 + (i % 12) * 0.38, -0.33 + Math.floor(((i % 12) * 0.38) / 1.55) * 0.5, -0.9 + Math.floor(i / 12) * 0.9));
      update = (n) => { steps.forEach((s) => (s.visible = n > 0.1)); tufts.forEach((m) => (m.visible = n > 0.6)); };
    }
    el.appendChild(gl.domElement);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = () => { gl.setSize(el.clientWidth, el.clientWidth * 0.625); gl.setPixelRatio(Math.min(devicePixelRatio, 2)); };
    size(); addEventListener("resize", size);
    gl.setAnimationLoop((ms) => { const t = ms / 1000; update(value.current, t); if (!still) world.rotation.y = Math.sin(t * 0.4) * 0.35; gl.render(scene, cam); });
    return () => {
      removeEventListener("resize", size); gl.setAnimationLoop(null);
      world.children.forEach((c) => { const m = c as THREE.Mesh; m.geometry.dispose(); (m.material as THREE.Material).dispose(); });
      gl.dispose(); gl.forceContextLoss(); gl.domElement.remove();
    };
  }, [id]);

  if (failed) return <p className="rounded-xl bg-white p-8 text-sm text-[#111]">3D isn’t available on this device. The 2D Diagram tab covers the same idea.</p>;
  return (
    <div>
      <div ref={host} aria-hidden="true" className="overflow-hidden rounded-xl bg-white" />
      <label className="mt-3 block text-sm font-medium">{CONTROL[id]}{id === "climate-warming" && `: +${(v * 3).toFixed(1)}`}
        <input type="range" min="0" max="1" step="0.05" value={v} onChange={(e) => setV(+e.target.value)} className="mt-2 w-full accent-[var(--sage)]" />
      </label>
      <p className="text-xs opacity-60">Simplified illustration, not measured data.</p>
    </div>
  );
}
