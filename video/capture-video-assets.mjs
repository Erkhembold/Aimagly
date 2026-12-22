#!/usr/bin/env node
/**
 * Aimagly walkthrough capture.
 *
 * Drives the running app at 1920x1080 with Playwright and writes, under video/assets/:
 *   shots/*.png        crisp named screenshots of every section (also handy for slides)
 *   seq/<scene>/*.jpg  30 fps frame sequences (3D orbit / tilt / zoom / pan, scrolling, clicks)
 *   still/*.png        single frames that build-video.sh turns into slow zoom/pan holds
 *   shotlist.tsv       what build-video.sh should encode, scene by scene
 *   timeline.tsv       scene lengths + crossfade length
 *
 * Usage:  BASE_URL=http://localhost:3000 node video/capture-video-assets.mjs
 * Env:    BASE_URL (default http://localhost:3000)   OUT_DIR   ONLY=map,about (re-capture scenes)
 *         SOFTWARE_GL=1 (force SwiftShader for machines/containers without a GPU)
 *         HEADED=1 (watch it run)   NO_CURSOR=1 (hide the on-screen pointer)
 *         FILM_TEXT=0 (don't enlarge text on the lessons/About pages)
 */
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs/promises";

const { chromium } = createRequire(import.meta.url)("playwright");

const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(process.env.OUT_DIR || path.join(HERE, "assets"));
const W = 1920, H = 1080, FPS = 30;
const XFADE = 0.4; // seconds; build-video.sh reads this back from timeline.tsv
const ONLY = (process.env.ONLY || "").split(",").map((s) => s.trim()).filter(Boolean);

const pad = (n) => String(n).padStart(5, "0");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

// ---------------------------------------------------------------- recorder
class Recorder {
  constructor(page) {
    this.page = page;
    this.vt = 0;            // virtual clock (ms): CSS transitions are stepped on it, so every frame is deterministic
    this.mx = 1700; this.my = 900;
    this.cursorOn = false;
    this.sc = null;
  }

  async begin(id, seconds, first, last) {
    const frames = Math.round(seconds * FPS + (first || last ? XFADE * FPS / 2 : XFADE * FPS));
    this.sc = { id, seconds, frames, count: 0, segs: [], seq: null, stillN: 0 };
    await fs.mkdir(path.join(OUT, "seq", id), { recursive: true });
    this.openSeq();
    console.log(`\n▶ scene ${id}  (${frames} frames)`);
  }
  openSeq() {
    const s = this.sc;
    s.seq = { kind: "seq", source: path.join("seq", s.id), start: s.count, frames: 0, n: 0 };
  }
  closeSeq() {
    const s = this.sc;
    if (s.seq && s.seq.frames > 0) s.segs.push(s.seq);
    s.seq = null;
  }
  get left() { return this.sc.frames - this.sc.count; }

  async settle() {
    await this.page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  }
  // Step every CSS transition/animation to the virtual clock so hover/colour fades are frame-exact.
  async stepAnimations() {
    await this.page.evaluate((vt) => {
      const seen = (window.__seen ||= new WeakMap());
      for (const a of document.getAnimations()) {
        if (!(a instanceof CSSTransition || a instanceof CSSAnimation)) continue;
        const end = a.effect.getComputedTiming().endTime;
        if (!Number.isFinite(end)) continue;
        if (!seen.has(a)) seen.set(a, vt);
        const t = vt - seen.get(a);
        a.pause();
        if (t >= end) a.finish(); else a.currentTime = t;
      }
    }, this.vt);
  }

  /** Record one real 30 fps frame. Returns false once the scene's budget is used up. */
  async frame() {
    const s = this.sc;
    if (s.count >= s.frames) { s.over = (s.over || 0) + 1; return false; }
    await this.settle();
    await this.stepAnimations();
    const file = path.join(OUT, s.seq.source, `${pad(s.seq.n++)}.jpg`);
    await this.page.screenshot({ path: file, type: "jpeg", quality: 92 });
    s.seq.frames++; s.count++; this.vt += 1000 / FPS;
    return true;
  }
  async hold(n) { for (let i = 0; i < n; i++) await this.frame(); }
  async fill() { while (this.left > 0) await this.frame(); }

  /** One screenshot held for n frames, with a gentle zoom ('in' | 'out'); made by build-video.sh. */
  async still(n, zoom = "in") {
    const s = this.sc;
    n = Math.min(n, this.left);
    if (n <= 0) return;
    this.closeSeq();
    await this.settle();
    await this.stepAnimations();
    const file = path.join("still", `${s.id}_${s.stillN++}.png`);
    await fs.mkdir(path.join(OUT, "still"), { recursive: true });
    await this.page.screenshot({ path: path.join(OUT, file), type: "png" });
    s.segs.push({ kind: "still", source: file, frames: n, zoom });
    s.count += n; this.vt += (n * 1000) / FPS;
    this.openSeq(); // later frames go into a fresh sequence segment
    this.sc.seq.source = path.join("seq", s.id + "_" + s.stillN);
    await fs.mkdir(path.join(OUT, this.sc.seq.source), { recursive: true });
  }

  async end() {
    const s = this.sc;
    await this.fill();
    this.closeSeq();
    if (s.over) console.log(`  (note: ${s.over} actions ran past the scene budget and were not recorded)`);
    return s;
  }

  async shot(name) {
    await fs.mkdir(path.join(OUT, "shots"), { recursive: true });
    await this.settle();
    await this.stepAnimations();
    await this.page.screenshot({ path: path.join(OUT, "shots", `${name}.png`), type: "png" });
    console.log(`  shot ${name}.png`);
  }

  // ---- navigation / readiness
  async ready() {
    const p = this.page;
    await p.waitForLoadState("load");
    await p.evaluate(() => Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 4000))]));
    await p.evaluate(() => Promise.race([
      Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))),
      new Promise((r) => setTimeout(r, 6000)),
    ]));
    await sleep(250);
  }
  // Film-only: the lesson and About pages are narrow editorial columns; scale their text so it reads at 1080p.
  async bigText() {
    if (process.env.FILM_TEXT === "0") return;
    if (!/^\/(lessons|about)/.test(new URL(this.page.url()).pathname)) return;
    await this.page.addStyleTag({ content: "html{font-size:132%}" });
    await sleep(150);
  }
  async goto(route) {
    await this.page.goto(BASE + route, { waitUntil: "load" });
    await this.ready();
    await this.bigText();
    await this.page.mouse.up().catch(() => {});
    await this.page.mouse.move(this.mx, this.my);
    await this.setCursor(this.cursorOn);
  }
  async home() {
    await this.goto("/");
    // Scroll through once so lazy images are loaded before filming.
    const max = await this.page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let y = 0; y <= max; y += 700) { await this.scrollTo(y); await sleep(60); }
    await this.ready();
    await this.scrollTo(0);
    await sleep(200);
  }
  async setLang(lang) {
    await this.page.evaluate((l) => localStorage.setItem("aimagly-lang", l), lang);
  }

  // ---- scrolling
  scrollTo(y) { return this.page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y); }
  scrollY() { return this.page.evaluate(() => window.scrollY); }
  async scroll(from, to, frames, fn = ease) {
    for (let i = 1; i <= frames; i++) { await this.scrollTo(lerp(from, to, fn(i / frames))); await this.frame(); }
  }
  elementY(selector, offset = 0) {
    return this.page.evaluate(([sel, off]) => {
      const el = document.querySelector(sel);
      return el ? el.getBoundingClientRect().top + window.scrollY + off : 0;
    }, [selector, offset]);
  }

  // ---- pointer
  async setCursor(on) {
    this.cursorOn = on;
    await this.page.evaluate((o) => window.__cursor && window.__cursor(o), on && process.env.NO_CURSOR !== "1");
  }
  async glide(x, y, frames = 14) {
    const x0 = this.mx, y0 = this.my;
    for (let i = 1; i <= frames; i++) {
      const e = ease(i / frames);
      this.mx = lerp(x0, x, e); this.my = lerp(y0, y, e);
      await this.page.mouse.move(this.mx, this.my);
      await this.frame();
    }
  }
  async center(locator) {
    const b = await locator.boundingBox();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  }
  async press(frames = 3) {
    await this.page.mouse.down(); await this.hold(frames);
  }
  /** Glide to an element, press and release it. */
  async click(locator, { glide = 14, press = 3, release = true } = {}) {
    const { x, y } = await this.center(locator);
    await this.glide(x, y, glide);
    await this.page.mouse.down();
    await this.hold(press);
    if (release) await this.page.mouse.up();
  }
  /** Scroll (with easing) until the element sits comfortably inside the viewport. */
  async reveal(locator, frames = 24) {
    const b = await locator.boundingBox();
    if (b.y > 120 && b.y + b.height < H - 120) return;
    const y0 = await this.scrollY();
    await this.scroll(y0, y0 + b.y - H * 0.35, frames);
  }
  /** Drag on the canvas, one mouse move per frame. */
  async drag(dx, dy, frames, fn = ease) {
    let px = 0, py = 0;
    for (let i = 1; i <= frames; i++) {
      const e = fn(i / frames);
      const cx = dx * e, cy = dy * e;
      this.mx += cx - px; this.my += cy - py; px = cx; py = cy;
      await this.page.mouse.move(this.mx, this.my);
      await this.frame();
    }
  }
}

// ---------------------------------------------------------------- scenes
// Seconds sum to 60 and line up with captions.srt:
//   0:00-0:09 hero · 0:09-0:25 3D map (showcase + full map) · 0:25-0:35 pillars + spotlight
//   0:35-0:47 lessons + quiz · 0:47-1:00 EN|MN + About & Feedback + footer
const SCENES = [
  { id: "01-hero", T: 9, async run(r) {
    await r.home();
    await r.shot("01-hero");
    await r.still(135, "in");                       // 4.5 s slow push-in on the hero
    const y = await r.elementY("#explore");
    await r.scroll(0, y, 125);                      // glide down to the sticky navbar + showcase
  } },

  { id: "02-showcase", T: 4.5, async run(r) {
    await r.home();
    await r.scrollTo(await r.elementY("#explore"));
    await sleep(300);
    const radio = (n) => r.page.getByRole("radio", { name: n });
    await r.shot("02-showcase-relief");
    await r.hold(12);
    await r.setCursor(true);
    await r.click(radio("NDVI"), { glide: 10 }); await r.hold(40); await r.shot("03-showcase-ndvi");
    await r.click(radio("Risk"), { glide: 9 }); await r.hold(40); await r.shot("04-showcase-risk");
    // Press "Open Map" (the next scene starts on the map page it opens).
    await r.click(r.page.getByRole("link", { name: "Open Map" }), { glide: 16, press: 6, release: false });
  } },

  { id: "03-map", T: 11.5, async run(r) {
    await r.goto("/map");
    await r.page.waitForSelector("section canvas");
    // Film-only tweak: let the 3D stage fill the 1080p frame (the site caps it at 820px on huge screens).
    await r.page.addStyleTag({ content: 'section[aria-label="3D map"] > div:first-child{max-height:none!important;height:calc(100vh - 64px)!important}section[aria-label="3D map"] > aside{max-height:none!important}' });
    await sleep(1200);                              // let the 3D scene build and the camera settle
    await r.setCursor(true);
    const canvas = r.page.locator("section canvas");
    const cb = await canvas.boundingBox();
    const pill = (n) => r.page.getByRole("button", { name: n, exact: true });
    const region = r.page.locator("section select");
    await r.shot("05-map-wide-relief");
    await r.hold(20);                               // wide Mongolia view
    await r.glide(cb.x + cb.width * 0.55, cb.y + cb.height * 0.6, 12);
    await r.page.mouse.down();
    await r.drag(260, 0, 80);                       // orbit ~90 degrees
    await r.page.mouse.up();
    await r.click(pill("NDVI"), { glide: 16, press: 3 }); await r.hold(14); // green valleys
    await r.shot("06-map-orbit-ndvi");
    await r.glide(cb.x + cb.width * 0.55, cb.y + cb.height * 0.6, 12);
    await r.page.mouse.down();
    await r.drag(-60, -90, 40);                     // tilt low across the ridges
    for (let i = 0; i < 10; i++) { await r.page.mouse.wheel(0, -110); await r.hold(3); } // zoom in
    await r.page.mouse.up();
    await region.selectOption({ label: "Selenge" }); await r.hold(40);      // pan + zoom to Selenge
    await r.shot("07-map-selenge");
    await region.selectOption({ label: "Dornogovi" }); await r.hold(40);    // pan south to the Gobi
    await r.click(pill("Risk"), { glide: 14, press: 3 }); await r.hold(28); // arid basin + risk layer
    await r.shot("08-map-dornogovi-risk");
  } },

  { id: "04-pillars", T: 6, async run(r) {
    await r.home();
    await r.setCursor(false);
    const NAV = 64;
    const top = await r.elementY("#highlights");
    const dist = await r.page.evaluate(() => {
      const el = document.querySelector("#highlights");
      return el.getBoundingClientRect().height - (innerHeight - 64);
    });
    const yAt = (p) => top - NAV + p * dist;
    await r.scrollTo(yAt(0.06)); await sleep(900);
    await r.shot("09-pillar-1");
    // dwell on each of the three pinned slides, easing between them
    const plan = [[0.06, 0.16, 50], [0.16, 0.5, 22], [0.5, 0.56, 40], [0.56, 0.85, 22], [0.85, 0.9, 52]];
    for (const [a, b, n] of plan) {
      await r.scroll(yAt(a), yAt(b), n, (t) => t);
      if (a === 0.16) await r.shot("10-pillar-2");
      if (a === 0.56) await r.shot("11-pillar-3");
    }
  } },

  { id: "05-spotlight", T: 4, async run(r) {
    await r.home();
    const NAV = 64;
    const top = await r.elementY("#highlights");
    const dist = await r.page.evaluate(() => document.querySelector("#highlights").getBoundingClientRect().height - (innerHeight - 64));
    const from = top - NAV + 0.9 * dist;
    await r.scrollTo(from); await sleep(900);
    const to = await r.elementY("#ecosystems-title", -140);
    await r.setCursor(true);
    await r.scroll(from, to, 34);
    await r.shot("12-aimag-spotlight");
    for (const name of ["Selenge", "Dornogovi", "Khuvsgul", "Ulaanbaatar"]) {
      await r.glide(...Object.values(await r.center(r.page.locator("button", { hasText: name }).first())), 10);
      await r.hold(14);
    }
  } },

  { id: "06-lesson", T: 12, async run(r) {
    await r.setCursor(false);
    await r.goto("/lessons");
    await r.shot("13-lesson");
    await r.hold(20);
    await r.setCursor(true);
    const y0 = await r.scrollY();
    const tab3d = r.page.getByRole("button", { name: "3D Lab" });
    await r.scroll(y0, y0 + (await tab3d.boundingBox()).y - 260, 60);
    await r.shot("14-lesson-2d");
    await r.click(tab3d, { glide: 14, press: 3 });
    await r.hold(34);                               // 3D Lab tab
    await r.shot("15-lesson-3d");
    const fields = r.page.locator("fieldset");
    const ys = await r.scrollY();
    await r.scroll(ys, ys + (await fields.first().boundingBox()).y - 190, 40);
    await r.shot("16-quiz");
    // Climate & Atmosphere answers: B, A, B, B (see data/lessons.ts)
    const correct = [1, 0, 1, 1];
    for (let i = 0; i < 4; i++) {
      const slow = i < 2;
      const opt = fields.nth(i).locator("button").nth(correct[i]);
      await r.reveal(opt);
      await r.click(opt, { glide: slow ? 14 : 8, press: slow ? 3 : 2 });
      await r.hold(slow ? 20 : 6);
      if (i === 1) await r.shot("17-quiz-answered");
    }
    const yq = await r.scrollY();
    await r.scroll(yq, 0, 45);                      // back up to the saved ✓ badge
    await r.shot("18-lesson-badge");
  } },

  { id: "07-language", T: 4.5, async run(r) {
    // Same lesson page, badge already earned (stored in this browser session).
    await r.goto("/lessons");
    await r.setCursor(true);
    await r.page.evaluate(() => localStorage.setItem("aimagly-badges", JSON.stringify(["climate-warming"])));
    await r.page.reload(); await r.ready(); await r.bigText();
    await r.page.mouse.move(r.mx, r.my); await r.setCursor(true);
    await r.hold(8);
    await r.click(r.page.locator('button[lang="mn"]'), { glide: 14, press: 4 });
    await r.hold(70);                               // Mongolian labels + lesson header
    await r.shot("19-lesson-mn");
    await r.glide(...Object.values(await r.center(r.page.getByRole("link", { name: "Тухай" }).first())), 18);
  } },

  { id: "08-about", T: 8.5, async run(r) {
    await r.goto("/about");
    await r.setLang("mn"); await r.page.reload(); await r.ready(); await r.bigText();
    await r.page.mouse.move(r.mx, r.my); await r.setCursor(true);
    await r.hold(30);                               // About in Mongolian
    await r.shot("20-about-mn");
    await r.click(r.page.locator('button[lang="en"]'), { glide: 14, press: 3 });
    await r.hold(30);                               // …and back to English
    await r.shot("21-about-en");
    const y0 = await r.scrollY();
    const form = await r.elementY("form", -250);
    if (Math.abs(form - y0) > 20) await r.scroll(y0, Math.max(0, form), 36); else await r.hold(12);
    const box = r.page.locator("textarea");
    await r.click(box, { glide: 14, press: 3 });
    const msg = "Our class loved the Selenge lesson!";
    for (let i = 0; i < msg.length; i += 2) { await r.page.keyboard.type(msg.slice(i, i + 2)); await r.frame(); }
    await r.shot("22-feedback-form");
    const max = await r.page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const y1 = await r.scrollY();
    await r.scroll(y1, max, 50);                    // down to the Aimagly footer
    await r.shot("23-footer");
  } },
];

// ---------------------------------------------------------------- main
const CURSOR_JS = () => {
  const mk = () => {
    if (document.getElementById("__cursor")) return;
    const d = document.createElement("div");
    d.id = "__cursor";
    d.style.cssText = "position:fixed;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;" +
      "background:rgba(255,255,255,.92);border:2px solid #111;box-shadow:0 2px 10px rgba(0,0,0,.35);z-index:2147483647;" +
      "pointer-events:none;opacity:0;transform:translate(-100px,-100px) scale(1);";
    document.documentElement.appendChild(d);
    let down = false, x = -100, y = -100;
    const paint = () => { d.style.transform = `translate(${x}px,${y}px) scale(${down ? 0.72 : 1})`; };
    addEventListener("mousemove", (e) => { x = e.clientX; y = e.clientY; paint(); }, true);
    addEventListener("mousedown", () => { down = true; d.style.background = "#2F4534"; paint(); }, true);
    addEventListener("mouseup", () => { down = false; d.style.background = "rgba(255,255,255,.92)"; paint(); }, true);
    window.__cursor = (on) => { d.style.opacity = on ? "1" : "0"; };
  };
  if (document.documentElement) mk(); else addEventListener("DOMContentLoaded", mk);
  addEventListener("DOMContentLoaded", mk);
};

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  const args = ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--hide-scrollbars"];
  if (process.env.SOFTWARE_GL) args.push("--use-gl=swiftshader");
  const browser = await chromium.launch({ headless: !process.env.HEADED, args });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, colorScheme: "light" });
  await ctx.addInitScript(CURSOR_JS);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.warn("  page error:", e.message));
  const r = new Recorder(page);

  const todo = SCENES.filter((s) => !ONLY.length || ONLY.some((o) => s.id.includes(o)));
  const results = {};
  for (const sc of todo) {
    const i = SCENES.indexOf(sc);
    for (const d of await fs.readdir(path.join(OUT, "seq")).catch(() => []))
      if (d === sc.id || d.startsWith(sc.id + "_")) await fs.rm(path.join(OUT, "seq", d), { recursive: true, force: true });
    for (const f of await fs.readdir(path.join(OUT, "still")).catch(() => []))
      if (f.startsWith(sc.id + "_")) await fs.rm(path.join(OUT, "still", f), { force: true });
    await r.begin(sc.id, sc.T, i === 0, i === SCENES.length - 1);
    await sc.run(r);
    results[sc.id] = await r.end();
    await writeManifest({ [sc.id]: results[sc.id] });
    console.log(`  ✓ ${sc.id}: ${results[sc.id].count} frames`);
  }
  await browser.close();
  console.log(`\nDone. Frames and screenshots are in ${OUT}\nNext: bash video/build-video.sh`);
}

// Manifest for build-video.sh. Written after every scene and merged with earlier runs,
// so a failed run (or an ONLY=... re-capture) never loses finished scenes.
async function writeManifest(results) {
  const prev = await fs.readFile(path.join(OUT, "shotlist.json"), "utf8").then(JSON.parse).catch(() => ({}));
  for (const [id, s] of Object.entries(results)) prev[id] = { T: s.seconds, frames: s.frames, segs: s.segs };
  await fs.writeFile(path.join(OUT, "shotlist.json"), JSON.stringify(prev, null, 1));
  const tl = [`xfade\t${XFADE}`], sl = [];
  for (const sc of SCENES) {
    const s = prev[sc.id];
    if (!s) continue;
    tl.push(`scene\t${sc.id}\t${s.T}\t${s.frames}`);
    s.segs.forEach((g, k) => sl.push([sc.id, k, g.kind, g.source, g.frames, g.zoom || "-"].join("\t")));
  }
  await fs.writeFile(path.join(OUT, "timeline.tsv"), tl.join("\n") + "\n");
  await fs.writeFile(path.join(OUT, "shotlist.tsv"), sl.join("\n") + "\n");
}

main().catch((e) => { console.error(e); process.exit(1); });
