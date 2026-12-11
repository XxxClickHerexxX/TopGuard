/** TopGuard logos from the concept brand book (2026-12-09): the "o" of "top" is the lock mascot (red, keyhole eyes,
 *  smile). Path data comes from brand/mascot-2026-12-09 (see mascotArt.ts). Letters and the shackle use currentColor:
 *  graphite #333333 on light backgrounds, cream on dark ones. Never typed in a font. No "by TopDesign" byline
 *  (EA 2026-12-09: not merging with TopDesign yet). */
import { ART } from "./mascotArt";

const RED = "#C1272D";

function Paths({ paths }: { paths: readonly (readonly [string, string])[] }) {
  return <>{paths.map(([fill, d], i) => <path key={i} fill={fill === "ink" ? "currentColor" : fill} d={d} />)}</>;
}

/** The mascot mark on its own (the lock with its face). For icons, avatars and small spots. Size = height in px. */
export function Logo({ size = 30 }: { size?: number; mono?: boolean }) {
  const [x, y, w, h] = ART.mark.viewBox.split(" ").map(Number);
  return (
    <svg height={size} width={Math.round(size * w / h)} viewBox={`${x} ${y} ${w} ${h}`} role="img" aria-label="TopGuard" className="logo">
      <Paths paths={ART.mark.paths} />
    </svg>
  );
}

/** The horizontal "top guard" logo: the main version for the website and documents. Height in px; width follows. */
export function Wordmark({ height = 26 }: { height?: number; mono?: boolean; byline?: boolean }) {
  const [x, y, w, h] = ART.horizontal.viewBox.split(" ").map(Number);
  return (
    <svg height={height} width={Math.round(height * w / h)} viewBox={`${x} ${y} ${w} ${h}`} role="img" aria-label="TopGuard" className="wordmark">
      <Paths paths={ART.horizontal.paths} />
    </svg>
  );
}

/** The TopDesign logo (cleaned from EA's reference image, brand/topdesign/). Letters follow currentColor, the "s" stays red.
 *  Source is 689 x 157 px; the baseline sits at 72.3 % of its height. */
const TD_RATIO = 689 / 157, TD_BASELINE = 0.723;
export function ByTopDesign({ height = 13, mono = false }: { height?: number; mono?: boolean }) {
  const fs = Math.max(9, Math.round(height * 0.62));
  return (
    <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "flex-end", gap: Math.round(height * 0.28), lineHeight: 1 }}>
      <span style={{ font: `500 ${fs}px Inter, -apple-system, "Segoe UI", sans-serif`, opacity: 0.7, whiteSpace: "nowrap",
        paddingBottom: Math.max(0, Math.round(height * (1 - TD_BASELINE) - fs * 0.2)) }}>by</span>
      <TopDesignLogo height={height} mono={mono} />
    </span>
  );
}

/** The TopDesign logo on its own (letters in currentColor, red "s"). Height in px; width follows. */
export function TopDesignLogo({ height = 20, mono = false, label }: { height?: number; mono?: boolean; label?: boolean }) {
  const ink = "url(/brand/topdesign-ink-mask.png) center / contain no-repeat";
  const red = "url(/brand/topdesign-red.png) center / contain no-repeat";
  return (
    <span role={label ? "img" : undefined} aria-label={label ? "TopDesign" : undefined} aria-hidden={label ? undefined : true}
      style={{ position: "relative", display: "inline-block", verticalAlign: "middle", height, width: Math.round(height * TD_RATIO) }}>
      <span style={{ position: "absolute", inset: 0, background: "currentColor", WebkitMask: ink, mask: ink }} />
      <span style={{ position: "absolute", inset: 0, background: mono ? "currentColor" : RED, WebkitMask: red, mask: red }} />
    </span>
  );
}

