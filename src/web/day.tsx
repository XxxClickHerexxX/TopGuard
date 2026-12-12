/* "Day clock" website (chosen 2026-12-05). The whole site is a day: every page lives at its own hour, with that hour's sky,
   and every page top is composed differently (a dial, a sunset, a timetable, a shift board, a night sky...).
   The homepage scrolls through a day: the sky blends between hours, the clock counts the minutes, the sun crosses the sky.
   Facts only from PRODUCT.md "Evidence on Hand" and the project changelog; example data is labelled. */
import { Children, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { useT } from "../site/i18n";
import { Ico, RulesCard } from "../site/mocks";
import { Fk } from "./Layout";

/* ---------- The hours ---------- */
export type Sky = { time: string; bg: string; fg: string; dim: string; dark?: boolean };
const SKY_RAW = {
  dawn: { time: "06:00", bg: "#17130F", fg: "#EEEAE4", dim: "#A9A49C", dark: true },
  morning: { time: "07:30", bg: "#121214", fg: "#EEEAE4", dim: "#A9A49C", dark: true },
  school: { time: "08:30", bg: "#0E131B", fg: "#EEEAE4", dim: "#A9A49C", dark: true },
  access: { time: "09:30", bg: "#101516", fg: "#EEEAE4", dim: "#A9A49C", dark: true },
  investors: { time: "10:00", bg: "#0F1319", fg: "#EEEAE4", dim: "#A9A49C", dark: true },
  pricing: { time: "11:00", bg: "#101411", fg: "#EEEAE4", dim: "#A9A49C", dark: true },
  noon: { time: "12:00", bg: "#121313", fg: "#EEEAE4", dim: "#A9A49C", dark: true },
  faq: { time: "13:00", bg: "#141210", fg: "#EEEAE4", dim: "#A9A49C", dark: true },
  help: { time: "14:00", bg: "#0F1317", fg: "#EEEAE4", dim: "#A9A49C", dark: true },
  contact: { time: "15:00", bg: "#15110E", fg: "#EEEAE4", dim: "#A9A49C", dark: true },
  afternoon: { time: "16:30", bg: "#16110D", fg: "#EEEAE4", dim: "#A9A49C", dark: true },
  golden: { time: "17:00", bg: "#17110E", fg: "#EEEAE4", dim: "#A9A49C", dark: true },
  press: { time: "18:00", bg: "#170F0D", fg: "#EEEAE4", dim: "#A9A49C", dark: true },
  evening: { time: "19:00", bg: "#1A100C", fg: "#EEEAE4", dim: "#A9A49C", dark: true },
  news: { time: "20:00", bg: "#170E14", fg: "#EEEAE4", dim: "#A9A49C", dark: true },
  night: { time: "21:30", bg: "#0B0D14", fg: "#EEEAE4", dim: "#A9A49C", dark: true },
  late: { time: "22:30", bg: "#0D0E14", fg: "#EEEAE4", dim: "#A9A49C", dark: true },
};
export type Hour = keyof typeof SKY_RAW;
export const SKY: Record<Hour, Sky> = SKY_RAW;

export type Kind = "how" | "family" | "education" | "industrial" | "security" | "resources" | "about" | "investors"
  | "contact" | "pricing" | "faq" | "help" | "press" | "news" | "status" | "access" | "cookies" | "plain";
const KINDS: Record<string, [Kind, Hour]> = {
  "/how-it-works": ["how", "morning"], "/families": ["family", "evening"], "/education": ["education", "school"],
  "/industrial": ["industrial", "dawn"], "/security": ["security", "night"], "/resources": ["resources", "noon"],
  "/about": ["about", "golden"], "/investors": ["investors", "investors"], "/contact": ["contact", "contact"],
  "/pricing": ["pricing", "pricing"], "/faq": ["faq", "faq"], "/help": ["help", "help"], "/press": ["press", "press"],
  "/whats-new": ["news", "news"], "/status": ["status", "noon"], "/accessibility": ["access", "access"], "/delete-account": ["access", "access"], "/privacy": ["access", "access"], "/cookies": ["cookies", "late"],
};
export function usePageHour(): [Kind, Sky] {
  const { pathname } = useLocation();
  const k = KINDS[pathname] ?? (["plain", "morning"] as [Kind, Hour]);
  return [k[0], SKY[k[1]]];
}
const skyStyle = (s: Sky) => ({ background: s.bg, color: s.fg, ["--dim" as string]: s.dim } as CSSProperties);

/* ---------- Small helpers ---------- */
function useNow(stepMs = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = window.setInterval(() => setNow(new Date()), stepMs); return () => window.clearInterval(id); }, [stepMs]);
  return now;
}
export const prefersStill = () => typeof window !== "undefined" && (window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.webdriver);

/** Reveals blocks as they scroll into view (skipped with reduced motion and in automated captures). */
export function useReveal() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (prefersStill()) return;
    const root = document.querySelector("main.sr");
    if (!root) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>(
      ".sr-sec .mx-wrap > *, .mx-section .mx-wrap > *, .dy-band > *, .sr-funcs > *, .sr-steps > *, .sr-res > *, .sr-who > *, .sr-split > *, .sr-tiles > *, .sr-status > li, .dy-cards > *, .dy-list > *"));
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { (e.target as HTMLElement).classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach((el) => {
      if (el.closest(".dy-top, .dk-day")) return;
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) return; // already on screen: leave it
      el.classList.add("rv");
      const sib = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
      el.style.transitionDelay = `${Math.min(sib, 5) * 70}ms`;
      io.observe(el);
    });
    return () => io.disconnect();
  }, [pathname]);
}

/* ---------- Page tops: one composition per page ---------- */
type TopProps = { tag?: ReactNode; title: ReactNode; under?: ReactNode; lead: ReactNode; actions?: ReactNode; art?: ReactNode; motif?: ReactNode };

export function DayHeader(p: TopProps) {
  const [kind, sky] = usePageHour();
  const phones = p.art ? Children.toArray(p.art) : [];
  const copy = (align: "left" | "center" = "left") => (
    <div className={"dy-copy " + align}>
      <h1>{p.title}</h1>
      {p.under}
      <p className="dy-lead">{p.lead}</p>
      {p.tag && <div className="dy-meta">{p.tag}</div>}
      {p.actions && <div className="dy-actions">{p.actions}</div>}
    </div>
  );
  const cls = "dy-top dy-" + kind + (sky.dark ? " is-dark" : "");

  switch (kind) {
    case "how":
      // Real app screens when the page passes two (parent + child); the clock face stays as a fallback.
      return <section className={cls} style={skyStyle(sky)}><div className="mx-wrap dy-grid">{copy()}{phones.length > 1 ? <div className="dy-duo"><Fk>{phones[0]}</Fk><Fk>{phones[1]}</Fk></div> : <Dial />}</div></section>;
    case "family":
      return (
        <section className={cls} style={skyStyle(sky)}>
          <div className="dy-sunset" aria-hidden="true"><i className="sun" /><i className="haze" /></div>
          <div className="mx-wrap">{copy("center")}</div>
          {phones.length > 0 && <div className="dy-fan"><Fk>{phones.slice(0, 3)}</Fk></div>}
        </section>
      );
    case "education":
      return (
        <section className={cls} style={skyStyle(sky)}>
          <div className="mx-wrap dy-grid">{copy()}{phones[1] && <div className="dy-phone"><Fk>{phones[1]}</Fk></div>}</div>
          <Timetable />
        </section>
      );
    case "industrial":
      return (
        <section className={cls} style={skyStyle(sky)}>
          <i className="dy-rise" aria-hidden="true" />
          <div className="mx-wrap dy-grid">{copy()}<ShiftBoard /></div>
        </section>
      );
    case "security":
      return (
        <section className={cls} style={skyStyle(sky)}>
          <Stars /><i className="dy-moon" aria-hidden="true" />
          <div className="mx-wrap">{copy("center")}</div>
          {phones.length > 0 && <div className="dy-solo"><Fk>{phones[0]}</Fk></div>}
        </section>
      );
    case "resources":
      return <section className={cls} style={skyStyle(sky)}><i className="dy-noon" aria-hidden="true" /><div className="mx-wrap dy-grid">{copy()}<QuickTiles /></div></section>;
    case "about":
      return <section className={cls} style={skyStyle(sky)}><div className="mx-wrap">{copy()}<Since /></div></section>;
    case "investors":
      return <section className={cls} style={skyStyle(sky)}><div className="mx-wrap dy-grid">{copy()}<Markets /></div></section>;
    case "status":
      return <section className={cls} style={skyStyle(sky)}><div className="mx-wrap dy-grid">{copy()}<LiveClock /></div></section>;
    default:
      return (
        <section className={cls + " dy-doc"} style={skyStyle(sky)}>
          <div className="dy-doc-clock" aria-hidden="true">{sky.time}</div>
          <div className="mx-wrap dy-grid">{copy()}{p.motif ?? (phones[0] ? <div className="dy-phone"><Fk>{phones[0]}</Fk></div> : null)}</div>
        </section>
      );
  }
}

/** How it works: a clock face whose three arcs are the three steps. */
function Dial() {
  const t = useT();
  const arc = (a0: number, a1: number, r = 150) => {
    const p = (a: number) => [200 + r * Math.sin((a * Math.PI) / 180), 200 - r * Math.cos((a * Math.PI) / 180)];
    const [x0, y0] = p(a0); const [x1, y1] = p(a1);
    return `M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
  };
  const steps: [string, string, string][] = [
    ["#2FA86A", t("Make a rule", "Qayda yaradın", "Создайте правило"), t("Place, time, people", "Yer, vaxt, insanlar", "Место, время, люди")],
    ["#333333", t("Phones follow", "Telefonlar əməl edir", "Телефоны выполняют"), t("On time, even offline", "Vaxtında, internetsiz də", "Вовремя, даже офлайн")],
    ["#F0483E", t("Ask and approve", "İstə və təsdiqlə", "Запрос и ответ"), t("One tap to answer", "Bir toxunuşla cavab", "Ответ одним касанием")],
  ];
  return (
    <div className="dy-dial">
      <svg viewBox="0 0 400 400" aria-hidden="true">
        <circle cx="200" cy="200" r="182" className="face" />
        {Array.from({ length: 60 }, (_, i) => <line key={i} x1="200" y1={i % 5 ? 30 : 24} x2="200" y2="38" transform={`rotate(${i * 6} 200 200)`} className={i % 5 ? "tick" : "tick big"} />)}
        <path d={arc(8, 112)} stroke="#2FA86A" className="arc" /><path d={arc(128, 232)} stroke="#333333" className="arc" /><path d={arc(248, 352)} stroke="#F0483E" className="arc" />
        <g className="hand"><line x1="200" y1="200" x2="200" y2="78" /><circle cx="200" cy="200" r="9" /></g>
      </svg>
      <ol>{steps.map(([c, h, s], i) => <li key={h}><b style={{ background: c }}>{i + 1}</b><span><strong>{h}</strong><small>{s}</small></span></li>)}</ol>
    </div>
  );
}

/** Education: today's timetable, with the lesson in progress. Example school. */
function Timetable() {
  const t = useT();
  const rows: [string, string, string][] = [
    ["08:30", t("Maths", "Riyaziyyat", "Математика"), "done"], ["09:25", t("Physics", "Fizika", "Физика"), "done"], ["10:40", t("Literature", "Ədəbiyyat", "Литература"), "now"],
    ["11:35", t("Break", "Fasilə", "Перемена"), "break"], ["11:55", t("History", "Tarix", "История"), "next"], ["12:50", t("English", "İngilis dili", "Английский"), "next"],
  ];
  return (
    <div className="dy-tt" role="img" aria-label={t("Example timetable: phones are locked during lessons and open at the break", "Nümunə cədvəl: telefonlar dərs zamanı kilidlənir, fasilədə açılır", "Пример расписания: телефоны заблокированы на уроках и открыты на перемене")}>
      <div className="mx-wrap dy-tt-row">
        {rows.map(([time, name, st]) => (
          <div key={time} className={"dy-tt-cell " + st}>
            <small>{time}</small><b>{name}</b>
            <span>{st === "break" ? <><Ico n="unlock" s={13} w={2.4} />{t("Apps open", "Tətbiqlər açıq", "Приложения открыты")}</> : <><Ico n="lock" s={13} w={2.4} />{st === "now" ? t("Locked now", "İndi kilidli", "Сейчас закрыто") : t("Locked", "Kilidli", "Закрыто")}</>}</span>
            {st === "now" && <i className="bar" />}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Industrial: a shift board on a 24-hour line. Concept. */
function ShiftBoard() {
  const t = useT();
  const rows: [string, number, number, string, string][] = [
    [t("Early shift", "Səhər növbəsi", "Утренняя смена"), 6, 14, t("Crane zone: phones locked", "Kran zonası: telefonlar kilidli", "Зона крана: телефоны закрыты"), "#B8B0A3"],
    [t("Lunch", "Nahar", "Обед"), 12.5, 13.25, t("Apps open in the cabin", "Kabinədə tətbiqlər açıq", "В кабине приложения открыты"), "#2FA86A"],
    [t("Late shift", "Axşam növbəsi", "Вечерняя смена"), 14, 22, t("Secure floor: phones locked", "Mühafizəli zona: telefonlar kilidli", "Защищённая зона: телефоны закрыты"), "#55504B"],
  ];
  return (
    <div className="dy-shift">
      <div className="dy-shift-axis" aria-hidden="true">{[0, 6, 12, 18, 24].map((h) => <span key={h} style={{ left: `${(h / 24) * 100}%` }}>{String(h).padStart(2, "0")}:00</span>)}</div>
      {rows.map(([n, a, b, s, c]) => (
        <div key={n} className="dy-shift-row">
          <div className="lab"><b>{n}</b><small>{s}</small></div>
          <div className="line"><i style={{ left: `${(a / 24) * 100}%`, width: `${((b - a) / 24) * 100}%`, background: c }} /></div>
        </div>
      ))}
      <p className="dy-shift-note"><Ico n="sparkle" s={14} />{t("Coming soon for workplaces. Calls and SOS stay open on every shift.", "İş yerləri üçün tezliklə. Zənglər və SOS hər növbədə açıqdır.", "Скоро для компаний. Звонки и SOS открыты в любую смену.")}</p>
    </div>
  );
}

function Stars() {
  const stars = useMemo(() => Array.from({ length: 70 }, (_, i) => ({ x: (i * 137.5) % 100, y: ((i * 61.8) % 70) + 2, s: (i % 3) + 1, d: (i % 7) * 0.6 })), []);
  return <div className="dy-stars" aria-hidden="true">{stars.map((s, i) => <i key={i} style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${s.d}s` }} />)}</div>;
}

function QuickTiles() {
  const t = useT();
  const items: [string, string, string, string][] = [
    ["/help", "help", t("Help centre", "Yardım mərkəzi", "Центр помощи"), t("Set-up and fixes", "Quraşdırma və həllər", "Настройка и решения")],
    ["/faq", "chat", t("FAQ", "Suallar", "Вопросы"), t("Short answers", "Qısa cavablar", "Короткие ответы")],
    ["/status", "sparkle", t("Status", "Status", "Статус"), t("What is live", "Nə işləyir", "Что работает")],
    ["/whats-new", "bell", t("What's new", "Yeniliklər", "Что нового"), t("Every update", "Bütün yeniləmələr", "Все обновления")],
    ["/pricing", "check", t("Pricing", "Qiymətlər", "Цены"), t("Free to use today", "Bu gün pulsuzdur", "Сейчас бесплатно")],
    ["/press", "megaphone", t("Press kit", "Mətbuat dəsti", "Пресс-кит"), t("Logo and facts", "Loqo və faktlar", "Логотип и факты")],
  ];
  return <div className="dy-quick">{items.map(([to, i, h, s]) => <Link key={to} to={to}><Ico n={i} s={20} w={2.2} /><b>{h}</b><small>{s}</small></Link>)}</div>;
}

/** TopGuard's steps so far (shown on About and What's new). [iso date, short date, step, longer note]. */
export const milestones = (t: ReturnType<typeof useT>): [string, string, string, string][] => [
  ["2026-11-08", t("8 Nov 2026", "8 noyabr 2026", "8 ноября 2026"), t("Work on TopGuard starts", "TopGuard üzərində iş başlayır", "Начинается работа над TopGuard"),
    t("The first version of the rules engine, the server and the admin panel.", "Qaydalar mühərrikinin, serverin və idarə panelinin ilk versiyası.", "Первая версия движка правил, сервера и панели управления.")],
  ["2026-11-17", t("17 Nov", "17 noyabr", "17 ноября"), t("One product for home, school and work", "Ev, məktəb və iş üçün bir məhsul", "Один продукт для дома, школы и работы"),
    t("A new name for a product that works at home, in school and at work.", "Evdə, məktəbdə və işdə işləyən məhsul üçün yeni ad.", "Новое имя для продукта, который работает дома, в школе и на работе.")],
  ["2026-11-24", t("24 Nov", "24 noyabr", "24 ноября"), t("Work on the Android app starts", "Android tətbiqi üzərində iş başlayır", "Начинается работа над приложением для Android"),
    t("The same family app, built for Android phones.", "Eyni ailə tətbiqi, Android telefonlar üçün.", "То же семейное приложение, для телефонов на Android.")],
  ["2026-12-02", t("2 Dec", "2 dekabr", "2 декабря"), t("Families first; family notifications go live", "Əvvəlcə ailələr; ailə bildirişləri işə düşür", "Сначала семьи; семейные уведомления заработали"),
    t("We focus on families first. Requests, answers and family time now arrive as notifications.", "Əvvəlcə ailələrə fokuslanırıq. Sorğular, cavablar və ailə vaxtı artıq bildiriş kimi gəlir.", "Сначала мы сосредоточились на семьях. Запросы, ответы и семейное время теперь приходят уведомлениями.")],
  ["2026-12-06", t("6 Dec", "6 dekabr", "6 декабря"), t("Join with a QR code", "QR kodla qoşulma", "Подключение по QR-коду"),
    t("A new phone or a second parent joins by scanning a QR code, with a 6-digit code as a fallback.", "Yeni telefon və ya ikinci valideyn QR kodu skan edərək qoşulur; ehtiyat üçün 6 rəqəmli kod da var.", "Новый телефон или второй родитель подключается по QR-коду, а 6-значный код остаётся запасным вариантом.")],
  ["2026-12-08", t("8 Dec", "8 dekabr", "8 декабря"), t("Azerbaijani, Russian and English", "Azərbaycan, rus və ingilis dilləri", "Азербайджанский, русский и английский"),
    t("The app speaks three languages, including the Lock Screen and the Dynamic Island.", "Tətbiq üç dildə danışır, kilid ekranı və Dynamic Island da daxil olmaqla.", "Приложение говорит на трёх языках, включая экран блокировки и Dynamic Island.")],
  ["2026-12-09", t("9 Dec", "9 dekabr", "9 декабря"), t("A new look, and more for schools", "Yeni görünüş və məktəblər üçün daha çox imkan", "Новый облик и больше для школ"),
    t("Our lock mascot, Top, joins the app. Schools get classes, staff and student chats, attendance and early leave.", "Kilid maskotumuz Top tətbiqə qoşulur. Məktəblər siniflər, əməkdaş–şagird çatları, davamiyyət və erkən çıxış alır.", "В приложении появился наш маскот-замок Топ. Школы получили классы, чаты сотрудников с учениками, посещаемость и ранний уход.")],
  ["2026-12-10", t("10 Dec", "10 dekabr", "10 декабря"), t("TopGuard 1.0", "TopGuard 1.0", "TopGuard 1.0"),
    t("Version 1.0 of the app: swipe between tabs, a new PIN pad and a simpler start for parents.", "Tətbiqin 1.0 versiyası: tablar arasında sürüşdürmə, yeni PIN klaviaturası və valideynlər üçün daha sadə başlanğıc.", "Версия 1.0: перелистывание вкладок, новая PIN-клавиатура и более простой старт для родителей.")],
];
/** About shows the big steps only; What's new has every one. */
const SINCE = ["2026-11-08", "2026-11-24", "2026-12-02", "2026-12-06", "2026-12-10"];
function Since() {
  const t = useT();
  return (
    <ol className="dy-since" style={{ ["--n" as string]: SINCE.length + 1 } as CSSProperties}>
      {milestones(t).filter(([iso]) => SINCE.includes(iso)).map(([iso, d, s], i) => <li key={iso} style={{ ["--i" as string]: i } as CSSProperties}><time dateTime={iso}>{d}</time><span>{s}</span></li>)}
      <li className="now"><time>{t("Today", "Bu gün", "Сегодня")}</time><span>{t("Available on iPhone and Android", "iPhone və Android-də mövcuddur", "Доступно на iPhone и Android")}</span></li>
    </ol>
  );
}

function Markets() {
  const t = useT();
  const rows: [string, string, string, number][] = [
    [t("Family", "Ailə", "Семья"), t("Available now", "İndi mövcuddur", "Уже доступно"), "#F0483E", 72],
    [t("Education", "Təhsil", "Образование"), t("Available now", "İndi mövcuddur", "Уже доступно"), "#333333", 55],
    [t("Companies", "Şirkətlər", "Компании"), t("Coming soon", "Tezliklə", "Скоро"), "#B8B0A3", 14],
  ];
  return (
    <div className="dy-markets">
      {rows.map(([n, s, c, w]) => <div key={c} className="row"><div><b>{n}</b><small>{s}</small></div><span className="track"><i style={{ width: `${w}%`, background: c }} /></span></div>)}
      <p>{t("One app and one rules engine for all three. Bars show the order we are building in, not revenue or users.", "Üçü üçün bir tətbiq və bir qaydalar mühərriki. Zolaqlar gəliri və ya istifadəçiləri yox, qurduğumuz ardıcıllığı göstərir.", "Одно приложение и один движок правил для всех трёх. Полосы показывают порядок, в котором мы строим, а не выручку или пользователей.")}</p>
    </div>
  );
}

function LiveClock() {
  const t = useT();
  const now = useNow();
  const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Asia/Baku" }).format(now);
  return (
    <div className="dy-live">
      <small>{t("Baku time", "Bakı vaxtı", "Время в Баку")}</small><b className="mx-num">{time}</b>
      <span><i />{t("App: live · Server: live", "Tətbiq: işləyir · Server: işləyir", "Приложение: работает · Сервер: работает")}</span>
    </div>
  );
}

/* ---------- The parent's side of the ask-and-approve demo ---------- */
type Demo = { state: "locked" | "asked" | "approved" | "declined"; ask: () => void; answer: (ok: boolean) => void; reset: () => void };
export function ParentPanel({ d, className = "" }: { d: Demo; className?: string }) {
  const t = useT();
  return (
    <div className={"lk-parent " + className} role="status" aria-live="polite">
      <small>{t("Nərmin's phone", "Nərminin telefonu", "Телефон Нармин")}</small>
      {d.state === "locked" && <>
        <p>{t("No requests right now.", "Hazırda sorğu yoxdur.", "Запросов пока нет.")}</p>
        <button type="button" className="sr-btn" onClick={d.ask}><Ico n="clock" s={16} w={2.4} />{t("Ask as Aysel: 10 more minutes", "Aysel kimi istə: 10 dəqiqə", "Попросить как Айсель: 10 минут")}</button>
      </>}
      {d.state === "asked" && <>
        <p><b>{t("Aysel asks for 10 minutes", "Aysel 10 dəqiqə istəyir", "Айсель просит 10 минут")}</b><br />{t("“I'm finishing my maths homework.”", "“Riyaziyyat tapşırığımı bitirirəm.”", "«Доделываю математику».")}</p>
        <div className="sr-row">
          <button type="button" className="sr-btn line" onClick={() => d.answer(false)}>{t("Not now", "İndi yox", "Не сейчас")}</button>
          <button type="button" className="sr-btn" onClick={() => d.answer(true)}>{t("Approve", "Təsdiq et", "Разрешить")}</button>
        </div>
      </>}
      {(d.state === "approved" || d.state === "declined") && <>
        <p>{d.state === "approved"
          ? t("Approved. Aysel has 10 minutes, then Dinner continues.", "Təsdiqləndi. Aysel-in 10 dəqiqəsi var, sonra şam yeməyi davam edir.", "Разрешено. У Айсель 10 минут, потом ужин продолжается.")
          : t("Aysel's phone keeps resting until 20:00. She can still call.", "Aysel-in telefonu 20:00-dək dincəlir. Zəng edə bilər.", "Телефон Айсель отдыхает до 20:00. Позвонить она может.")}</p>
        <button type="button" className="sr-link" onClick={d.reset}>{t("Try again", "Yenidən sına", "Ещё раз")}</button>
      </>}
    </div>
  );
}
export function DuskHomework() { return <div className="dk-card"><Fk><RulesCard /></Fk></div>; }

/* ---------- The homepage day ---------- */
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, k: number) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",")})`; };
const mins = (s: string) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
const hhmm = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(Math.floor(m % 60)).padStart(2, "0")}`;

export type Scene = { id: string; sky: Hour; label: string; title: ReactNode; text: ReactNode; extra?: ReactNode; art: ReactNode; h1?: boolean };

/** The homepage day, pinned like a product page: one stage stays on screen while you scroll. The words cross-fade
 *  scene to scene, the phone stays put and its screen changes, the sky blends, the clock ticks minute by minute, the sun
 *  crosses and sets into a moon. Scroll is smoothed (eased toward the target every frame). Phones and reduced motion get
 *  the plain stacked version. */
export function DuskDay({ scenes }: { scenes: Scene[] }) {
  const t = useT();
  const wrap = useRef<HTMLDivElement>(null);
  const [f, setF] = useState(0);
  const [pinned, setPinned] = useState(false);
  const n = scenes.length;

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 861px)");
    const upd = () => setPinned(mq.matches && !prefersStill());
    upd(); mq.addEventListener("change", upd);
    return () => mq.removeEventListener("change", upd);
  }, []);

  useEffect(() => {
    if (!pinned) return;
    let raf = 0; let cur = 0; let alive = true;
    const target = () => {
      const el = wrap.current; if (!el) return 0;
      const r = el.getBoundingClientRect();
      const run = r.height - window.innerHeight;
      const t = Math.min(1, Math.max(0, -r.top / run));
      return t * (n - 1);
    };
    cur = target();
    const tick = () => {
      if (!alive) return;
      const tg = target();
      cur += (tg - cur) * 0.14;
      if (Math.abs(tg - cur) < 0.0005) cur = tg;
      setF((prev) => (Math.abs(prev - cur) > 0.0004 ? cur : prev));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [pinned, n]);

  const i = Math.min(n - 2, Math.floor(f));
  const k = Math.min(1, Math.max(0, f - i));
  const a = SKY[scenes[i].sky], b = SKY[scenes[i + 1].sky];
  // each scene holds for most of its scroll, then hands over quickly: g is the 'held' position used for words, phone and sky
  const ke = k <= 0.32 ? 0 : k >= 0.68 ? 1 : ((x: number) => x * x * (3 - 2 * x))((k - 0.32) / 0.36);
  const g = i + ke;
  const bg = mix(a.bg, b.bg, ke);
  const cur = ke < 0.5 ? a : b;
  const minute = Math.round(mins(a.time) + (mins(b.time) - mins(a.time)) * k);
  const p = f / (n - 1);
  const sunA = Math.PI * (0.06 + 0.88 * Math.min(1, p / 0.8));
  const night = Math.min(1, Math.max(0, (p - 0.6) / 0.35));
  const active = Math.round(f);

  // The header takes the sky's colour only while the stage is under it; past the stage it returns to the page colour.
  const [under, setUnder] = useState(true);
  useEffect(() => {
    if (!pinned) return;
    const on = () => { const el = wrap.current; if (el) setUnder(el.getBoundingClientRect().bottom > 64); };
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [pinned]);
  useEffect(() => {
    const r = document.documentElement.style;
    if (!pinned || !under) { r.removeProperty("--dk-head"); r.removeProperty("--dk-head-fg"); return; }
    r.setProperty("--dk-head", bg); r.setProperty("--dk-head-fg", cur.fg);
    return () => { r.removeProperty("--dk-head"); r.removeProperty("--dk-head-fg"); };
  }, [pinned, under, bg, cur.fg]);

  const go = (j: number) => {
    const el = wrap.current; if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (j / (n - 1)) * (el.offsetHeight - window.innerHeight), behavior: "smooth" });
  };

  if (!pinned) {
    return (
      <div className="dk-day plain">
        {scenes.map((s) => {
          const sk = SKY[s.sky];
          return (
            <section key={s.id} id={s.id} className={"dk-scene" + (sk.dark ? " is-dark" : "")} style={{ background: sk.bg, color: sk.fg, ["--dim" as string]: sk.dim } as CSSProperties}>
              <div className="mx-wrap dk-top-in">
                <div className="dk-copy">
                  <span className="dk-when"><i />{sk.time} · {s.label}</span>
                  {s.h1 ? <h1>{s.title}</h1> : <h2 className="dk-h">{s.title}</h2>}
                  <p className="dk-lead">{s.text}</p>
                  {s.extra}
                </div>
                <div className="dk-art">{s.art}</div>
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={wrap} className={"dk-day pinned" + (cur.dark ? " is-dark" : "")} style={{ height: `${n * 120}vh`, ["--dim" as string]: cur.dim } as CSSProperties}>
      <div className="dk-stage" style={{ background: bg, color: cur.fg }}>
        <div className="dk-sky" aria-hidden="true">
          <div className="dk-stars" style={{ opacity: night }} />
          <div className="dk-sun" style={{ transform: `translate(${(50 - 52 * Math.cos(sunA)).toFixed(2)}vw, ${(34 - 22 * Math.sin(sunA)).toFixed(2)}vh)`, opacity: Math.max(0, 1 - night * 1.6) }} />
          <div className="dk-moon" style={{ opacity: night, transform: `translateY(${((1 - night) * 50).toFixed(1)}px) rotate(${(-20 + night * 20).toFixed(1)}deg)` }} />
          <div className="dk-clock mx-num">{hhmm(minute)}</div>
        </div>

        <div className="mx-wrap dk-stage-in">
          <div className="dk-texts">
            {scenes.map((s, j) => {
              const d = g - j; const o = Math.max(0, Math.min(1, d > 0 ? 1 - d * 2.6 : 1 + d * 2.2));
              const on = Math.abs(d) < 0.5;
              return (
                <div key={s.id} id={s.id} className={"dk-text" + (on ? " on" : "")} aria-hidden={!on}
                  style={{ opacity: o, transform: `translateY(${(-d * 90).toFixed(1)}px)`, filter: o < 0.98 ? `blur(${((1 - o) * 6).toFixed(1)}px)` : undefined, visibility: o < 0.01 ? "hidden" : "visible" }}>
                  <span className="dk-when"><i />{SKY[s.sky].time} · {s.label}</span>
                  {s.h1 ? <h1>{s.title}</h1> : <h2 className="dk-h">{s.title}</h2>}
                  <p className="dk-lead">{s.text}</p>
                  {s.extra}
                </div>
              );
            })}
          </div>
          <div className="dk-arts">
            {scenes.map((s, j) => {
              const d = g - j; const o = Math.max(0, Math.min(1, d > 0 ? 1 - d * 2.2 : 1 + d * 2.2));
              return (
                <div key={s.id} className="dk-artslot" aria-hidden={Math.abs(d) >= 0.5}
                  style={{ opacity: o, transform: `translateY(${(-d * 46).toFixed(1)}px) scale(${(1 - Math.abs(d) * 0.07).toFixed(3)})`, visibility: o < 0.01 ? "hidden" : "visible" }}>
                  {s.art}
                </div>
              );
            })}
          </div>
        </div>

        <nav className="dk-rail" aria-label={t("Times of day", "Günün saatları", "Время дня")}>
          <span className="dk-rail-fill" style={{ transform: `scaleY(${p.toFixed(4)})` }} />
          {scenes.map((s, j) => (
            <button key={s.id} type="button" className={j === active ? "on" : ""} aria-current={j === active ? "step" : undefined} onClick={() => go(j)}>
              <span>{SKY[s.sky].time}</span><em>{s.label}</em>
            </button>
          ))}
        </nav>
        <div className="dk-hint" style={{ opacity: Math.max(0, 1 - f * 3) }} aria-hidden="true"><span />{t("Scroll through the day", "Günü sürüşdürərək izləyin", "Листайте день")}</div>
      </div>
    </div>
  );
}
