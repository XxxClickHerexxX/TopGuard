import { useEffect, useRef, useState, type ReactNode } from "react";
import { L } from "../site/i18n";

/** A small "more" button for a table row. The actions sit in a menu, so rows stay one line tall. */
export function RowMenu({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const click = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", click); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", click); document.removeEventListener("keydown", key); };
  }, [open]);
  return (
    <div className="row-menu" ref={ref}>
      <button type="button" className="small-round row-menu-btn" aria-haspopup="menu" aria-expanded={open}
        aria-label={L(`Actions for ${label}`, `${label} üçün əməllər`, `Действия: ${label}`)} onClick={() => setOpen(!open)}>
        <span aria-hidden="true">•••</span>
      </button>
      {open && <div className="row-menu-pop" role="menu" onClick={() => setOpen(false)}>{children}</div>}
    </div>
  );
}
