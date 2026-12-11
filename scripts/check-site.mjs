// Website checks that need nothing extra installed.
// Run: npm run check
//  1. TypeScript typecheck.
//  2. Every internal link (to="/..." or href="/...") points at a real route.
//  3. Every #anchor on a link exists as an id somewhere in the source.
//  4. Every website page title exists in EN, AZ and RU.
import { execSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const src = join(root, "src");
let failed = 0;
const fail = (m) => { failed++; console.log("  FAIL " + m); };

console.log("1. Typecheck");
try { execSync("npx tsc -p .", { cwd: root, stdio: "pipe" }); console.log("  ok"); }
catch (e) { fail("tsc:\n" + e.stdout); }

const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : /\.(tsx?|ts)$/.test(f) && files.push(p); } })(src);
const all = files.map((f) => [f, readFileSync(f, "utf8")]);

console.log("2. Internal links point at real pages");
const app = readFileSync(join(src, "App.tsx"), "utf8");
const routes = [...app.matchAll(/path="(\/[^"]*)"/g)].map((m) => m[1]);
const routeOk = (p) => routes.some((r) => r === p || new RegExp("^" + r.replace(/:[^/]+/g, "[^/]+") + "$").test(p));
const links = new Map();
for (const [f, s] of all) for (const m of s.matchAll(/(?:to|href)="(\/[^"]*)"/g)) links.set(m[1], f.replace(src + "/", ""));
for (const [l, f] of links) { const path = l.split(/[?#]/)[0] || "/"; if (!routeOk(path)) fail(`${l} (in ${f}) has no route`); }
if (!failed) console.log(`  ok (${links.size} links)`);

console.log("3. #anchors exist");
const ids = new Set();
for (const [, s] of all) for (const m of s.matchAll(/id[=:]\s*["'{`]+([\w-]+)/g)) ids.add(m[1]);
const before = failed;
for (const [l, f] of links) { const h = l.split("#")[1]; if (h && !ids.has(h)) fail(`${l} (in ${f}): no element with id "${h}"`); }
if (failed === before) console.log("  ok");

console.log("4. Every website page title exists in EN, AZ and RU");
const keysIn = (txt) => new Set([...txt.matchAll(/"(\/[^"]*)":/g)].map((m) => m[1]));
const en = keysIn(app.match(/const SITE_TITLES[^=]*=\s*{([\s\S]*?)\n};/)?.[1] ?? "");
const langBlock = app.match(/SITE_TITLES_LANG[^=]*=\s*{([\s\S]*?)\n};/)?.[1] ?? "";
const az = keysIn(langBlock.match(/az:\s*{([\s\S]*?)}/)?.[1] ?? "");
const ru = keysIn(langBlock.match(/ru:\s*{([\s\S]*?)}/)?.[1] ?? "");
const adminOnly = (k) => k.startsWith("/schools") || k === "/meetings";
const b4 = failed;
for (const k of en) if (!adminOnly(k)) { if (!az.has(k)) fail(`${k}: no AZ title`); if (!ru.has(k)) fail(`${k}: no RU title`); }
if (failed === b4) console.log(`  ok (${[...en].filter((k) => !adminOnly(k)).length} pages)`);

console.log(failed ? `\n${failed} problem(s) found.` : "\nAll checks passed.");
process.exit(failed ? 1 : 0);
