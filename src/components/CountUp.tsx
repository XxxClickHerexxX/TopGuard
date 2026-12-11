import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "../lib/motion";

/** Shows a number (or text with numbers in it, like "12/30" or "6h 45m") and rolls each number from its old value
 *  to the new one, so live figures tick instead of jumping. Text without numbers is shown as is. */
export function CountUp({ value, duration = 650 }: { value: number | string; duration?: number }) {
  const text = String(value);
  const zero = (x: string) => x.replace(/\d+/g, "0");
  // First paint shows zeros, then rolls up (shownRef = what is on screen now, so React's dev double-run of effects
  // and a value that changes mid-roll both continue from the number actually shown).
  const [shown, setShown] = useState(() => (reducedMotion() ? text : zero(text)));
  const shownRef = useRef(shown);
  const show = (x: string) => { shownRef.current = x; setShown(x); };

  useEffect(() => {
    const from = shownRef.current;
    const a = from.split(/(\d+)/), b = text.split(/(\d+)/);
    // Only animate when the shape is the same (same words, same count of numbers); otherwise just show the new text.
    const same = a.length === b.length && a.every((p, i) => (i % 2 ? true : p === b[i]));
    if (!same || reducedMotion() || from === text) { show(text); return; }
    let raf = 0; const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / duration), e = 1 - Math.pow(1 - k, 3);
      show(b.map((p, i) => (i % 2 ? String(Math.round(Number(a[i]) + (Number(p) - Number(a[i])) * e)) : p)).join(""));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [text, duration]);

  return <>{shown}</>;
}
