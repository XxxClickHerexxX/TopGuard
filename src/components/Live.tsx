import type { Tone } from "../lib/live";
import { L } from "../site/i18n";

/** Round initials avatar, tinted by status. */
export function Avatar({ initials, tone = "", size = 38 }: { initials: string; tone?: Tone; size?: number }) {
  return <span className={`avatar ${tone}`} style={{ width: size, height: size, fontSize: size * 0.36 }} aria-hidden>{initials}</span>;
}

/** Pulsing "Live" dot shown on pages that update by themselves. */
export function LiveDot({ label = L("Live", "Canlı", "В эфире") }: { label?: string }) {
  return <span className="live-dot"><span className="pulse" />{label}</span>;
}

/** A row of filter chips with counts. */
export function FilterChips<T extends string>({ value, onChange, options }: {
  value: T; onChange: (v: T) => void; options: { value: T; label: string; count?: number; tone?: Tone }[];
}) {
  return (
    <div className="filter-chips" role="tablist">
      {options.map((o) => (
        <button key={o.value} role="tab" aria-selected={value === o.value}
          className={`fchip ${value === o.value ? "on" : ""} ${o.tone ?? ""}`} onClick={() => onChange(o.value)}>
          {o.label}{o.count !== undefined && <span className="fcount">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

/** Thin progress bar (e.g. students in the zone). */
export function Meter({ value, total, tone = "ok" }: { value: number; total: number; tone?: Tone }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return <div className={`meter ${tone}`} role="meter" aria-valuenow={value} aria-valuemin={0} aria-valuemax={total}><span style={{ width: `${pct}%` }} /></div>;
}
