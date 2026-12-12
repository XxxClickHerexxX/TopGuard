import { useEffect, useRef, useState } from "react";
import { DemoBand, Dot, HomeSections } from "./Home";
import { SiteLayout } from "./SiteLayout";
import { Ico, LockScreenPhone } from "./mocks";

/* Backup home, layout A "Lock Screen opening" (owner, 2026-12-04: "do C but make A too as a back up").
   Not linked from the site: open /preview/lock-screen. The page opens on one large Lock Screen with the family-time
   Live Activity; as you scroll, the phone settles and the statement appears beside it. Everything below is shared
   with the main home (Home.tsx). */

/** Live countdown from 48:12, so the Lock Screen feels alive. */
function useCountdown(start = 48 * 60 + 12) {
  const [s, setS] = useState(start);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setS((v) => (v > 0 ? v - 1 : start)), 1000);
    return () => window.clearInterval(id);
  }, [start]);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function HomeLockScreen() {
  const stage = useRef<HTMLElement>(null);
  const time = useCountdown();

  // Scroll progress through the opening (0 at the top, 1 when the phone has settled), as a CSS variable.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { el.style.setProperty("--p", "1"); return; }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
      el.style.setProperty("--p", p.toFixed(3));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);

  return (
    <SiteLayout>
      <section ref={stage} className="fk-ls" aria-labelledby="ls-title">
        <div className="fk-ls-sticky">
          <div className="fk-wrap fk-ls-grid">
            <div className="fk-ls-copy">
              <h1 id="ls-title">Phones rest<Dot /><br /><span className="fk-h-accent">Family time stays<Dot /></span></h1>
              <p className="fk-lead">TopGuard lets parents pause distracting apps on the family's iPhones for dinner, homework, bedtime or a car trip.
                Calls keep working, and everything opens again on time.</p>
              <div className="fk-actions">
                <a href="#join" className="fk-btn">Join the family test <Ico n="arrow" s={17} w={2.2} /></a>
                <a href="#platform" className="fk-btn ghost">For schools and investors</a>
              </div>
            </div>
            <div className="fk-ls-phone"><LockScreenPhone time={time} /></div>
          </div>
          <p className="fk-ls-hint" aria-hidden="true">Scroll <Ico n="arrow" s={14} /></p>
        </div>
      </section>
      <DemoBand />
      <HomeSections />
    </SiteLayout>
  );
}
