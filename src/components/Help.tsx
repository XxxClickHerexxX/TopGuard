import { useState } from "react";
import { L } from "../site/i18n";
import { Icon } from "./Icon";

/** A small "?" that explains something in plain words. */
export function Help({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="help">
      <button type="button" className="help-btn" aria-label={L("What is this?", "Bu nədir?", "Что это?")} onClick={() => setOpen(!open)}><Icon name="help" size={16} /></button>
      {open && <span className="help-pop" role="note">{children}</span>}
    </span>
  );
}

/** Page title with a one-line explanation. */
export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="page-head">
      <div><h1>{title}</h1>{subtitle && <p className="subtitle">{subtitle}</p>}</div>
      {action}
    </div>
  );
}
