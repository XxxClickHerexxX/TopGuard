/* Phone pictures for the website, drawn in HTML/CSS in the AI Studio prototype look (no images, no 3D).
   They show EXAMPLE data (the Məmmədov family), and follow the app's real tabs and wording:
   parent tabs Family · Rules · Map · Chat · Inbox · Settings (FamilyParentViews.swift),
   child tabs Home · Today · Map · Ask · Chat · Me (FamilyMemberViews.swift), Personal tabs Home · Profiles · Settings.
   Colours come from fk-theme.css, so a new theme restyles these too. */
import type { CSSProperties, ReactNode } from "react";
import { lockDate, useCountdown, useScene } from "./live";
import { useT } from "./i18n";

/* ---------- Icons (24px stroke, lucide-style) ---------- */
export const PATHS: Record<string, string> = {
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4",
  map: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14",
  chat: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
  inbox: "M22 12h-6l-2 3h-4l-2-3H2M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.82 1.17V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-2.82-1.17l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 3.25 14H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.17-2.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 2.82 1.17l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 20.91 10H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z",
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  calendar: "M19 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM16 2v4M8 2v4M3 10h18",
  help: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
  lock: "M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 11V7a5 5 0 0 1 10 0v4",
  unlock: "M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 11V7a5 5 0 0 1 9.9-1",
  meals: "M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7",
  moon: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z",
  book: "M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z",
  car: "M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18.4 10.6 16 6.6A2 2 0 0 0 14.3 6H8.6a2 2 0 0 0-1.6.8L4.3 10.3 3.1 11A2 2 0 0 0 2 12.8V16c0 .6.4 1 1 1h2M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9 17h6",
  pin: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2",
  check: "M20 6 9 17l-5-5",
  x: "M18 6 6 18M6 6l12 12",
  bell: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0",
  plus: "M12 5v14M5 12h14",
  nav: "M3 11 22 2l-9 19-2-8z",
  mic: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3",
  send: "M22 2 11 13M22 2l-7 20-4-9-9-4z",
  face: "M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01",
  sos: "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01",
  device: "M17 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zM12 18h.01",
  nfc: "M6 8.3a6 6 0 0 1 0 7.4M10 6a10 10 0 0 1 0 12M14 4a14 14 0 0 1 0 16",
  laptop: "M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9M2 20h20M4 16h16",
  sparkle: "M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z",
  pause: "M10 4H6v16h4zM18 4h-4v16h4z",
  megaphone: "M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1zM16 8a5 5 0 0 1 0 8",
  arrow: "M5 12h14M12 5l7 7-7 7",
  globe: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10 15 15 0 0 1-4-10 15 15 0 0 1 4-10z",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
  menu: "M4 6h16M4 12h16M4 18h16",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3",
};

export function Ico({ n, s = 18, w = 2, style }: { n: string; s?: number; w?: number; style?: CSSProperties }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true" style={style} className="fk-ico-svg">
      <path d={PATHS[n] ?? PATHS.sparkle} />
    </svg>
  );
}

export type Tone = "brand" | "family" | "meals" | "bedtime" | "school" | "places" | "danger";
const tv = (tone: Tone) => ({ "--t": `var(--fk-${tone})`, "--t-edge": `var(--fk-${tone}-edge)`, "--t-text": `var(--fk-${tone}-text)`,
  "--t-soft": `var(--fk-${tone}-soft)`, "--t-line": `var(--fk-${tone}-line)` }) as CSSProperties;

/* ---------- Building blocks ---------- */
export function Phone({ children, className = "", dark = false, label, noIsland = false }: { children: ReactNode; className?: string; dark?: boolean; label?: string; noIsland?: boolean }) {
  return (
    <div className={"m-phone " + className} role="img" aria-label={label}>
      <div className={"m-screen" + (dark ? " dark" : "")}>
        <div className="m-status"><span>9:41</span>{!noIsland && <i className="m-island" />}<span className="m-status-r">
          <svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true"><rect x="0" y="6" width="3" height="4" rx="1" fill="currentColor"/><rect x="4.3" y="4" width="3" height="6" rx="1" fill="currentColor"/><rect x="8.6" y="2" width="3" height="8" rx="1" fill="currentColor"/><rect x="12.9" y="0" width="3" height="10" rx="1" fill="currentColor"/></svg>
          <svg width="22" height="10" viewBox="0 0 22 10" aria-hidden="true"><rect x=".5" y=".5" width="18" height="9" rx="2.5" fill="none" stroke="currentColor" opacity=".5"/><rect x="2" y="2" width="13" height="6" rx="1.4" fill="currentColor"/><rect x="19.8" y="3.3" width="1.6" height="3.4" rx=".8" fill="currentColor" opacity=".5"/></svg>
        </span></div>
        <div className="m-body">{children}</div>
        <i className="m-home" />
      </div>
    </div>
  );
}

function Tabs({ items, active }: { items: [string, string][]; active: number }) {
  return (
    <div className="m-tabs">
      {items.map(([label, icon], i) => (
        <span key={icon + i} className={"m-tab" + (i === active ? " on" : "")}><Ico n={icon} s={15} /><small>{label}</small></span>
      ))}
    </div>
  );
}
/* The app's own tab names in each language (ios/scripts/l10n). */
type T = ReturnType<typeof useT>;
const parentTabs = (t: T): [string, string][] => [[t("Family", "Ailə", "Семья"), "users"], [t("Rules", "Qaydalar", "Правила"), "shield"], [t("Map", "Xəritə", "Карта"), "map"],
  [t("Chat", "Çat", "Чат"), "chat"], [t("Inbox", "Gələnlər", "Входящие"), "inbox"], [t("Settings", "Parametrlər", "Настройки"), "settings"]];
const childTabs = (t: T): [string, string][] => [[t("Home", "Ev", "Дом"), "home"], [t("Today", "Bu gün", "Сегодня"), "calendar"], [t("Map", "Xəritə", "Карта"), "map"],
  [t("Ask", "İstə", "Запрос"), "help"], [t("Chat", "Çat", "Чат"), "chat"], [t("Me", "Mən", "Я"), "user"]];
const appRow = (t: T): [string, string, string][] => [[t("Phone", "Telefon", "Телефон"), "phone", "#34C759"], [t("Messages", "Mesajlar", "Сообщения"), "chat", "#30B0FF"],
  [t("Maps", "Xəritələr", "Карты"), "map", "#5AC8A8"], [t("Calc", "Kalkulyator", "Калькулятор"), "plus", "#8E8E93"]];

export function Avatar({ name, tone = "brand", size = 34, lock = false }: { name: string; tone?: Tone; size?: number; lock?: boolean }) {
  return (
    <span className="m-av" style={{ ...tv(tone), width: size, height: size, fontSize: size * 0.4 }}>
      {name.slice(0, 1)}
      {lock && <b className="m-av-lock"><Ico n="lock" s={8} w={3} /></b>}
    </span>
  );
}

function Segments({ done, total = 10 }: { done: number; total?: number }) {
  return <div className="m-seg">{Array.from({ length: total }, (_, i) => <i key={i} className={i < done ? "on" : ""} />)}</div>;
}

/** The big countdown card (Family time / Dinner / Deep Work): icon, title, sub-line, Nunito clock, segment bar. */
export function TimerCard({ tone, icon, title, sub, time, done, pill, className = "", live = true }: {
  tone: Tone; icon: string; title: string; sub: string; time: string; done: number; pill?: string; className?: string; live?: boolean;
}) {
  const t = useT();
  const shown = useCountdown(time, live);
  return (
    <div className={"m-card m-timer " + className} style={tv(tone)}>
      <div className="m-row">
        <span className="m-tile"><Ico n={icon} s={17} /></span>
        <div className="m-grow"><b>{title}</b><small className="m-tone-text">{sub}</small></div>
        {pill && <span className="m-pill">{pill}</span>}
      </div>
      <div className="m-clock-row"><span className="m-clock">{shown}</span><small>{t("left", "qalıb", "осталось")}</small></div>
      <Segments done={done} />
    </div>
  );
}

function TodayRows({ rows }: { rows: [string, Tone, string, string, boolean][] }) {
  const t = useT();
  return (
    <>{rows.map(([i, tone, a, b, now]) => (
      <div key={a} className="m-feed" style={tv(tone)}><span className="m-tile sm"><Ico n={i} s={14} /></span>
        <div className="m-grow"><b>{a}</b><small>{b}</small></div>{now && <span className="m-pill">{t("Now", "İndi", "Сейчас")}</span>}</div>
    ))}</>
  );
}

/** Example names, in Cyrillic on the Russian site. */
const RU_NAMES: Record<string, string> = { Aysel: "Айсель", Murad: "Мурад", Leyla: "Лейла", Nərmin: "Нармин", Elvin: "Эльвин" };
const who = (t: T, n: string) => t(n, n, RU_NAMES[n] ?? n);
const dinner = (t: T) => t("Dinner", "Şam yeməyi", "Ужин");
const bedtime = (t: T) => t("Bedtime", "Yuxu vaxtı", "Отбой");
const familyName = (t: T) => t("Məmmədov Family", "Məmmədovlar ailəsi", "Семья Мамедовых");

/* ---------- Screens ---------- */

/** Parent: Family tab with a request and Family time running. */
export function ParentHome() {
  const t = useT();
  return (
    <Phone label={t("Example: a parent's Family screen with family time running", "Nümunə: ailə vaxtı gedərkən valideynin Ailə ekranı", "Пример: экран «Семья» у родителя во время семейного времени")}>
      <div className="m-head">
        <Avatar name="Nərmin" tone="family" size={36} />
        <div className="m-grow"><b className="m-h">{familyName(t)}</b><small>{t("Nərmin · parent", "Nərmin · valideyn", "Нармин · родитель")}</small></div>
        <span className="m-bell"><Ico n="bell" s={15} /><i>2</i></span>
      </div>
      <div className="m-card m-ask" style={tv("meals")}>
        <div className="m-grow"><b>{t("Aysel asks for 15 min", "Aysel 15 dəq istəyir", "Айсель просит 15 мин")}</b><small>{t("“For my maths homework”", "«Riyaziyyat tapşırığım üçün»", "«Для домашки по математике»")}</small></div>
        <span className="m-btn sm" style={tv("meals")}>{t("Review", "Bax", "Посмотреть")}</span>
      </div>
      <TimerCard tone="family" icon="users" title={t("Family time", "Ailə vaxtı", "Семейное время")} sub={t("Everyone · until 20:00", "Hamı · 20:00-dək", "Все · до 20:00")} time="48:12" done={6} pill={t("Open", "Açıq", "Открыто")} />
      <div className="m-people">
        {["Aysel", "Murad", "Leyla"].map((n) => (
          <span key={n}><Avatar name={who(t, n)} tone="family" size={30} lock /><small>{who(t, n)}</small></span>
        ))}
        <span><span className="m-av add"><Ico n="plus" s={14} /></span><small>{t("Add", "Əlavə et", "Добавить")}</small></span>
      </div>
      <small className="m-label">{t("Today", "Bu gün", "Сегодня")}</small>
      <TodayRows rows={[["meals", "meals", dinner(t), "19:00–20:00", false], ["moon", "bedtime", bedtime(t), "21:30", false]]} />
      <Tabs items={parentTabs(t)} active={0} />
    </Phone>
  );
}

/** Child: Home tab during the Dinner rule. */
export function ChildLocked() {
  const t = useT();
  return (
    <Phone label={t("Example: a child's Home screen while the Dinner rule is on", "Nümunə: Şam yeməyi qaydası işləyərkən uşağın Ev ekranı", "Пример: экран «Дом» у ребёнка во время правила «Ужин»")}>
      <div className="m-head">
        <Avatar name="Aysel" tone="meals" size={36} />
        <div className="m-grow"><b className="m-h">{t("Hi, Aysel", "Salam, Aysel", "Привет, Айсель")}</b><small>{t("Dinner with the family", "Ailə ilə şam yeməyi", "Ужин с семьёй")}</small></div>
        <span className="m-sos">SOS</span>
      </div>
      <TimerCard tone="meals" icon="meals" title={t("Dinner · Locked", "Şam yeməyi · Kilidli", "Ужин · Заблокировано")} sub={t("Apps open at 20:00", "Tətbiqlər 20:00-da açılır", "Приложения откроются в 20:00")} time="48:12" done={3} />
      <div className="m-card m-apps">
        <small className="m-label">{t("Stay open", "Açıq qalır", "Остаются открытыми")}</small>
        <div className="m-app-row">
          {appRow(t).map(([n, i, c]) => (
            <span key={i}><b style={{ background: c }}><Ico n={i} s={14} w={2.4} /></b><small>{who(t, n)}</small></span>
          ))}
        </div>
      </div>
      <span className="m-btn wide" style={tv("brand")}><Ico n="clock" s={14} w={2.5} /> {t("Ask for 10 more minutes", "Daha 10 dəqiqə istə", "Попросить ещё 10 минут")}</span>
      <TodayRows rows={[["moon", "bedtime", bedtime(t), "21:30", false]]} />
      <Tabs items={childTabs(t)} active={0} />
    </Phone>
  );
}

/** The Family time window (opened from the pill). */
export function FamilyTimeWindow() {
  const t = useT();
  const sc = useScene();
  return (
    <Phone className="m-full" label={t("Example: the Family time window", "Nümunə: Ailə vaxtı pəncərəsi", "Пример: окно «Семейное время»")}>
      <div className="m-ftw" style={tv("family")}>
        <small className="m-caps">{t("TopGuard family", "TopGuard ailə", "TopGuard семья")}</small>
        <span className="m-ftw-icon"><Ico n="users" s={30} /></span>
        <b className="m-ftw-title">{t("Family time has started", "Ailə vaxtı başladı", "Семейное время началось")}</b>
        <small>{t("Everyone's phones · until 20:00", "Hamının telefonu · 20:00-dək", "Телефоны всех · до 20:00")}</small>
        <span className="m-clock xl">{sc.leftText}</span>
        <div className="m-row center"><span className="m-ghost">{t("+ 10 min", "+ 10 dəq", "+ 10 мин")}</span></div>
        <div className="m-resting"><Avatar name="Aysel" tone="family" size={22} lock /><Avatar name="Murad" tone="family" size={22} lock /><Avatar name="Leyla" tone="family" size={22} lock /><small>{t("3 phones resting", "3 telefon dincəlir", "3 телефона отдыхают")}</small></div>
        <div className="m-row center"><span className="m-ghost solid">{t("Shrink to pill", "Kiçik düyməyə çevir", "Свернуть в капсулу")}</span><span className="m-white">{t("End family time", "Ailə vaxtını bitir", "Завершить семейное время")}</span></div>
      </div>
    </Phone>
  );
}

/** Map tab with places and a person card. */
export function MapScreen() {
  const t = useT();
  return (
    <Phone className="m-full" label={t("Example: the family map with a place and family members", "Nümunə: məkan və ailə üzvləri ilə ailə xəritəsi", "Пример: карта семьи с местом и членами семьи")}>
      <div className="m-map">
        <svg className="m-map-roads" viewBox="0 0 300 600" preserveAspectRatio="none" aria-hidden="true">
          <path d="M-10 170 C 80 150, 150 210, 310 180" /><path d="M60 -10 C 80 200, 40 380, 90 610" />
          <path d="M-10 420 C 120 400, 200 460, 310 430" /><path d="M220 -10 C 200 160, 250 330, 230 610" />
          <path className="thin" d="M-10 300 L 310 280" /><path className="thin" d="M150 -10 L 160 610" />
        </svg>
        <div className="m-geo" style={{ left: "52%", top: "40%" }}><small>{t("Home · 120 m", "Ev · 120 m", "Дом · 120 м")}</small></div>
        <div className="m-geo school" style={{ left: "26%", top: "60%" }}><small>{t("School", "Məktəb", "Школа")}</small></div>
        <span className="m-map-pin" style={{ left: "47%", top: "37%" }}><Avatar name="Aysel" tone="meals" size={30} lock /></span>
        <span className="m-map-pin" style={{ left: "60%", top: "44%" }}><Avatar name="Murad" tone="school" size={30} lock /></span>
        <span className="m-map-pin" style={{ left: "75%", top: "66%" }}><Avatar name="Nərmin" tone="family" size={30} /></span>
        <div className="m-map-top"><b>{t("Map", "Xəritə", "Карта")}</b><span className="m-chip">{t("Places", "Məkanlar", "Места")}</span></div>
        <div className="m-sheet">
          <div className="m-row"><Avatar name="Aysel" tone="meals" size={36} /><div className="m-grow"><b>{who(t, "Aysel")}</b><small>{t("At Home · iPhone 13 · iOS 18", "Evdə · iPhone 13 · iOS 18", "Дома · iPhone 13 · iOS 18")}</small></div><span className="m-pill" style={tv("meals")}>{t("Locked", "Kilidli", "Заблокировано")}</span></div>
          <div className="m-actions">
            {([["unlock", t("Unlock", "Kilidi aç", "Разблокировать")], ["plus", t("+10 min", "+10 dəq", "+10 мин")], ["chat", t("Message", "Mesaj", "Сообщение")], ["nav", t("Directions", "Marşrut", "Маршрут")]] as [string, string][]).map(([i, l]) => (
              <span key={i}><b><Ico n={i} s={15} /></b><small>{l}</small></span>
            ))}
          </div>
        </div>
        <Tabs items={parentTabs(t)} active={2} />
      </div>
    </Phone>
  );
}

/** Family group chat. */
export function ChatScreen() {
  const t = useT();
  return (
    <Phone label={t("Example: the family group chat", "Nümunə: ailə qrup çatı", "Пример: семейный групповой чат")}>
      <div className="m-chat-head"><span className="m-av grp"><Ico n="users" s={16} /></span><div className="m-grow"><b>{familyName(t)}</b><small>{t("Murad is typing…", "Murad yazır…", "Мурад печатает…")}</small></div></div>
      <div className="m-chat">
        <small className="m-day">{t("Today", "Bu gün", "Сегодня")}</small>
        <div className="m-msg them"><Avatar name="Nərmin" tone="family" size={22} /><p>{t("Dinner at 19:00, everyone home please 🍲", "Şam yeməyi 19:00-da, hamı evdə olsun 🍲", "Ужин в 19:00, все домой, пожалуйста 🍲")}</p></div>
        <div className="m-msg them"><Avatar name="Murad" tone="school" size={22} /><p>{t("Can we have plov?", "Plov bişirək?", "Можно плов?")}<span className="m-react">❤️ 2</span></p></div>
        <div className="m-poll"><b>{t("Saturday trip?", "Şənbə gəzintisi?", "Поездка в субботу?")}</b>
          <div className="m-poll-row"><span style={{ width: "66%" }} /><small>{t("Park", "Park", "Парк")}</small><small>2</small></div>
          <div className="m-poll-row"><span style={{ width: "33%" }} /><small>{t("Cinema", "Kino", "Кино")}</small><small>1</small></div>
        </div>
        <div className="m-msg me"><p>{t("On my way 🚗", "Yoldayam 🚗", "Уже еду 🚗")}<small className="m-ticks">{t("Seen by 3", "Gördü: 3", "Просмотрели: 3")}</small></p></div>
        <div className="m-voice"><Ico n="mic" s={13} /><i /><small>0:14</small></div>
        <div className="m-msg them"><Avatar name="Aysel" tone="meals" size={22} /><span className="m-photo" aria-hidden="true"><small>{t("Our plov 😋", "Bizim plov 😋", "Наш плов 😋")}</small></span></div>
      </div>
      <div className="m-compose"><span>{t("Message", "Mesaj", "Сообщение")}</span><b><Ico n="send" s={14} /></b></div>
    </Phone>
  );
}

/** Inbox: one feed, requests waiting on top. */
export function InboxScreen() {
  const t = useT();
  const feed: [string, Tone, string, string][] = [
    ["megaphone", "danger", t("Urgent · Pick up at 16:30", "Təcili · 16:30-da götürün", "Срочно · Забрать в 16:30"), t("From Nərmin to everyone", "Nərmindən hamıya", "От Нармин всем")],
    ["lock", "meals", t("Dinner started", "Şam yeməyi başladı", "Ужин начался"), t("3 phones resting · 19:00", "3 telefon dincəlir · 19:00", "3 телефона отдыхают · 19:00")],
    ["device", "brand", t("Murad’s phone is back", "Muradın telefonu qayıtdı", "Телефон Мурада снова на связи"), t("Checked in again · 18:40", "Yenidən qoşuldu · 18:40", "Снова на связи · 18:40")],
    ["unlock", "brand", t("Homework is over", "Ev tapşırığı bitdi", "Домашка закончилась"), t("Apps open for Aysel · 18:00", "Aysel üçün tətbiqlər açıqdır · 18:00", "Приложения Айсель открыты · 18:00")]];
  return (
    <Phone label={t("Example: the parent's Inbox with a request and notices", "Nümunə: sorğu və bildirişlərlə valideynin Gələnlər bölməsi", "Пример: «Входящие» у родителя с запросом и уведомлениями")}>
      <div className="m-head"><div className="m-grow"><b className="m-h">{t("Inbox", "Gələnlər", "Входящие")}</b><small>{t("Everything in one place", "Hər şey bir yerdə", "Всё в одном месте")}</small></div></div>
      <small className="m-label">{t("Waiting for you", "Sizi gözləyir", "Ждёт вас")}</small>
      <div className="m-card m-req" style={tv("meals")}>
        <div className="m-row"><Avatar name="Aysel" tone="meals" size={30} /><div className="m-grow"><b>{t("+15 min for Aysel", "Aysel üçün +15 dəq", "+15 мин для Айсель")}</b><small>{t("“For my maths homework”", "«Riyaziyyat tapşırığım üçün»", "«Для домашки по математике»")}</small></div></div>
        <div className="m-row two"><span className="m-btn sm soft">{t("Decline", "Rədd et", "Отклонить")}</span><span className="m-btn sm" style={tv("brand")}>{t("Approve", "Təsdiqlə", "Одобрить")}</span></div>
      </div>
      <small className="m-label">{t("Today", "Bu gün", "Сегодня")}</small>
      {feed.map(([i, tone, a, b]) => (
        <div key={i} className="m-feed" style={tv(tone)}><span className="m-tile sm"><Ico n={i} s={14} /></span><div className="m-grow"><b>{a}</b><small>{b}</small></div></div>
      ))}
      <Tabs items={parentTabs(t)} active={4} />
    </Phone>
  );
}

/** Lock Screen with the Live Activity, Dynamic Island on top. */
export function LockScreenPhone({ time }: { time?: string }) {
  const t = useT();
  const sc = useScene();
  const left = time ?? sc.leftText, p = `${Math.round(sc.remaining * 100)}%`;
  return (
    <Phone className="m-full m-lockphone" noIsland label={t("Example: the Lock Screen with TopGuard's Live Activity", "Nümunə: TopGuard-ın canlı fəaliyyəti ilə kilid ekranı", "Пример: экран блокировки с Live Activity TopGuard")}>
      <div className="m-lock">
        <div className="m-isl-x" style={tv("family")}>
          <span className="m-ring" style={{ "--p": p } as CSSProperties}><Ico n="users" s={11} /></span>
          <div className="m-grow"><b>{t("Family time", "Ailə vaxtı", "Семейное время")}</b><small>{t("Apps paused", "Tətbiqlər dayandırılıb", "Приложения на паузе")}</small></div>
          <span className="m-isl-time">{left}</span>
        </div>
        <small className="m-date">{lockDate(t("en-US", "az-Latn-AZ", "ru-RU"))}</small>
        <span className="m-lock-time">{sc.clock}</span>
        <div className="m-la" style={tv("family")}>
          <div className="m-row">
            <span className="m-ring lg" style={{ "--p": p } as CSSProperties}><Ico n="users" s={14} /></span>
            <div className="m-grow"><small className="m-caps dim">{t("TopGuard family", "TopGuard ailə", "TopGuard семья")}</small><b>{t("Family time", "Ailə vaxtı", "Семейное время")}</b></div>
            <span className="m-pill">{t("Apps paused", "Tətbiqlər dayandırılıb", "Приложения на паузе")}</span>
          </div>
          <div className="m-row end">
            <div className="m-grow"><span className="m-clock lg">{left}</span><small>{t("left · ends 20:00", "qalıb · 20:00-da bitir", "осталось · до 20:00")}</small></div>
            <span className="m-btn sm" style={tv("family")}>{t("Ask for time", "Vaxt istə", "Попросить время")}</span>
          </div>
          <div className="m-bar"><span style={{ width: p, transition: "width 1s linear" }} /></div>
          <div className="m-row between"><small>{t("3 of 3 phones resting", "3 telefondan 3-ü dincəlir", "Отдыхают 3 из 3 телефонов")}</small><small>{t("Calls work", "Zənglər işləyir", "Звонки работают")}</small></div>
        </div>
      </div>
    </Phone>
  );
}

/** My focus (was "Just me"): a focus profile running. */
export function PersonalScreen() {
  const t = useT();
  const profiles: [string, Tone, string, string][] = [
    ["book", "bedtime", t("Reading", "Oxumaq", "Чтение"), t("Timer · 30 min", "Taymer · 30 dəq", "Таймер · 30 мин")],
    ["nfc", "brand", t("Gym", "İdman zalı", "Спортзал"), t("Start and stop with an NFC tag", "NFC etiketi ilə başlat və bitir", "Старт и стоп по NFC-метке")],
    ["moon", "bedtime", t("Wind down", "Sakitləşmə", "Перед сном"), t("Every night 22:30", "Hər gecə 22:30", "Каждый вечер в 22:30")]];
  return (
    <Phone label={t("Example: My focus with a focus profile running", "Nümunə: fokus profili işləyən «Mənim fokusum»", "Пример: «Мой фокус» с активным профилем")}>
      <div className="m-head"><Avatar name="Elvin" tone="places" size={36} /><div className="m-grow"><b className="m-h">{t("My focus", "Mənim fokusum", "Мой фокус")}</b><small>{t("Focus on your own terms", "Öz qaydalarınızla fokuslanın", "Фокус на ваших условиях")}</small></div></div>
      <TimerCard tone="places" icon="laptop" title={t("Deep Work", "Dərin iş", "Глубокая работа")} sub={t("13 apps paused · ends 20:00", "13 tətbiq dayandırılıb · 20:00-da bitir", "13 приложений на паузе · до 20:00")} time="12:04" done={7} pill={t("Break", "Fasilə", "Перерыв")} />
      <small className="m-label">{t("Profiles", "Profillər", "Профили")}</small>
      {profiles.map(([i, tone, a, b]) => (
        <div key={i} className="m-feed" style={tv(tone)}><span className="m-tile sm"><Ico n={i} s={14} /></span><div className="m-grow"><b>{a}</b><small>{b}</small></div></div>
      ))}
      <Tabs items={[[t("Home", "Ev", "Дом"), "home"], [t("Profiles", "Profillər", "Профили"), "shield"], [t("Settings", "Parametrlər", "Настройки"), "settings"]]} active={0} />
    </Phone>
  );
}

/* ---------- Flat cards (not phones) ---------- */

/** Rules list: schedules + places + Holiday mode. */
export function RulesCard() {
  const t = useT();
  const rules: [string, Tone, string, string, string, boolean][] = [
    ["meals", "meals", dinner(t), t("19:00–20:00 · Every day", "19:00–20:00 · Hər gün", "19:00–20:00 · Каждый день"), t("Everyone", "Hamı", "Все"), true],
    ["moon", "bedtime", bedtime(t), t("21:30–07:00 · Sun–Thu", "21:30–07:00 · B.–C.a.", "21:30–07:00 · Вс–Чт"), "Aysel, Murad", true],
    ["book", "school", t("Homework", "Ev tapşırığı", "Домашка"), t("16:30–18:00 · Mon–Fri", "16:30–18:00 · B.e.–C.", "16:30–18:00 · Пн–Пт"), "Aysel", false],
  ];
  return (
    <div className="m-stack" aria-label={t("Example rules", "Nümunə qaydalar", "Примеры правил")}>
      {rules.map(([i, tone, a, b, who, on]) => (
        <div key={i} className="m-card m-rule" style={tv(tone)}>
          <span className="m-tile"><Ico n={i} s={17} /></span>
          <div className="m-grow"><b>{a}</b><small>{b}</small><small className="m-tone-text">{who}</small></div>
          <span className={"m-switch" + (on ? " on" : "")} />
        </div>
      ))}
      <div className="m-card m-rule" style={tv("places")}>
        <span className="m-tile"><Ico n="pin" s={17} /></span>
        <div className="m-grow"><b>{t("Home · 120 m", "Ev · 120 m", "Дом · 120 м")}</b><small>{t("Lock everyone here", "Burada hamını kilidlə", "Блокировать всех здесь")}</small></div>
        <span className="m-pill">{t("Active", "Aktiv", "Активно")}</span>
      </div>
    </div>
  );
}

/** Car trip with a chosen group. */
export function CarTripCard() {
  const t = useT();
  return (
    <div className="m-card m-car" style={tv("family")} aria-label={t("Example car trip", "Nümunə avtomobil səfəri", "Пример поездки на машине")}>
      <div className="m-row"><span className="m-tile"><Ico n="car" s={18} /></span><div className="m-grow"><b>{t("Car trip", "Avtomobil səfəri", "Поездка на машине")}</b><small className="m-tone-text">{t("Locked until you end it", "Siz bitirənə qədər kilidli", "Заблокировано, пока вы не завершите")}</small></div><span className="m-pill">{t("On", "Aktiv", "Включено")}</span></div>
      <small className="m-label">{t("Who's in the car", "Maşında kim var", "Кто в машине")}</small>
      <div className="m-people left">
        {([["Aysel", true], ["Murad", true], ["Leyla", false]] as [string, boolean][]).map(([n, on]) => (
          <span key={n} className={on ? "" : "off"}><Avatar name={who(t, n)} tone="family" size={30} lock={on} /><small>{who(t, n)}</small></span>
        ))}
      </div>
      <span className="m-btn wide" style={tv("family")}>{t("End car trip", "Səfəri bitir", "Завершить поездку")}</span>
    </div>
  );
}

/** Join check: the parent confirms the exact phone. */
export function JoinCheckCard() {
  const t = useT();
  return (
    <div className="m-card m-join" style={tv("brand")} aria-label={t("Example: confirming a new phone", "Nümunə: yeni telefonu təsdiqləmək", "Пример: подтверждение нового телефона")}>
      <b className="m-h sm">{t("Add iPhone 15 Pro?", "iPhone 15 Pro əlavə edilsin?", "Добавить iPhone 15 Pro?")}</b>
      <div className="m-sub m-row"><span className="m-tile sm"><Ico n="device" s={14} /></span><div className="m-grow"><b>{t("Murad's phone", "Muradın telefonu", "Телефон Мурада")}</b><small>iPhone 15 Pro · iOS 18.2</small></div></div>
      <small className="m-muted">{t("Not the phone you expect? Don't add it.", "Gözlədiyiniz telefon deyil? Əlavə etməyin.", "Не тот телефон, который вы ждёте? Не добавляйте его.")}</small>
      <div className="m-row two"><span className="m-btn sm soft">{t("Not now", "İndi yox", "Не сейчас")}</span><span className="m-btn sm" style={tv("brand")}>{t("Add Murad", "Muradı əlavə et", "Добавить Мурада")}</span></div>
    </div>
  );
}

/** Dynamic Island pill (compact). */
export function IslandPill({ className = "" }: { className?: string }) {
  const t = useT();
  const sc = useScene();
  return (
    <div className={"m-isl " + className} style={tv("family")} aria-label={t("Example: Dynamic Island showing family time", "Nümunə: ailə vaxtını göstərən Dynamic Island", "Пример: Dynamic Island с семейным временем")}>
      <span className="m-ring" style={{ "--p": `${Math.round(sc.remaining * 100)}%` } as CSSProperties}><Ico n="users" s={10} /></span>
      <span className="m-isl-time">{sc.leftText}</span>
    </div>
  );
}

/* ---------- Live demo pair (home page band): the parent starts family time, the child's phone pauses ---------- */

/** Parent's Family tab, before and during family time. */
export function ParentDemo({ running }: { running: boolean }) {
  const t = useT();
  return (
    <Phone label={running ? t("Example: a parent's phone with family time running", "Nümunə: ailə vaxtı gedərkən valideynin telefonu", "Пример: телефон родителя во время семейного времени")
      : t("Example: a parent's phone, ready to start family time", "Nümunə: ailə vaxtını başlatmağa hazır valideyn telefonu", "Пример: телефон родителя, готовый начать семейное время")}>
      <div className="m-head">
        <Avatar name="Nərmin" tone="family" size={36} />
        <div className="m-grow"><b className="m-h">{familyName(t)}</b><small>{t("Nərmin · parent", "Nərmin · valideyn", "Нармин · родитель")}</small></div>
        <span className="m-bell"><Ico n="bell" s={15} /></span>
      </div>
      <div key={running ? "on" : "off"} className="m-swap">
        {running
          ? <TimerCard tone="family" icon="users" title={t("Family time", "Ailə vaxtı", "Семейное время")} sub={t("Phones near you · until 20:00", "Yaxınlıqdakı telefonlar · 20:00-dək", "Телефоны рядом · до 20:00")} time="60:00" done={10} pill={t("On", "Aktiv", "Включено")} />
          : (
            <div className="m-card m-start" style={tv("family")}>
              <div className="m-row"><span className="m-tile"><Ico n="users" s={17} /></span>
                <div className="m-grow"><b>{t("Family time", "Ailə vaxtı", "Семейное время")}</b><small>{t("Pause apps on phones near you", "Yaxınlıqdakı telefonlarda tətbiqləri dayandırın", "Пауза для приложений на телефонах рядом")}</small></div></div>
              <span className="m-btn wide" style={tv("family")}>{t("Start family time", "Ailə vaxtını başlat", "Начать семейное время")}</span>
            </div>
          )}
      </div>
      <div className="m-people">
        {["Aysel", "Murad", "Leyla"].map((n) => (
          <span key={n}><Avatar name={who(t, n)} tone="family" size={30} lock={running} /><small>{who(t, n)}</small></span>
        ))}
        <span><span className="m-av add"><Ico n="plus" s={14} /></span><small>{t("Add", "Əlavə et", "Добавить")}</small></span>
      </div>
      <small className="m-label">{t("Today", "Bu gün", "Сегодня")}</small>
      <TodayRows rows={[["meals", "meals", dinner(t), "19:00–20:00", false], ["moon", "bedtime", bedtime(t), "21:30", false]]} />
      <Tabs items={parentTabs(t)} active={0} />
    </Phone>
  );
}

/** Child's Home tab, apps open or paused by family time. */
export function ChildDemo({ locked }: { locked: boolean }) {
  const t = useT();
  return (
    <Phone label={locked ? t("Example: a child's phone paused by family time", "Nümunə: ailə vaxtı ilə dayandırılmış uşaq telefonu", "Пример: телефон ребёнка на паузе из-за семейного времени")
      : t("Example: a child's phone with apps open", "Nümunə: tətbiqləri açıq uşaq telefonu", "Пример: телефон ребёнка с открытыми приложениями")}>
      <div className="m-head">
        <Avatar name="Aysel" tone="family" size={36} />
        <div className="m-grow"><b className="m-h">{t("Hi, Aysel", "Salam, Aysel", "Привет, Айсель")}</b><small>{locked ? t("Family time", "Ailə vaxtı", "Семейное время") : t("Apps are open", "Tətbiqlər açıqdır", "Приложения открыты")}</small></div>
        <span className="m-sos">SOS</span>
      </div>
      <div key={locked ? "on" : "off"} className="m-swap">
        {locked
          ? <TimerCard tone="family" icon="users" title={t("Family time · Locked", "Ailə vaxtı · Kilidli", "Семейное время · Заблокировано")} sub={t("Apps open at 20:00", "Tətbiqlər 20:00-da açılır", "Приложения откроются в 20:00")} time="60:00" done={10} />
          : (
            <div className="m-card m-open" style={tv("places")}>
              <div className="m-row"><span className="m-tile"><Ico n="unlock" s={17} /></span>
                <div className="m-grow"><b>{t("Apps are open", "Tətbiqlər açıqdır", "Приложения открыты")}</b><small className="m-tone-text">{t("Next: Dinner at 19:00", "Növbəti: Şam yeməyi 19:00-da", "Дальше: Ужин в 19:00")}</small></div></div>
            </div>
          )}
      </div>
      <div className="m-card m-apps">
        <small className="m-label">{locked ? t("Stay open", "Açıq qalır", "Остаются открытыми") : t("Your apps", "Tətbiqləriniz", "Ваши приложения")}</small>
        <div className="m-app-row">
          {appRow(t).map(([n, i, c]) => (
            <span key={i}><b style={{ background: c }}><Ico n={i} s={14} w={2.4} /></b><small>{who(t, n)}</small></span>
          ))}
        </div>
      </div>
      {locked
        ? <span className="m-btn wide" style={tv("brand")}><Ico n="clock" s={14} w={2.5} /> {t("Ask for 10 more minutes", "Daha 10 dəqiqə istə", "Попросить ещё 10 минут")}</span>
        : <TodayRows rows={[["meals", "meals", dinner(t), "19:00–20:00", false]]} />}
      <TodayRows rows={[["moon", "bedtime", bedtime(t), "21:30", false]]} />
      <Tabs items={childTabs(t)} active={0} />
    </Phone>
  );
}
