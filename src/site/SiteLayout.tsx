import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { MxLayout } from "../web/Layout";
import { Ico } from "./mocks";

/** Fades sections in once as they scroll into view (elements with data-fk-reveal). */
function useFkReveal(key: string) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-fk-reveal]:not(.in)"));
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [key]);
}

/** A block that rises in once when scrolled to. */
export function Reveal({ children, className = "", delay = 0, as: Tag = "div", style }: {
  children: React.ReactNode; className?: string; delay?: number; as?: "div" | "li" | "section"; style?: React.CSSProperties;
}) {
  return <Tag data-fk-reveal="" className={className} style={{ transitionDelay: delay ? `${delay}ms` : undefined, ...style }}>{children}</Tag>;
}

/** Public website frame. Since the 2026-12-04 restart, inner pages (log-in, privacy, terms, 404) sit inside the new
 *  Metro Lines frame (src/web/Layout.tsx); their own content keeps the older .fk styles. */
export function SiteLayout({ children }: { children: React.ReactNode; dark?: boolean }) {
  const { pathname } = useLocation();
  useFkReveal(pathname);
  return <MxLayout><div className="fk mx-legacy">{children}</div></MxLayout>;
}

/** Section with a title and an optional intro. `eyebrow` is kept for older callers but not shown (2026-12-04: no labels above headings). */
export function Section({ id, title, intro, children, alt, center, tight }: {
  id?: string; eyebrow?: string; title: React.ReactNode; intro?: React.ReactNode; children: React.ReactNode; alt?: boolean; center?: boolean; tight?: boolean;
}) {
  return (
    <section id={id} className={"fk-section" + (alt ? " fk-alt" : "") + (tight ? " tight" : "")}>
      <div className="fk-wrap">
        <Reveal className={"fk-head" + (center ? " center" : "")}>
          <h2>{title}</h2>
          {intro && <p>{intro}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}

export function Checks({ items }: { items: React.ReactNode[] }) {
  return <ul className="fk-checks">{items.map((x, i) => <li key={i}><Ico n="check" s={17} w={2.6} /><span>{x}</span></li>)}</ul>;
}
