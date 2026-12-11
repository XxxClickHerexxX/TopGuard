import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { L } from "../site/i18n";
import { Icon } from "./Icon";

/** The small dark message at the bottom of the page ("Monday hours moved · Undo"). */
export interface ToastInput { text: string; tone?: "ok" | "error"; undo?: () => void | Promise<void> }
interface ToastItem extends ToastInput { id: number; leaving?: boolean }

const Ctx = createContext<(t: ToastInput) => void>(() => undefined);
export const useToast = () => useContext(Ctx);

const SHOW_MS = 6000;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);
  const timers = useRef(new Map<number, number>());

  const dismiss = useCallback((id: number) => {
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, leaving: true } : x)));
    window.setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), 260);
    const t = timers.current.get(id); if (t) { clearTimeout(t); timers.current.delete(id); }
  }, []);

  const show = useCallback((t: ToastInput) => {
    const id = ++seq.current;
    // One message at a time, like the planner: a new one replaces the old one.
    setItems((xs) => [...xs.map((x) => ({ ...x, leaving: true })), { ...t, id }]);
    window.setTimeout(() => setItems((xs) => xs.filter((x) => x.id === id || !x.leaving)), 260);
    timers.current.set(id, window.setTimeout(() => dismiss(id), SHOW_MS));
  }, [dismiss]);

  useEffect(() => () => { timers.current.forEach((t) => clearTimeout(t)); }, []);

  return (
    <Ctx.Provider value={show}>
      {children}
      <div className="toast-host" role="status" aria-live="polite">
        {items.map((x) => (
          <div key={x.id} className={`toast ${x.tone ?? "ok"}${x.leaving ? " leaving" : ""}`}>
            <Icon name={x.tone === "error" ? "alert" : "check"} size={16} />
            <span>{x.text}</span>
            {x.undo && <button type="button" className="toast-undo" onClick={async () => { dismiss(x.id); await x.undo!(); }}>{L("Undo", "Geri al", "Отменить")}</button>}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
