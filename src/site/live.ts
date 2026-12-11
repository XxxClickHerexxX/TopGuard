/* One shared, real-time clock for every phone picture on the site.
   The example evening starts at 19:11:48 during the Dinner rule (19:00–20:00) and runs in real seconds,
   so the status-bar time, the Lock Screen, the Dynamic Island and every countdown agree and tick together.
   When the rule would end, the scene loops back. A single 1-second timer drives all subscribers. */
import { useSyncExternalStore } from "react";

const T0 = Date.now();
const SCENE_START = 19 * 3600 + 11 * 60 + 48; // 19:11:48
const RULE_START = 19 * 3600, RULE_END = 20 * 3600; // Dinner 19:00–20:00

let elapsed = 0;
const subs = new Set<() => void>();
let timer = 0;
function tick() {
  elapsed = Math.floor((Date.now() - T0) / 1000);
  subs.forEach((f) => f());
  timer = window.setTimeout(tick, 1000 - ((Date.now() - T0) % 1000) + 5);
}
function subscribe(f: () => void) {
  subs.add(f);
  if (subs.size === 1) timer = window.setTimeout(tick, 1000 - ((Date.now() - T0) % 1000) + 5);
  return () => { subs.delete(f); if (!subs.size) window.clearTimeout(timer); };
}

/** Seconds since the page opened (updates every second, shared). */
export function useElapsed() { return useSyncExternalStore(subscribe, () => elapsed, () => 0); }
export function nowElapsed() { return Math.floor((Date.now() - T0) / 1000); }

const pad = (n: number) => String(n).padStart(2, "0");
/** "48:12", or "2:14:30" when hours are needed. */
export function fmtLeft(s: number, hours = s >= 3600) {
  s = Math.max(0, Math.floor(s));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return hours ? `${h}:${pad(m)}:${pad(x)}` : `${pad(Math.floor(s / 60))}:${pad(x)}`;
}
export function parseLeft(v: string) {
  const p = v.split(":").map(Number);
  return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + (p[1] ?? 0);
}

/** The scene at a given elapsed second: wall clock, seconds left in Dinner, fraction remaining. */
export function sceneAt(e: number) {
  const span = RULE_END - SCENE_START;
  const now = SCENE_START + (e % span);
  const left = RULE_END - now;
  return {
    clock: `${Math.floor(now / 3600)}:${pad(Math.floor((now % 3600) / 60))}`,
    left, leftText: fmtLeft(left),
    remaining: left / (RULE_END - RULE_START), // 0..1
  };
}
/** The live Dinner scene, shared by every picture. */
export function useScene() { return sceneAt(useElapsed()); }

/** A live countdown that starts at `start` ("12:04", "2:14:30") and loops. */
export function useCountdown(start: string, live = true) {
  const e = useElapsed();
  const total = parseLeft(start);
  if (!live || !total) return start;
  return fmtLeft(total - (e % total), start.split(":").length === 3);
}

/** Today's date as a Lock Screen shows it, e.g. "Saturday, December 5". */
export function lockDate(locale = "en-US") {
  const d = new Date();
  if (locale.startsWith("az")) { // browsers often lack Azerbaijani date names ("M12 11, Fri"), so spell them out
    const days = ["bazar", "bazar ertəsi", "çərşənbə axşamı", "çərşənbə", "cümə axşamı", "cümə", "şənbə"];
    const months = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avqust", "sentyabr", "oktyabr", "noyabr", "dekabr"];
    const w = days[d.getDay()];
    return `${d.getDate()} ${months[d.getMonth()]}, ${w[0].toUpperCase()}${w.slice(1)}`;
  }
  return d.toLocaleDateString(locale, { weekday: "long", month: "long", day: "numeric" });
}
