import { useState } from "react";
import { ART } from "./mascotArt";

/** The TopGuard lock mascot (concept brand book, 2026-12-09). Four faces show a phone's status:
 *  blocked (red, closed), open (green, shackle up, laughing), supervised (graphite, looking aside), offline (stone, asleep).
 *  Drawn from the brand book's own vector parts (mascotArt.ts, a 153 x 227.58 box with room for the open shackle).
 *  `lively` adds a blink, a glance, a hop or a floating "z" on a slow CSS loop; prefers-reduced-motion turns it off
 *  (mascot.css). Click it and it jumps. */
export type Mood = "blocked" | "open" | "supervised" | "offline";

const FACE: Record<Mood, string> = { blocked: "#F0483E", open: "#2FA86A", supervised: "#55504B", offline: "#B8B0A3" };
const EDGE: Record<Mood, string> = { blocked: "#C1272D", open: "#1F7F4E", supervised: "#2B2827", offline: "#968E82" };
const PUPIL = "#2E2A2A";
const P = ART.parts;

export const MOOD_WORD: Record<Mood, [string, string, string]> = {
  blocked: ["Blocked", "Bağlı", "Заблокирован"],
  open: ["Open", "Açıq", "Открыт"],
  supervised: ["Supervised", "Nəzarətdə", "Под присмотром"],
  offline: ["Offline", "Oflayn", "Не в сети"],
};

export function Mascot({ mood, size = 120, lively = true, onDark = false, label, className = "" }: {
  mood: Mood; size?: number; lively?: boolean; onDark?: boolean; label?: string; className?: string;
}) {
  const [poke, setPoke] = useState(0);
  const shackle = mood === "offline" ? "#968E82" : onDark ? "#FFFFFF" : "#333333";
  const w = Math.round(size * 153 / 227.58);
  return (
    <svg className={"mc" + (lively ? " lively" : "") + (poke % 2 ? " poke-a" : poke ? " poke-b" : "") + (className ? " " + className : "")}
      data-mood={mood} width={w} height={size} viewBox="0 0 153 227.58"
      role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      onClick={() => setPoke((n) => n + 1)}>
      <g className="mc-body">
        <path className="mc-shut" fill={shackle} d={P.shackle} />
        <path className="mc-up" fill={shackle} d={P.shackleOpen} />
        <path className="mc-edge" fill={EDGE[mood]} d={P.edge} />
        <path className="mc-face" fill={FACE[mood]} d={P.face} />
        <g className="mc-f mc-look">
          <g className="mc-eye"><path fill="#FFFFFF" d={P.eyeL} /><g className="mc-pupil"><path fill={PUPIL} d={P.keyL} /><path fill="#FFFFFF" d={P.glintL} /></g></g>
          <g className="mc-eye"><path fill="#FFFFFF" d={P.eyeR} /><g className="mc-pupil"><path fill={PUPIL} d={P.keyR} /><path fill="#FFFFFF" d={P.glintR} /></g></g>
          <path className="mc-smile" fill={mood === "supervised" ? "#FFFFFF" : PUPIL} d={P.smile} />
        </g>
        <g className="mc-f mc-happy">
          <path fill="#FFFFFF" d={P.happyL} /><path fill="#FFFFFF" d={P.happyR} /><path className="mc-laugh" fill="#FFFFFF" d={P.laugh} />
        </g>
        <g className="mc-f mc-sleep">
          <path fill="#FFFFFF" d={P.sleepL} /><path fill="#FFFFFF" d={P.sleepR} /><path fill="#FFFFFF" d={P.flat} />
        </g>
      </g>
      <text className="mc-z" x="118" y="70" fill="#968E82">z</text>
    </svg>
  );
}

/** Status chip (concept page 10): the mood's dot and word. */
export function MoodChip({ mood, children }: { mood: Mood; children: React.ReactNode }) {
  return <span className="mc-chip" data-mood={mood}><i aria-hidden="true" />{children}</span>;
}
