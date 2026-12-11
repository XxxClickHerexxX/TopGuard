/* A real-time 3D iPhone (three.js) for the Studio Night site, modelled on iPhone 16 Pro proportions
   (71.5 × 149.6 × 8.25 mm): flat titanium sides with a soft chamfer, a black glass border round the display,
   Action button, volume keys, side button, Camera Control, USB-C port, and on the back a frosted glass panel
   with the camera plateau (three lenses, flash, LiDAR). A studio environment map gives the metal and glass
   real reflections. The screen is drawn live on a canvas as an iOS Home Screen during the Dinner rule:
   Screen Time has dimmed the limited apps (hourglass names), the Dynamic Island shows the countdown, and the
   screen follows the visitor's light or dark appearance. Drag to turn it round. Example data. */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { PATHS } from "../site/mocks";
import { nowElapsed, sceneAt } from "../site/live";

// --- model dimensions (scene units; 1 unit ≈ 23 mm) ---
const PW = 3.1, PH = PW * 149.6 / 71.5, PD = 0.36;   // body
const R = PW * 0.19;                                    // outer corner radius
const BAND = 0.045, BEZEL = 0.064;                      // titanium edge seen from the front, black glass border
const SW = PW - 2 * (BAND + BEZEL), SH = PH - 2 * (BAND + BEZEL), SR = R - BAND - BEZEL;
// --- screen canvas ---
const W = 600, H = Math.round(W * SH / SW), PT = W / 402; // px per iOS point (402 pt wide)

function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function roundRectShape(w: number, h: number, r: number) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
/** A flat shape whose UVs span its bounding box (so a canvas maps straight onto it). */
function flat(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(roundRectShape(w, h, r), 32);
  const uv = g.attributes.uv as THREE.BufferAttribute, pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  return g;
}

// --- the Home Screen ---
type App = { n: string; label: string; tone: string; tone2: string; open: boolean };
const APPS: App[] = [
  { n: "sparkle", label: "Games", tone: "#8E7CFF", tone2: "#5B46D8", open: false },
  { n: "pause", label: "Video", tone: "#FF5A5F", tone2: "#D8262E", open: false },
  { n: "users", label: "Social", tone: "#5AA9FF", tone2: "#2369E0", open: false },
  { n: "globe", label: "Browser", tone: "#4FC3F7", tone2: "#1E88E5", open: false },
  { n: "sun", label: "Photos", tone: "#FFC24D", tone2: "#F08A1C", open: false },
  { n: "mic", label: "Music", tone: "#FF6B88", tone2: "#E3325A", open: false },
  { n: "megaphone", label: "News", tone: "#FF7A59", tone2: "#E0472A", open: false },
  { n: "inbox", label: "Mail", tone: "#5CC8FF", tone2: "#1C7FE6", open: true },
  { n: "calendar", label: "Calendar", tone: "#FFFFFF", tone2: "#ECECEC", open: true },
  { n: "book", label: "Books", tone: "#FFA23E", tone2: "#F2701A", open: false },
  { n: "map", label: "Maps", tone: "#6FD68E", tone2: "#2FA65A", open: true },
  { n: "clock", label: "Clock", tone: "#2B2B2E", tone2: "#0E0E10", open: true },
];
const DOCK: App[] = [
  { n: "phone", label: "Phone", tone: "#6BE07A", tone2: "#28B33E", open: true },
  { n: "chat", label: "Messages", tone: "#6BE07A", tone2: "#28B33E", open: true },
  { n: "lock", label: "TopGuard", tone: "#3A8A62", tone2: "#1E5A3E", open: true },
  { n: "device", label: "Camera", tone: "#8E8E93", tone2: "#4A4A4F", open: true },
];
const glyphs: Record<string, Path2D> = {};
function glyph(c: CanvasRenderingContext2D, n: string, x: number, y: number, size: number, color: string) {
  const p = glyphs[n] ?? (glyphs[n] = new Path2D(PATHS[n] ?? PATHS.sparkle));
  c.save(); c.translate(x + size * 0.24, y + size * 0.24); c.scale(size * 0.52 / 24, size * 0.52 / 24);
  c.strokeStyle = color; c.lineWidth = 2.1; c.lineCap = "round"; c.lineJoin = "round"; c.stroke(p); c.restore();
}
function appIcon(c: CanvasRenderingContext2D, a: App, x: number, y: number, s: number, dark: boolean) {
  const g = c.createLinearGradient(0, y, 0, y + s); g.addColorStop(0, a.tone); g.addColorStop(1, a.tone2);
  c.save();
  if (!a.open) c.filter = "grayscale(1) brightness(.75)";
  c.globalAlpha = a.open ? 1 : 0.42;
  c.shadowColor = "rgba(0,0,0,.25)"; c.shadowBlur = 8; c.shadowOffsetY = 3;
  c.fillStyle = g; rr(c, x, y, s, s, s * 0.225); c.fill();
  c.shadowColor = "transparent";
  // the soft top sheen iOS icons have
  const sh = c.createLinearGradient(0, y, 0, y + s * 0.5); sh.addColorStop(0, "rgba(255,255,255,.22)"); sh.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = sh; rr(c, x, y, s, s, s * 0.225); c.fill();
  glyph(c, a.n, x, y, s, a.tone === "#FFFFFF" ? "#E5484D" : "#FFFFFF");
  c.restore();
  if (!a.open && dark) { c.fillStyle = "rgba(0,0,0,.18)"; rr(c, x, y, s, s, s * 0.225); c.fill(); }
}
function hourglass(c: CanvasRenderingContext2D, x: number, y: number, s: number) {
  c.save(); c.translate(x, y); c.fillStyle = "#fff";
  c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.7, 0); c.lineTo(s * 0.35, s * 0.5); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(0, s); c.lineTo(s * 0.7, s); c.lineTo(s * 0.35, s * 0.5); c.closePath(); c.fill(); c.restore();
}

function drawScreen(c: CanvasRenderingContext2D, e: number, dark: boolean) {
  const sc = sceneAt(e), left = sc.left;
  const sf = (w: number, s: number) => `${w} ${s * PT}px -apple-system, "SF Pro Text", "SF Pro Display", "Helvetica Neue", "Segoe UI", Roboto, sans-serif`;
  const mmss = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
  const amber = "#F0A04B";

  // wallpaper: a warm dusk, lighter in light appearance
  const g = c.createLinearGradient(0, 0, 0, H);
  if (dark) { g.addColorStop(0, "#3A2A2A"); g.addColorStop(0.45, "#1E1922"); g.addColorStop(1, "#0D0C11"); }
  else { g.addColorStop(0, "#E2A274"); g.addColorStop(0.5, "#A9788C"); g.addColorStop(1, "#5E5480"); }
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const glow = c.createRadialGradient(W * 0.25, H * 0.05, 0, W * 0.25, H * 0.05, W * 0.9);
  glow.addColorStop(0, dark ? "rgba(240,160,75,.28)" : "rgba(255,214,170,.55)"); glow.addColorStop(1, "rgba(240,160,75,0)");
  c.fillStyle = glow; c.fillRect(0, 0, W, H);

  // status bar
  c.fillStyle = "#fff"; c.textAlign = "center"; c.font = sf(600, 17); c.fillText(sc.clock, 58 * PT, 32 * PT);
  const bx = 300 * PT, by = 27 * PT;
  for (let i = 0; i < 4; i++) { c.fillStyle = "#fff"; rr(c, bx + i * 5 * PT, by - (i + 1) * 2.6 * PT + 4 * PT, 3.2 * PT, (i + 1) * 2.6 * PT, 1 * PT); c.fill(); }
  c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1 * PT; rr(c, 350 * PT, 21.5 * PT, 25 * PT, 12 * PT, 3.6 * PT); c.stroke();
  c.fillStyle = "#fff"; rr(c, 352 * PT, 23.5 * PT, 18 * PT, 8 * PT, 2 * PT); c.fill();
  c.fillStyle = "rgba(255,255,255,.55)"; rr(c, 376.5 * PT, 25.5 * PT, 1.6 * PT, 4 * PT, 0.8 * PT); c.fill();

  // Dynamic Island, compact Live Activity: Dinner icon on the left, countdown on the right
  const iw = 196 * PT, ih = 37 * PT, ix = (W - iw) / 2, iy = 11 * PT;
  c.fillStyle = "#000"; rr(c, ix, iy, iw, ih, ih / 2); c.fill();
  c.fillStyle = amber; c.beginPath(); c.arc(ix + 20 * PT, iy + ih / 2, 10 * PT, 0, Math.PI * 2); c.fill();
  glyph(c, "meals", ix + 10 * PT, iy + ih / 2 - 10 * PT, 20 * PT, "#1A1208");
  c.fillStyle = amber; c.textAlign = "right"; c.font = sf(600, 15); c.fillText(mmss, ix + iw - 16 * PT, iy + ih / 2 + 5.5 * PT);

  // TopGuard widget (medium)
  const wx = 24 * PT, wy = 70 * PT, ww = W - 48 * PT, wh = 158 * PT;
  c.save(); c.shadowColor = "rgba(0,0,0,.25)"; c.shadowBlur = 24; c.shadowOffsetY = 6;
  c.fillStyle = dark ? "rgba(28,28,30,.94)" : "rgba(255,255,255,.94)"; rr(c, wx, wy, ww, wh, 22 * PT); c.fill(); c.restore();
  const ink = dark ? "#FFFFFF" : "#000000", sub = dark ? "rgba(235,235,245,.6)" : "rgba(60,60,67,.6)";
  c.fillStyle = amber; rr(c, wx + 16 * PT, wy + 16 * PT, 26 * PT, 26 * PT, 7 * PT); c.fill();
  glyph(c, "meals", wx + 16 * PT, wy + 16 * PT, 26 * PT, "#1A1208");
  c.textAlign = "left"; c.fillStyle = ink; c.font = sf(600, 16); c.fillText("Dinner", wx + 52 * PT, wy + 35 * PT);
  c.fillStyle = sub; c.font = sf(500, 13); c.textAlign = "right"; c.fillText("TopGuard", wx + ww - 16 * PT, wy + 35 * PT);
  c.textAlign = "left"; c.fillStyle = dark ? amber : "#B8650F"; c.font = `600 ${44 * PT}px ui-rounded, "SF Pro Rounded", -apple-system, "Helvetica Neue", sans-serif`;
  c.fillText(mmss, wx + 16 * PT, wy + 100 * PT);
  c.fillStyle = sub; c.font = sf(500, 13); c.fillText("Apps open at 20:00", wx + 16 * PT, wy + 124 * PT);
  const pbx = wx + 16 * PT, pbw = ww - 32 * PT, pby = wy + 138 * PT;
  c.fillStyle = dark ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.08)"; rr(c, pbx, pby, pbw, 5 * PT, 2.5 * PT); c.fill();
  c.fillStyle = amber; rr(c, pbx, pby, Math.max(5 * PT, pbw * (1 - sc.remaining)), 5 * PT, 2.5 * PT); c.fill();
  c.fillStyle = sub; c.font = sf(500, 12); c.textAlign = "right"; c.fillText("Phone & Messages open", wx + ww - 16 * PT, wy + 124 * PT);

  // app grid: 4 × 3, 64 pt icons, Screen Time hourglass names on the limited ones
  const s = 64 * PT, cols = [56, 152, 250, 346].map((v) => v * PT);
  APPS.forEach((a, i) => {
    const cx = cols[i % 4], y = (254 + Math.floor(i / 4) * 96) * PT;
    appIcon(c, a, cx - s / 2, y, s, dark);
    c.font = sf(500, 12); c.textAlign = "center"; c.fillStyle = a.open ? "#fff" : "rgba(255,255,255,.7)";
    c.save(); c.shadowColor = "rgba(0,0,0,.35)"; c.shadowBlur = 4;
    if (a.open) c.fillText(a.label, cx, y + s + 16 * PT);
    else {
      const tw = c.measureText(a.label).width, hs = 9 * PT;
      hourglass(c, cx - (tw + hs + 3 * PT) / 2, y + s + 7.5 * PT, hs);
      c.textAlign = "left"; c.fillText(a.label, cx - (tw + hs + 3 * PT) / 2 + hs + 3 * PT, y + s + 16 * PT);
    }
    c.restore();
  });

  // Search pill
  const spw = 86 * PT, sph = 30 * PT, spx = (W - spw) / 2, spy = H - 150 * PT;
  c.fillStyle = dark ? "rgba(255,255,255,.14)" : "rgba(255,255,255,.32)"; rr(c, spx, spy, spw, sph, sph / 2); c.fill();
  glyph(c, "search", spx + 9 * PT, spy + 5 * PT, 20 * PT, "#fff");
  c.fillStyle = "#fff"; c.font = sf(500, 14); c.textAlign = "left"; c.fillText("Search", spx + 31 * PT, spy + 20 * PT);

  // dock
  const dh = 92 * PT, dy = H - dh - 12 * PT;
  c.fillStyle = dark ? "rgba(255,255,255,.13)" : "rgba(255,255,255,.34)"; rr(c, 12 * PT, dy, W - 24 * PT, dh, 36 * PT); c.fill();
  DOCK.forEach((a, i) => appIcon(c, a, cols[i] - s / 2, dy + (dh - s) / 2, s, dark));
}

export function Phone3D({ label, hint }: { label: string; hint?: string }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current; if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" }); }
    catch { el.classList.add("no-gl"); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    // a soft studio to reflect: this is what makes titanium and glass read as real
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.85;
    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
    camera.position.set(0, 0, 16.5);

    const phone = new THREE.Group();
    const titanium = new THREE.MeshPhysicalMaterial({ color: 0x9C8E7E, metalness: 1, roughness: 0.34, clearcoat: 0.3, clearcoatRoughness: 0.4 });
    const darkMetal = new THREE.MeshPhysicalMaterial({ color: 0x8E8274, metalness: 1, roughness: 0.28 });

    // body: flat sides, chamfered edges
    const bev = 0.04;
    const bodyGeo = new THREE.ExtrudeGeometry(roundRectShape(PW - 2 * bev, PH - 2 * bev, R - bev),
      { depth: PD - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 5, curveSegments: 40 });
    bodyGeo.translate(0, 0, -(PD - 2 * bev) / 2);
    phone.add(new THREE.Mesh(bodyGeo, titanium));

    // antenna lines: thin dark bands across the frame
    const bandMat = new THREE.MeshStandardMaterial({ color: 0x3a3632, roughness: 0.6, metalness: 0.2 });
    ([[0, PH / 2 - 0.62, PW + 0.004, 0.035], [0, -PH / 2 + 0.62, PW + 0.004, 0.035]] as const).forEach(([x, y, w, h]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, PD - 0.1), bandMat); b.position.set(x, y, 0); phone.add(b);
    });

    // front: black glass border, the display, and a reflective cover glass over both
    const zf = PD / 2;
    const front = new THREE.Mesh(flat(PW - 2 * BAND, PH - 2 * BAND, R - BAND),
      new THREE.MeshPhysicalMaterial({ color: 0x030303, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03 }));
    front.position.z = zf + 0.001; phone.add(front);
    const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d")!;
    let dark = scheme.matches, shown = nowElapsed();
    drawScreen(ctx, shown, dark);
    const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const screen = new THREE.Mesh(flat(SW, SH, SR), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    screen.position.z = zf + 0.003; phone.add(screen);
    const cover = new THREE.Mesh(flat(PW - 2 * BAND, PH - 2 * BAND, R - BAND),
      new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02,
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, envMapIntensity: 0.28 }));
    cover.position.z = zf + 0.006; phone.add(cover);

    // back: frosted glass in the frame colour
    const back = new THREE.Mesh(flat(PW - 2 * BAND, PH - 2 * BAND, R - BAND),
      new THREE.MeshPhysicalMaterial({ color: 0xB9AA98, roughness: 0.55, metalness: 0.1, clearcoat: 0.4, clearcoatRoughness: 0.6 }));
    back.rotation.y = Math.PI; back.position.z = -zf - 0.001; phone.add(back);

    // camera plateau (top-left seen from behind = +x here)
    const cam = new THREE.Group();
    const pS = 1.42, pT = 0.05;
    const plateau = new THREE.Mesh(new THREE.ExtrudeGeometry(roundRectShape(pS - 0.04, pS - 0.04, 0.36),
      { depth: pT, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 24 }),
      new THREE.MeshPhysicalMaterial({ color: 0xB9AA98, roughness: 0.12, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05 }));
    plateau.rotation.y = Math.PI; cam.add(plateau);
    const ringGeo = new THREE.CylinderGeometry(0.275, 0.285, 0.1, 48), glassGeo = new THREE.CylinderGeometry(0.215, 0.215, 0.104, 48);
    const lensGlass = new THREE.MeshPhysicalMaterial({ color: 0x05060a, roughness: 0.02, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0, iridescence: 0.6, iridescenceIOR: 1.6 });
    const innerGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.106, 32);
    const inner = new THREE.MeshPhysicalMaterial({ color: 0x0b1a3a, roughness: 0.05, metalness: 0.6, clearcoat: 1 });
    ([[0.31, 0.32], [0.31, -0.32], [-0.32, 0]] as const).forEach(([x, y]) => {
      const g = new THREE.Group();
      const ring = new THREE.Mesh(ringGeo, darkMetal); const glass = new THREE.Mesh(glassGeo, lensGlass); const pupil = new THREE.Mesh(innerGeo, inner);
      g.add(ring, glass, pupil); g.rotation.x = Math.PI / 2; g.position.set(x, y, -pT - 0.06); cam.add(g);
    });
    const flash = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 32), new THREE.MeshPhysicalMaterial({ color: 0xF3E9D2, roughness: 0.3, clearcoat: 1 }));
    flash.rotation.x = Math.PI / 2; flash.position.set(-0.36, 0.42, -pT - 0.03); cam.add(flash);
    const lidar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 32), new THREE.MeshPhysicalMaterial({ color: 0x0a0a0c, roughness: 0.1, clearcoat: 1 }));
    lidar.rotation.x = Math.PI / 2; lidar.position.set(-0.36, -0.42, -pT - 0.03); cam.add(lidar);
    cam.position.set(PW / 2 - 0.12 - pS / 2, PH / 2 - 0.12 - pS / 2, -zf - 0.002);
    phone.add(cam);

    // side keys (from the top: Action, volume up, volume down on the left; side button, Camera Control on the right)
    const key = (side: -1 | 1, top: number, bottom: number, mat: THREE.Material, out = 0.022) => {
      const len = (bottom - top) * PH;
      const k = new THREE.Mesh(new RoundedBoxGeometry(0.06, len, 0.13, 3, 0.025), mat);
      k.position.set(side * (PW / 2 + out - 0.02), PH / 2 - (top * PH + len / 2), 0); phone.add(k);
    };
    key(-1, 0.185, 0.23, darkMetal); key(-1, 0.272, 0.343, darkMetal); key(-1, 0.37, 0.44, darkMetal); key(1, 0.27, 0.39, darkMetal);
    key(1, 0.55, 0.62, new THREE.MeshPhysicalMaterial({ color: 0x1c1c1f, roughness: 0.05, metalness: 0.3, clearcoat: 1 }), 0.006);
    // USB-C port and speaker holes on the bottom edge
    const hole = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.9 });
    const port = new THREE.Mesh(new RoundedBoxGeometry(0.4, 0.06, 0.11, 3, 0.03), hole); port.position.set(0, -PH / 2 + 0.01, 0); phone.add(port);
    for (let i = 0; i < 6; i++) for (const sgn of [-1, 1]) {
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 12), hole); h.position.set(sgn * (0.42 + i * 0.075), -PH / 2 + 0.002, 0); phone.add(h);
    }

    const BASE_Y = -0.34, BASE_X = 0.05;
    phone.rotation.set(BASE_X, BASE_Y, 0.03);
    scene.add(phone);

    // the lamp: warm key from above-left, cool rim behind, soft fill
    const keyL = new THREE.SpotLight(0xffc08a, 140, 40, 0.6, 0.8); keyL.position.set(-5, 6, 8); scene.add(keyL);
    const rim = new THREE.DirectionalLight(0x9fb4ff, 1.3); rim.position.set(6, 2, -5); scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffffff, 0.35); fill.position.set(2, -3, 6); scene.add(fill);

    const size = () => {
      const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      // fit the whole phone with a margin, whatever the tile shape
      const fitH = (PH * 1.14) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      camera.position.z = Math.max(fitH, fitH * 0.62 / Math.min(1, w / h)); camera.updateProjectionMatrix();
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(el);

    const redraw = () => { drawScreen(ctx, shown, dark); tex.needsUpdate = true; };
    const onScheme = () => { dark = scheme.matches; redraw(); if (still) renderer.render(scene, camera); };
    scheme.addEventListener("change", onScheme);

    // drag to turn it all the way round (with inertia), hover to tilt it toward the pointer
    let dragY = 0, dragX = 0, vel = 0, dragging = false, px = 0, py = 0, hoverX = 0, hoverY = 0;
    const tile = el.parentElement;
    const down = (ev: PointerEvent) => { dragging = true; px = ev.clientX; py = ev.clientY; vel = 0; el.classList.add("drag"); tile?.classList.add("touched"); el.setPointerCapture(ev.pointerId); };
    const move = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect();
      hoverX = ((ev.clientX - r.left) / r.width - 0.5); hoverY = ((ev.clientY - r.top) / r.height - 0.5);
      if (!dragging) return;
      const dx = ev.clientX - px, dy = ev.clientY - py; px = ev.clientX; py = ev.clientY;
      vel = dx * 0.012; dragY += vel; dragX = Math.max(-0.5, Math.min(0.5, dragX + dy * 0.006));
      if (still) { phone.rotation.y = BASE_Y + dragY; phone.rotation.x = BASE_X + dragX; renderer.render(scene, camera); }
    };
    const up = () => { dragging = false; el.classList.remove("drag"); };
    const leave = () => { hoverX = 0; hoverY = 0; };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("pointerleave", leave);

    let raf = 0, visible = true;
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const e = nowElapsed();
      if (e !== shown) { shown = e; redraw(); }
      if (!dragging) {
        dragY += vel; vel *= 0.94; dragX *= 0.96;
        // after a spin, settle back to the nearest front-facing turn
        if (Math.abs(vel) < 0.0005) { vel = 0; const target = Math.round(dragY / (Math.PI * 2)) * Math.PI * 2; dragY += (target - dragY) * 0.03; }
      }
      phone.rotation.y = BASE_Y + Math.sin(t / 2800) * 0.26 * (dragging ? 0.3 : 1) + dragY + hoverX * 0.3;
      phone.rotation.x = BASE_X + Math.sin(t / 3600) * 0.025 + dragX + hoverY * 0.16;
      phone.position.y = Math.sin(t / 1900) * 0.07;
      renderer.render(scene, camera);
    };
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0 });
    io.observe(el);
    // under Reduce Motion: no drift, but the clock still ticks once a second
    const clockTimer = still ? window.setInterval(() => { const e = nowElapsed(); if (e !== shown) { shown = e; redraw(); renderer.render(scene, camera); } }, 1000) : 0;
    if (still) renderer.render(scene, camera); else raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf); window.clearInterval(clockTimer); io.disconnect(); ro.disconnect();
      scheme.removeEventListener("change", onScheme);
      el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); el.removeEventListener("pointerleave", leave);
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); const mat = m.material as THREE.Material | undefined; mat?.dispose(); });
      tex.dispose(); envTex.dispose(); pmrem.dispose(); renderer.dispose(); renderer.domElement.remove();
    };
  }, []);
  return <>
    <div ref={host} className="nh-3d" role="img" aria-label={label} />
    {hint && <span className="nh-3d-hint" aria-hidden="true">{hint}</span>}
  </>;
}
