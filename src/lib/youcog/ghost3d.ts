/**
 * Ghost Card v2 3D ghost: chunky designer-vinyl mascot built from primitives (no external assets).
 * three.js is loaded lazily by the page so the rest of the site does not pay for it.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { GhostCard } from "./ghost-card";

const PURPLE = "#1A0B2E";
const RAINBOW = ["#D7263D", "#ff9f1c", "#F5C84C", "#2ec4b6", "#3A86FF"];

// Body profile (radius, y). Smooth egg: chubby bottom, round head.
const PROFILE: [number, number][] = [
  [0.0, -0.9], [0.5, -0.88], [0.74, -0.72], [0.84, -0.3], [0.84, 0.15], [0.76, 0.6], [0.52, 0.93], [0.0, 1.04],
];
function radiusAt(y: number): number {
  for (let i = 0; i < PROFILE.length - 1; i++) {
    const [r0, y0] = PROFILE[i]!;
    const [r1, y1] = PROFILE[i + 1]!;
    if (y >= y0 && y <= y1) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  }
  return 0.6;
}

function buildBodyGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(PROFILE.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, "centripetal");
  const pts = curve.getPoints(48).map((p) => new THREE.Vector2(Math.max(p.x, 0), p.y));
  pts[0] = new THREE.Vector2(0, pts[0]!.y);
  pts[pts.length - 1] = new THREE.Vector2(0, pts[pts.length - 1]!.y);
  const g = new THREE.LatheGeometry(pts, 72);
  const pos = g.attributes.position!;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const low = THREE.MathUtils.smoothstep(-0.45 - 0, -0.9, y);
    if (low > 0) {
      const th = Math.atan2(z, x);
      const rr = Math.hypot(x, z);
      const lobe = 0.5 + 0.5 * Math.cos(th * 5);
      const k = THREE.MathUtils.smoothstep(rr, 0.15, 0.6);
      pos.setY(i, y - low * k * lobe * 0.2 + low * k * 0.06);
    }
  }
  g.computeVertexNormals();
  return g;
}

function std(color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.35, ...o });
}
const matte = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
const ink = (color = PURPLE) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.1 });

function ell(geo: THREE.BufferGeometry, mat: THREE.Material, sx: number, sy: number, sz: number) {
  const m = new THREE.Mesh(geo, mat);
  m.scale.set(sx, sy, sz);
  return m;
}
const SPH = new THREE.SphereGeometry(1, 32, 24);

/** Put an object on the front-surface of the body at angle a (rad around Y) and height y. +z of obj points outward. */
function onSurface(o: THREE.Object3D, a: number, y: number, off = 0) {
  const r = radiusAt(y) + off;
  o.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
  o.rotation.y = a;
  return o;
}

function arc(radius: number, tube: number, angle: number, mat: THREE.Material) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 12, 28, angle), mat);
  return m;
}

function buildFace(g: GhostCard, grp: THREE.Group) {
  const eyeCol = g.dark ? "#ffffff" : PURPLE;
  const dark = ink(eyeCol);
  const white = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const ex = 0.3;
  const ey = 0.3;
  const mkEye = (side: number, style: string) => {
    const a = side * 0.37;
    const holder = new THREE.Group();
    onSurface(holder, a, ey, -0.01);
    if (style === "sleepy") {
      const s = arc(0.12, 0.032, Math.PI, ink(eyeCol));
      s.rotation.z = Math.PI;
      s.position.y = 0.03;
      holder.add(s);
    } else if (style === "wide") {
      holder.add(ell(SPH, new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.2, clearcoat: 1 }), 0.15, 0.18, 0.05));
      const p = ell(SPH, dark, 0.085, 0.1, 0.04);
      p.position.set(0.02, -0.01, 0.04);
      holder.add(p);
      const h = ell(SPH, white, 0.03, 0.03, 0.02);
      h.position.set(0.045, 0.035, 0.075);
      holder.add(h);
    } else {
      const big = style === "sparkle";
      holder.add(ell(SPH, dark, big ? 0.125 : 0.1, big ? 0.16 : 0.135, 0.05));
      const h = ell(SPH, white, 0.035, 0.035, 0.02);
      h.position.set(0.04, 0.05, 0.045);
      holder.add(h);
      if (big) {
        const h2 = ell(SPH, white, 0.02, 0.02, 0.015);
        h2.position.set(-0.04, -0.05, 0.045);
        holder.add(h2);
      }
    }
    grp.add(holder);
  };
  void ex;
  if (g.shades === "none") {
    mkEye(-1, g.eyes);
    mkEye(1, g.eyes === "wink" ? "sleepy" : g.eyes);
  } else {
    const lens = g.shades === "ice" ? "#3A86FF" : g.shades === "red" ? "#D7263D" : "#0d0d14";
    const lm = new THREE.MeshPhysicalMaterial({
      color: lens, roughness: 0.08, clearcoat: 1, metalness: g.shades === "black" ? 0.3 : 0.1,
      transparent: g.shades !== "black", opacity: g.shades === "black" ? 1 : 0.92,
    });
    for (const s of [-1, 1]) {
      const h = new THREE.Group();
      onSurface(h, s * 0.37, ey, 0.0);
      const l = ell(SPH, lm, 0.19, 0.14, 0.07);
      h.add(l);
      const sh = ell(SPH, white, 0.06, 0.02, 0.02);
      sh.position.set(-0.05, 0.07, 0.065);
      sh.rotation.z = 0.5;
      h.add(sh);
      grp.add(h);
    }
    const bridge = ell(SPH, lm, 0.1, 0.03, 0.04);
    onSurface(bridge, 0, ey + 0.03, 0.0);
    grp.add(bridge);
  }
  // cheeks
  for (const s of [-1, 1]) {
    const c = ell(SPH, new THREE.MeshStandardMaterial({ color: g.dark ? "#ff6f91" : "#ff8fa8", roughness: 0.9, transparent: true, opacity: 0.55 }), 0.1, 0.06, 0.02);
    onSurface(c, s * 0.62, 0.02, -0.005);
    grp.add(c);
  }
  // mouth
  const mm = ink(eyeCol);
  const mouth = new THREE.Group();
  onSurface(mouth, 0, 0.0, -0.005);
  if (g.mouth === "o") mouth.add(ell(SPH, mm, 0.06, 0.08, 0.03));
  else if (g.mouth === "smile") {
    const s = arc(0.1, 0.028, Math.PI, mm);
    s.rotation.z = Math.PI;
    s.position.y = 0.05;
    mouth.add(s);
  } else if (g.mouth === "flat") mouth.add(ell(SPH, mm, 0.09, 0.025, 0.03));
  else {
    for (const s of [-1, 1]) {
      const a = arc(0.05, 0.024, Math.PI, mm);
      a.rotation.z = Math.PI;
      a.position.set(s * 0.05, 0.03, 0);
      mouth.add(a);
    }
  }
  grp.add(mouth);
}

function buildHat(g: GhostCard, grp: THREE.Group) {
  const col = g.hatColor;
  const m = std(col);
  const tone = g.hatColor === PURPLE ? "#3a2760" : "#ffffff";
  if (g.hat === "beanie") {
    const h = new THREE.Group();
    const dome = ell(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), m, 0.82, 0.8, 0.82);
    h.add(dome);
    const cuff = ell(new THREE.TorusGeometry(1, 0.14, 16, 48), std(g.hatColor === "#F5C84C" ? "#e0b030" : "#2a2a3a", { roughness: 0.7 }), 0.83, 0.83, 0.5);
    cuff.rotation.x = Math.PI / 2;
    h.add(cuff);
    const pom = ell(SPH, std(tone, { roughness: 0.9, clearcoat: 0 }), 0.17, 0.17, 0.17);
    pom.position.y = 0.82;
    h.add(pom);
    h.position.set(0, 0.62, -0.02);
    h.rotation.x = -0.1;
    grp.add(h);
  } else if (g.hat === "bucket") {
    const h = new THREE.Group();
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.66, 0.42, 40), m);
    crown.position.y = 0.2;
    h.add(crown);
    const top = ell(SPH, m, 0.52, 0.05, 0.52);
    top.position.y = 0.41;
    h.add(top);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.78, 0.1, 48), m);
    brim.position.y = -0.02;
    h.add(brim);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.665, 0.69, 0.08, 40), std("#ffffff", { roughness: 0.6 }));
    band.position.y = 0.04;
    h.add(band);
    h.position.set(0, 0.7, 0);
    h.rotation.set(-0.08, 0, 0.06);
    grp.add(h);
  } else if (g.hat === "snapback") {
    const h = new THREE.Group();
    h.add(ell(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), m, 0.78, 0.62, 0.78));
    const brim = ell(SPH, std(g.hatColor === "#D7263D" ? "#1A0B2E" : "#D7263D"), 0.55, 0.06, 0.62);
    brim.position.set(0, 0.0, 0.85);
    brim.rotation.x = -0.12;
    h.add(brim);
    const btn = ell(SPH, std("#ffffff"), 0.07, 0.07, 0.07);
    btn.position.y = 0.62;
    h.add(btn);
    h.position.set(0, 0.64, -0.03);
    h.rotation.x = -0.12;
    grp.add(h);
  } else if (g.hat === "hood") {
    const hm = std(g.hatColor === "#F5C84C" || g.hatColor === "#7DD3FC" ? "#D7263D" : col, { roughness: 0.75, clearcoat: 0.2 });
    const back = ell(new THREE.SphereGeometry(1, 40, 24, Math.PI, Math.PI, 0, Math.PI * 0.62), hm, 0.97, 1.0, 0.95);
    back.position.set(0, 0.35, -0.05);
    back.rotation.x = -0.05;
    grp.add(back);
    const ring = ell(new THREE.TorusGeometry(1, 0.16, 20, 56), hm, 0.62, 0.78, 0.5);
    ring.position.set(0, 0.28, 0.52);
    ring.rotation.x = -0.28;
    grp.add(ring);
  } else if (g.hat === "headphones") {
    const hm = std(col, { roughness: 0.35 });
    const band = arc(0.9, 0.065, Math.PI, hm);
    band.position.y = 0.3;
    grp.add(band);
    for (const s of [-1, 1]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.2, 32), hm);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(s * 0.9, 0.3, 0);
      grp.add(cup);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 32), std("#1A0B2E", { roughness: 0.9 }));
      pad.rotation.z = Math.PI / 2;
      pad.position.set(s * 1.0, 0.3, 0);
      grp.add(pad);
    }
  }
}

function buildArms(g: GhostCard, grp: THREE.Group) {
  const bm = std(g.body, { roughness: 0.5 });
  for (const s of [-1, 1]) {
    const a = ell(SPH, bm, 0.2, 0.3, 0.2);
    a.position.set(s * 0.86, -0.28, 0.1);
    a.rotation.z = s * 0.45;
    a.rotation.x = 0;
    grp.add(a);
  }
}

function buildProp(g: GhostCard, grp: THREE.Group) {
  const p = new THREE.Group();
  p.position.set(0.82, -0.52, 0.5);
  if (g.prop === "duck") {
    const y = std("#FFD60A", { roughness: 0.3, clearcoat: 1 });
    p.add(ell(SPH, y, 0.3, 0.22, 0.26));
    const head = ell(SPH, y, 0.17, 0.17, 0.17);
    head.position.set(0.1, 0.24, 0.1);
    p.add(head);
    const beak = ell(SPH, std("#ff9f1c"), 0.1, 0.045, 0.08);
    beak.position.set(0.1, 0.22, 0.27);
    p.add(beak);
    const tail = ell(SPH, y, 0.1, 0.08, 0.1);
    tail.position.set(-0.28, 0.1, -0.04);
    p.add(tail);
    for (const s of [-1, 1]) {
      const e = ell(SPH, ink(), 0.025, 0.03, 0.02);
      e.position.set(0.1 + s * 0.08, 0.3, 0.23);
      p.add(e);
    }
    p.rotation.y = -0.35;
  } else if (g.prop === "coffee") {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.4, 28), std("#ffffff", { roughness: 0.5 }));
    p.add(cup);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.188, 0.168, 0.16, 28), matte("#D7263D"));
    sleeve.position.y = -0.01;
    p.add(sleeve);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.2, 0.06, 28), std(PURPLE, { roughness: 0.4 }));
    lid.position.y = 0.23;
    p.add(lid);
    p.position.y = -0.4;
  } else if (g.prop === "phone") {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.46, 0.06, 2, 2, 1), ink("#15101f"));
    p.add(body);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.38), new THREE.MeshBasicMaterial({ color: "#F5C84C" }));
    scr.position.z = 0.032;
    p.add(scr);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.045, 20), new THREE.MeshBasicMaterial({ color: PURPLE }));
    dot.position.set(0, 0.02, 0.034);
    p.add(dot);
    p.rotation.set(0.1, -0.4, -0.2);
    p.position.y = -0.4;
  } else return;
  grp.add(p);
}

function buildTrail(g: GhostCard, grp: THREE.Group) {
  if (g.trail === "none") return;
  const t = new THREE.Group();
  if (g.trail === "rainbow") {
    RAINBOW.forEach((c, i) => {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 22; k++) {
        const s = k / 22;
        pts.push(new THREE.Vector3(-0.3 - s * 1.2, -0.55 - i * 0.1 - s * 0.3 + Math.sin(s * 7 + i * 0.35) * 0.1, -0.35 - s * 0.7 + i * 0.03));
      }
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.062, 12), std(c, { roughness: 0.35 }));
      t.add(tube);
    });
  } else if (g.trail === "mist") {
    for (let k = 0; k < 7; k++) {
      const s = k / 6;
      const sp = ell(SPH, new THREE.MeshStandardMaterial({ color: "#dfeaff", roughness: 1, transparent: true, opacity: 0.85 - s * 0.5 }), 0.3 - s * 0.14, 0.3 - s * 0.14, 0.3 - s * 0.14);
      sp.position.set(-0.45 - s * 0.95, -0.55 - s * 0.15 + Math.sin(k * 1.6) * 0.1, -0.3 - s * 0.5);
      t.add(sp);
    }
  } else {
    for (let k = 0; k < 8; k++) {
      const s = k / 7;
      const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.15 - s * 0.07), std(k % 2 ? "#F5C84C" : "#E8F6FF", { roughness: 0.25 }));
      st.position.set(-0.45 - s * 1.0, -0.45 - s * 0.3 + Math.sin(k * 1.9) * 0.2, -0.3 - s * 0.5);
      st.rotation.set(k, k * 0.7, 0);
      t.add(st);
    }
  }
  grp.add(t);
}

export type GhostScene = {
  setCard(g: GhostCard): void;
  /** Render a transparent PNG-ready canvas at a fixed size (restores the live view after). */
  snapshot(w: number, h: number): HTMLCanvasElement;
  dispose(): void;
};

export type SceneOpts = {
  /** Ghost only: no turntable or shadow, tighter camera (used for icons and the share image). */
  bare?: boolean; transparent?: boolean; interactive?: boolean; animate?: boolean; zoom?: number };

export function createGhostScene(canvas: HTMLCanvasElement, card: GhostCard, opts: SceneOpts = {}): GhostScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opts.transparent });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  const zoom = opts.zoom ?? 1.25;
  camera.position.set(0.0, 0.35, 8.4 / zoom);
  camera.lookAt(0, opts.bare ? 0.1 : -0.05, 0);

  scene.add(new THREE.HemisphereLight("#E8F6FF", "#3a1d6e", 0.9));
  const key = new THREE.DirectionalLight("#ffffff", 2.4);
  key.position.set(-2.5, 4, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight("#3A86FF", 2.2);
  rim.position.set(4, 2, -4);
  scene.add(rim);
  const warm = new THREE.PointLight("#F5C84C", 6, 8);
  warm.position.set(2.5, -1, 3);
  scene.add(warm);

  const stage = new THREE.Group();
  scene.add(stage);
  const spin = new THREE.Group(); // yaw (drag)
  stage.add(spin);
  const floaty = new THREE.Group(); // bob
  spin.add(floaty);
  const bodyGeo = buildBodyGeometry();
  let ghost: THREE.Group | null = null;
  let disc: THREE.Mesh | null = null;
  let discMat: THREE.MeshPhysicalMaterial | null = null;

  const shadowTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d")!;
    const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(10,4,24,0.55)");
    gr.addColorStop(1, "rgba(10,4,24,0)");
    x.fillStyle = gr;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.0;
  stage.add(shadow);

  function clear(o: THREE.Object3D) {
    o.traverse((c) => {
      const m = c as THREE.Mesh;
      if (m.isMesh && m.geometry !== bodyGeo && m.geometry !== SPH) m.geometry.dispose();
    });
  }

  function setCard(g: GhostCard) {
    if (ghost) {
      floaty.remove(ghost);
      clear(ghost);
    }
    if (disc) {
      stage.remove(disc);
      disc.geometry.dispose();
    }
    ghost = new THREE.Group();
    const bodyMat = std(g.body, { roughness: 0.5, clearcoat: 0.45, sheen: g.dark ? 0.15 : 0.6, sheenColor: new THREE.Color("#ffffff"), sheenRoughness: 0.6 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    ghost.add(body);
    buildArms(g, ghost);
    buildFace(g, ghost);
    buildHat(g, ghost);
    buildProp(g, ghost);
    buildTrail(g, ghost);
    floaty.add(ghost);
    discMat = std(g.accent, { roughness: 0.35, clearcoat: 0.8 });
    disc = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.45, 0.14, 64), discMat);
    disc.position.y = -1.12;
    disc.visible = !opts.bare;
    stage.add(disc);
    shadow.position.y = -1.04;
    shadow.visible = !opts.bare;
  }
  setCard(card);

  // size / loop
  let w = 0;
  let h = 0;
  function resize() {
    const r = canvas.getBoundingClientRect();
    const nw = Math.max(1, Math.round(r.width));
    const nh = Math.max(1, Math.round(r.height));
    if (nw === w && nh === h) return;
    w = nw;
    h = nh;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 28 / Math.max(0.8, w / h) : 28;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  let yaw = 0;
  let vel = 0;
  let dragging = false;
  let lastX = 0;
  let lastInteract = -10;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const animate = opts.animate !== false && !reduce;
  const t0 = performance.now();
  let raf = 0;
  let visible = true;

  function frame(now: number) {
    const t = (now - t0) / 1000;
    if (animate) {
      floaty.position.y = Math.sin(t * 1.6) * 0.07;
      floaty.rotation.z = Math.sin(t * 1.1) * 0.02;
      const sc = 1 - Math.sin(t * 1.6) * 0.03;
      shadow.scale.set(sc, sc, sc);
    }
    if (!dragging) {
      yaw += vel;
      vel *= 0.93;
      const idle = animate && t - lastInteract > 2.5 ? Math.sin(t * 0.6) * 0.5 : yaw;
      // ease back toward the idle sway after a spin
      if (animate && t - lastInteract > 2.5) yaw += (idle - yaw) * 0.04;
    }
    spin.rotation.y = yaw;
    if (disc) disc.rotation.y = yaw;
    renderer.render(scene, camera);
    if (animate && visible) raf = requestAnimationFrame(frame);
    else raf = 0;
  }
  raf = requestAnimationFrame(frame);

  const io = new IntersectionObserver((es) => {
    visible = es[0]?.isIntersecting ?? true;
    if (visible && !raf) raf = requestAnimationFrame(frame);
  });
  io.observe(canvas);

  const down = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    vel = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    yaw += dx * 0.012;
    vel = dx * 0.012;
    lastInteract = (performance.now() - t0) / 1000;
    if (!animate && !raf) raf = requestAnimationFrame(frame);
  };
  const up = () => {
    dragging = false;
    lastInteract = (performance.now() - t0) / 1000;
    if (!animate && !raf) raf = requestAnimationFrame(frame);
  };
  if (opts.interactive !== false) {
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
  }

  return {
    setCard(g) {
      setCard(g);
      if (!animate && !raf) raf = requestAnimationFrame(frame);
    },
    snapshot(sw, sh) {
      const keepYaw = spin.rotation.y;
      const keepPos = floaty.position.y;
      spin.rotation.y = 0;
      if (disc) disc.rotation.y = 0;
      floaty.position.y = 0;
      renderer.setPixelRatio(1);
      renderer.setSize(sw, sh, false);
      camera.aspect = sw / sh;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      const out = document.createElement("canvas");
      out.width = sw;
      out.height = sh;
      out.getContext("2d")!.drawImage(canvas, 0, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      w = 0;
      resize();
      spin.rotation.y = keepYaw;
      floaty.position.y = keepPos;
      renderer.render(scene, camera);
      return out;
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      if (ghost) clear(ghost);
      bodyGeo.dispose();
      env.dispose();
      pm.dispose();
      renderer.dispose();
    },
  };
}
