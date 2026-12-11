/* Line drawings for the website (one hand, one stroke weight): simple people and objects drawn in SVG.
   Stroke follows currentColor so a drawing works in black on light blocks and white on dark ones. Accent strokes use --acc. */
import type { CSSProperties } from "react";

const S = { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;
type P = { className?: string; style?: CSSProperties; accent?: string };

/** Three family members at a table; the middle one (the child) has a small accent swirl. */
export function FamilyTable({ className, style, accent = "#E57A54" }: P) {
  return (
    <svg viewBox="0 0 420 190" className={className} style={style} aria-hidden="true">
      <g {...S}>
        <circle cx="70" cy="52" r="24" /><path d="M34 150c0-36 16-56 36-56s36 20 36 56" />
        <circle cx="210" cy="64" r="19" /><path d="M181 150c0-28 13-44 29-44s29 16 29 44" />
        <circle cx="348" cy="50" r="26" /><path d="M308 150c0-38 18-60 40-60s40 22 40 60" />
        <path d="M10 158h400" /><path d="M130 158v26M290 158v26" />
        <path d="M150 140h34" /><path d="M248 140h30" />
        <path d="M197 42c7-12 25-11 28 1" stroke={accent} />
      </g>
    </svg>
  );
}

/** A child holding up a phone and asking. */
export function ChildAsking({ className, style, accent = "#7B67C7" }: P) {
  return (
    <svg viewBox="0 0 220 200" className={className} style={style} aria-hidden="true">
      <g {...S}>
        <circle cx="80" cy="62" r="22" /><path d="M44 190c0-44 16-70 36-70s36 26 36 70" />
        <path d="M108 140l26-34" /><rect x="128" y="70" width="26" height="44" rx="6" />
        <path d="M150 34h56a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10h-34l-12 12v-12h-10a10 10 0 0 1-10-10V44a10 10 0 0 1 10-10z" stroke={accent} />
        <path d="M164 54h36" stroke={accent} />
      </g>
    </svg>
  );
}

export function Pin({ className, style, accent = "#1F9774" }: P) {
  return (
    <svg viewBox="0 0 120 120" className={className} style={style} aria-hidden="true">
      <g {...S}><path d="M60 104s34-30 34-56a34 34 0 0 0-68 0c0 26 34 56 34 56z" /><path d="M46 52l14-12 14 12v16H46z" stroke={accent} /><ellipse cx="60" cy="108" rx="30" ry="6" /></g>
    </svg>
  );
}
export function Clock({ className, style, accent = "#D98224" }: P) {
  return (
    <svg viewBox="0 0 120 120" className={className} style={style} aria-hidden="true">
      <g {...S}><circle cx="60" cy="60" r="44" /><path d="M60 32v28l18 12" stroke={accent} /><path d="M60 10v6M60 104v6M10 60h6M104 60h6" /></g>
    </svg>
  );
}
export function People({ className, style, accent = "#E57A54" }: P) {
  return (
    <svg viewBox="0 0 120 120" className={className} style={style} aria-hidden="true">
      <g {...S}><circle cx="42" cy="44" r="14" /><path d="M18 104c0-24 10-38 24-38s24 14 24 38" /><circle cx="82" cy="50" r="12" stroke={accent} /><path d="M62 104c0-20 9-32 20-32s20 12 20 32" stroke={accent} /></g>
    </svg>
  );
}
/** A student at a desk. */
export function Student({ className, style, accent = "#2983C7" }: P) {
  return (
    <svg viewBox="0 0 200 160" className={className} style={style} aria-hidden="true">
      <g {...S}><circle cx="90" cy="40" r="20" /><path d="M58 120c0-34 14-52 32-52s32 18 32 52" /><path d="M20 120h160M40 120v34M160 120v34" /><path d="M120 112h40v-6h-40z" stroke={accent} /><path d="M126 100l26-6" stroke={accent} /></g>
    </svg>
  );
}
/** A worker in a hard hat. */
export function Worker({ className, style, accent = "#D98224" }: P) {
  return (
    <svg viewBox="0 0 160 160" className={className} style={style} aria-hidden="true">
      <g {...S}><circle cx="80" cy="58" r="20" /><path d="M56 46a24 24 0 0 1 48 0z" stroke={accent} /><path d="M52 46h56" stroke={accent} /><path d="M44 150c0-40 16-62 36-62s36 22 36 62" /><path d="M66 112h28" /></g>
    </svg>
  );
}
/** A rising line on a page (investors). */
export function Growth({ className, style, accent = "#6EE0A8" }: P) {
  return (
    <svg viewBox="0 0 160 140" className={className} style={style} aria-hidden="true">
      <g {...S}><rect x="16" y="14" width="128" height="112" rx="12" /><path d="M34 100l30-26 22 16 38-40" stroke={accent} /><path d="M110 50h14v14" stroke={accent} /></g>
    </svg>
  );
}
