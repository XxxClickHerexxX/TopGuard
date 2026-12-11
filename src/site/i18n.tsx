import { createContext, useCallback, useContext, useEffect, useState } from "react";

/** Website languages. English is the default; Azerbaijani and Russian are chosen with the switch in the header
 *  (remembered in this browser) or a link with ?lang=az / ?lang=ru. The admin panel uses the same language
 *  (switch in its top bar and menu, EA 2026-12-09). */
export type Lang = "en" | "az" | "ru";

export const LANGS: { code: Lang; label: string; name: string }[] = [
  { code: "en", label: "EN", name: "English" },
  { code: "az", label: "AZ", name: "Azərbaycanca" },
  { code: "ru", label: "RU", name: "Русский" },
];

const KEY = "tunedout.lang";
const isLang = (v: unknown): v is Lang => v === "en" || v === "az" || v === "ru";

function startLang(): Lang {
  try {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (isLang(q)) { localStorage.setItem(KEY, q); return q; }
    const saved = localStorage.getItem(KEY);
    if (isLang(saved)) return saved;
  } catch { /* storage blocked: stay in English */ }
  return "en";
}

/** The language being drawn right now, for code outside components (panel pages, lib/types labels).
 *  The panel remounts when the language changes, so `L(...)` there is always current. */
let current: Lang = "en";
export const currentLang = () => current;
/** `L(english, azerbaijani, russian)` without a hook. */
export const L = <T,>(en: T, az: T, ru: T): T => (current === "az" ? az : current === "ru" ? ru : en);
/** Locale for dates and times in the current language. */
export const locale = () => (current === "az" ? "az-Latn-AZ" : current === "ru" ? "ru-RU" : "en-GB");
/** A record whose values are [en, az, ru]; reading a key gives the current language's text. */
export function tri<K extends string>(r: Record<K, [string, string, string]>): Record<K, string> {
  return new Proxy({} as Record<K, string>, {
    get: (_, k) => { const v = (r as Record<string, [string, string, string]>)[k as string]; return v ? L(v[0], v[1], v[2]) : undefined; },
    has: (_, k) => k in r,
    ownKeys: () => Reflect.ownKeys(r),
    getOwnPropertyDescriptor: (_, k) => {
      const v = (r as Record<string, [string, string, string]>)[k as string];
      return v ? { enumerable: true, configurable: true, writable: false, value: L(v[0], v[1], v[2]) } : undefined;
    },
  });
}

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "en", setLang: () => {} });

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(startLang);
  current = lang;
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = useCallback((l: Lang) => {
    current = l;
    setLangState(l);
    try { localStorage.setItem(KEY, l); } catch { /* fine: just not remembered */ }
  }, []);
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);

/** `t(english, azerbaijani, russian)`: picks the text for the current language. Works for strings, arrays and JSX. */
export function useT() {
  const { lang } = useLang();
  return useCallback(<T,>(en: T, az: T, ru: T): T => (lang === "az" ? az : lang === "ru" ? ru : en), [lang]);
}

/** EN · AZ · RU switch for the header and the phone menu. */
export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <div className={"site-lang " + className} role="group" aria-label="Language / Dil / Язык">
      {LANGS.map((l) => (
        <button key={l.code} type="button" lang={l.code} className={lang === l.code ? "on" : ""} aria-pressed={lang === l.code}
          title={l.name} aria-label={l.name} onClick={() => setLang(l.code)}>{l.label}</button>
      ))}
    </div>
  );
}

/** A list whose items follow the current language (for weekday and month names kept in a module constant). */
export function triList(en: string[], az: string[], ru: string[]): string[] {
  return new Proxy([] as string[], {
    get: (_, k) => { const a = L(en, az, ru); const v = Reflect.get(a, k); return typeof v === "function" ? v.bind(a) : v; },
    has: (_, k) => k in L(en, az, ru),
  });
}
