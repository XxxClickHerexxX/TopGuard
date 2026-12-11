/* "Studio Night" website (chosen 2026-12-05 on the Impeccable decision page, with Apple HIG review).
   One warm lamp in a dark room and one iPhone. The signature moment: as the rule starts, distracting apps dim one by one
   until only Phone, Messages and Emergency SOS stay lit. Example family and data. AZ / RU / EN. */
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Ico, IslandPill, LockScreenPhone } from "../site/mocks";
import { useT } from "../site/i18n";
import { fmtLeft, nowElapsed, useElapsed, useScene } from "../site/live";
import { prefersStill } from "./day";
import { Fk, InviteForm } from "./Layout";
import { Phone3D } from "./Phone3D";

const LightRays = lazy(() => import("./rb/LightRays"));
const Particles = lazy(() => import("./rb/Particles"));

type App = { n: string; label: string; tone: string; keep?: "call" | "msg" | "sos" | "fk" };
type Ask = { app: App; stage: "shield" | "asked" | "yes"; bg?: boolean } | null;
const GRANT = 600; // 10 minutes

/** What opens when you tap an app that stays allowed (or one Mum unlocked). The home bar takes you back. */
function AppView({ app, left, grantLeft }: { app: App; left: string; grantLeft: string | null }) {
  const t = useT();
  const head = <header><span className="nh-av-ico" style={{ ["--tone" as string]: app.tone }}><Ico n={app.n} s={18} w={2} /></span><b>{app.label}</b></header>;
  let body: ReactNode;
  if (app.keep === "call") body = <>
    <h4>{t("Recents", "Son zənglər", "Недавние")}</h4>
    <ul>{[[t("Mum", "Ana", "Мама"), "19:02"], [t("Dad", "Ata", "Папа"), "18:40"], [t("Grandma", "Nənə", "Бабушка"), t("Yesterday", "Dünən", "Вчера")]].map(([n, w]) =>
      <li key={n}><span className="nh-av-face">{n.slice(0, 1)}</span><b>{n}</b><small>{w}</small><span className="nh-av-call"><Ico n="phone" s={14} w={2.2} /></span></li>)}</ul>
    <p>{t("Calls always ring, even during Dinner.", "Zənglər həmişə gəlir, şam yeməyində də.", "Звонки проходят всегда, даже за ужином.")}</p></>;
  else if (app.keep === "msg") body = <>
    <h4>{t("Family", "Ailə", "Семья")}</h4>
    <div className="nh-av-chat">
      <span className="in">{t("Dinner's ready, come down", "Şam yeməyi hazırdır, aşağı düş", "Ужин готов, спускайся")}</span>
      <span className="out">{t("Coming!", "Gəlirəm!", "Иду!")}</span>
      <span className="in">{t("Phones on the shelf, please", "Telefonları rəfə qoyun, zəhmət olmasa", "Телефоны на полку, пожалуйста")}</span>
    </div>
    <p>{t("Messages stay open for family.", "Mesajlar ailə üçün açıq qalır.", "Сообщения остаются открытыми для семьи.")}</p></>;
  else if (app.keep === "sos") body = <>
    <span className="nh-av-sos">SOS</span>
    <p>{t("Emergency SOS always works. This is an example: nothing is called.", "Təcili SOS həmişə işləyir. Bu nümunədir: heç kimə zəng edilmir.", "Экстренный SOS работает всегда. Это пример: никто не вызывается.")}</p></>;
  else if (app.keep === "fk") body = <>
    <h4>{t("Dinner", "Şam yeməyi", "Ужин")}</h4>
    <span className="nh-av-big mx-num">{left}</span>
    <p>{t("Everyone's phones rest until 20:00. Calls, Messages and SOS stay open.", "Hamının telefonu 20:00-a qədər dincəlir. Zəng, Mesajlar və SOS açıqdır.", "Телефоны отдыхают до 20:00. Звонки, Сообщения и SOS открыты.")}</p></>;
  else body = <>
    <span className="nh-av-big mx-num">{grantLeft}</span>
    <p>{t(`Mum gave ${app.label} 10 more minutes. Then it pauses again until 20:00.`, `Anam ${app.label} üçün 10 dəqiqə verdi. Sonra 20:00-a qədər yenə dayanır.`, `Мама дала ${app.label} ещё 10 минут. Потом пауза до 20:00.`)}</p></>;
  return <div className={"nh-appview k-" + (app.keep ?? "open")} role="dialog" aria-modal="false" aria-label={app.label}>{head}{body}</div>;
}

/** A home screen whose distracting apps dim as the rule starts. Tap an app to try it:
    a paused app shows the shield and lets you ask for 10 more minutes; Phone, Messages and SOS always open. */
function RestingPhone({ rest }: { rest: boolean }) {
  const t = useT();
  const sc = useScene();
  const e = useElapsed();
  const [ask, setAsk] = useState<Ask>(null);
  const [granted, setGranted] = useState<{ label: string; at: number } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [shake, setShake] = useState<string | null>(null);
  const [openApp, setOpenApp] = useState<App | null>(null);
  /** Back to the Home Screen: closes an open app or the paused-app screen (a request to Mum keeps going). */
  const goHome = () => { setOpenApp(null); setAsk((x) => (x && x.stage === "shield" ? null : x && { ...x, bg: true })); };
  const timers = useRef<number[]>([]);
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)); };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => { if (!rest) { setAsk(null); setGranted(null); setToast(null); setOpenApp(null); } }, [rest]);
  const grantLeft = granted ? GRANT - (e - granted.at) : 0;
  useEffect(() => { if (granted && grantLeft <= 0) setGranted(null); }, [granted, grantLeft]);

  const apps: App[] = [
    { n: "sparkle", label: t("Games", "Oyunlar", "Игры"), tone: "#7B67C7" },
    { n: "pause", label: t("Videos", "Videolar", "Видео"), tone: "#E5484D" },
    { n: "users", label: t("Social", "Sosial", "Соцсети"), tone: "#3C8BEB" },
    { n: "globe", label: "Safari", tone: "#2D9CDB" },
    { n: "sun", label: t("Photos", "Şəkillər", "Фото"), tone: "#F2A33A" },
    { n: "mic", label: t("Music", "Musiqi", "Музыка"), tone: "#EC4C6B" },
    { n: "megaphone", label: t("News", "Xəbərlər", "Новости"), tone: "#E05D3A" },
    { n: "inbox", label: t("Shop", "Mağaza", "Магазин"), tone: "#2FA37A" },
    { n: "calendar", label: t("Calendar", "Təqvim", "Календарь"), tone: "#8A8F98" },
    { n: "book", label: t("Books", "Kitablar", "Книги"), tone: "#E58A2E" },
    { n: "map", label: t("Maps", "Xəritə", "Карты"), tone: "#44B57A" },
    { n: "device", label: t("Camera", "Kamera", "Камера"), tone: "#5E636B" },
  ];
  const dock: App[] = [
    { n: "phone", label: t("Phone", "Telefon", "Телефон"), tone: "#34C759", keep: "call" },
    { n: "chat", label: t("Messages", "Mesajlar", "Сообщения"), tone: "#30B0F0", keep: "msg" },
    { n: "lock", label: "TopGuard", tone: "#1F4F3C", keep: "fk" },
    { n: "sos", label: "SOS", tone: "#E5484D", keep: "sos" },
  ];
  const keepNote: Record<string, string> = {
    call: t("Calls always ring, even during Dinner.", "Zənglər həmişə gəlir, şam yeməyində də.", "Звонки проходят всегда, даже за ужином."),
    msg: t("Messages stay open for family.", "Mesajlar ailə üçün açıq qalır.", "Сообщения остаются открытыми для семьи."),
    sos: t("Emergency SOS always works.", "Təcili SOS həmişə işləyir.", "Экстренный SOS работает всегда."),
    fk: t("Dinner · apps open at 20:00", "Şam yeməyi · tətbiqlər 20:00-da açılır", "Ужин · приложения откроются в 20:00"),
  };
  const say = (m: string) => { setToast(m); later(() => setToast((x) => (x === m ? null : x)), 2200); };
  const tap = (a: App) => {
    if (!rest) return;
    if (a.keep || granted?.label === a.label) { setOpenApp(a); return; }
    setShake(a.label); later(() => setShake(null), 450);
    setAsk({ app: a, stage: "shield" });
  };
  const askMore = () => {
    if (!ask) return;
    const app = ask.app;
    setAsk({ app, stage: "asked" });
    later(() => setAsk((x) => (x && x.app.label === app.label ? { app, stage: "yes" } : x)), 1800);
    later(() => {
      setAsk((x) => { if (x?.bg) say(t(`Mum said yes: ${app.label} is open for 10 minutes`, `Anam razılaşdı: ${app.label} 10 dəqiqə açıqdır`, `Мама разрешила: ${app.label} открыто 10 минут`)); return x && x.app.label === app.label ? null : x; });
      setGranted({ label: app.label, at: nowElapsed() });
    }, 3300);
  };

  const icon = (a: App, i: number) => {
    const open = granted?.label === a.label;
    return (
      <button key={a.label} type="button" onClick={() => tap(a)}
        className={"nh-app" + (a.keep && a.keep !== "fk" ? " keep" : "") + (a.keep === "fk" ? " own" : "") + (open ? " open" : "") + (shake === a.label ? " shake" : "")}
        style={{ ["--i" as string]: i, ["--tone" as string]: a.tone }}
        aria-label={a.label + (rest && !a.keep && !open ? t(", paused", ", dayandırılıb", ", приостановлено") : "")}>
        <i><Ico n={a.n} s={24} w={2} />{open && <em className="nh-grant">{fmtLeft(grantLeft)}</em>}</i><small>{a.label}</small>
      </button>
    );
  };

  return (
    <div className={"nh-phone" + (rest ? " rest" : "")} role="group" onKeyDown={(ev) => { if (ev.key === "Escape") goHome(); }}
      aria-label={t("Try it: an iPhone during Dinner. Distracting apps are paused; Phone, Messages and Emergency SOS stay lit.",
        "Sınayın: şam yeməyi zamanı iPhone. Diqqəti yayındıran tətbiqlər dayandırılıb; Telefon, Mesajlar və təcili SOS yanılı qalır.",
        "Попробуйте: iPhone во время ужина. Отвлекающие приложения приостановлены; Телефон, Сообщения и экстренный SOS горят.")}>
      <div className="nh-screen">
        <div className="nh-status" aria-hidden="true"><b>{sc.clock}</b><span><i /><i /><i /></span></div>
        <div className="nh-island" aria-hidden="true" />
        <div className="nh-apps">{apps.map(icon)}</div>
        <div className="nh-rest" aria-live="off">
          <span className="nh-rest-dot" style={{ ["--p" as string]: `${Math.round(sc.remaining * 100)}%` }} />
          <b>{t("Dinner", "Şam yeməyi", "Ужин")}</b>
          <em className="mx-num">{sc.leftText}</em>
        </div>
        <div className="nh-dock">{dock.map((a, i) => icon(a, 12 + i))}</div>
        <div className={"nh-toast" + (toast ? " on" : "")} role="status">{toast}</div>
        {openApp && <AppView app={openApp} left={sc.leftText} grantLeft={granted?.label === openApp.label ? fmtLeft(grantLeft) : null} />}
        {ask && !ask.bg && (
          <div className="nh-shield" role="dialog" aria-modal="false" aria-label={t(`${ask.app.label} is paused`, `${ask.app.label} dayandırılıb`, `${ask.app.label} приостановлено`)}>
            <span className="nh-shield-ico" style={{ ["--tone" as string]: ask.app.tone }}><Ico n={ask.app.n} s={30} w={2} /></span>
            <b>{t(`${ask.app.label} is paused`, `${ask.app.label} dayandırılıb`, `${ask.app.label} приостановлено`)}</b>
            <p>{t("Dinner with the family. Apps open at 20:00.", "Ailə ilə şam yeməyi. Tətbiqlər 20:00-da açılır.", "Ужин с семьёй. Приложения откроются в 20:00.")}</p>
            <span className="nh-shield-time mx-num">{sc.leftText}</span>
            {ask.stage === "shield" && <>
              <button type="button" className="nh-shield-ask" onClick={askMore}>{t("Ask for 10 more minutes", "10 dəqiqə əlavə istə", "Попросить ещё 10 минут")}</button>
              <button type="button" className="nh-shield-ok" onClick={() => setAsk(null)}>{t("OK", "Oldu", "OK")}</button>
            </>}
            {ask.stage === "asked" && <span className="nh-shield-state"><i className="nh-spin" />{t("Asked Mum…", "Anadan soruşuldu…", "Спросили маму…")}</span>}
            {ask.stage === "yes" && <span className="nh-shield-state yes"><Ico n="check" s={16} w={3} />{t("Mum said yes · 10 minutes", "Anam razılaşdı · 10 dəqiqə", "Мама разрешила · 10 минут")}</span>}
          </div>
        )}
        {(openApp || (ask && !ask.bg)) && (
          <button type="button" className="nh-back" onClick={goHome} aria-label={t("Back to the Home Screen", "Əsas ekrana qayıt", "Назад на экран «Домой»")}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg><span>{t("Home", "Əsas", "Домой")}</span>
          </button>
        )}
      </div>
    </div>
  );
}

/** The opening: a lamp, the headline, the rule tag, the phone that rests. */
export function NightHero() {
  const t = useT();
  const [rest, setRest] = useState(false);
  useEffect(() => {
    if (prefersStill()) { setRest(true); return; }
    const id = window.setTimeout(() => setRest(true), 900);
    return () => window.clearTimeout(id);
  }, []);
  const replay = () => { setRest(false); window.setTimeout(() => setRest(true), prefersStill() ? 0 : 700); };
  return (
    <section className="nh-hero" aria-labelledby="nh-title">
      <div className="nh-lamp" aria-hidden="true" />
      <div className="nh-atmos" aria-hidden="true">
        <Suspense fallback={null}>
          <LightRays raysOrigin="top-center" raysColor="#FFC98A" raysSpeed={0.5} lightSpread={0.55} rayLength={1.6} intensity={0.55}
            glow={0.5} haze={0.35} followMouse={false} cursorShadow={false} clickPulse={false} opacity={0.75} saturation={0.9} />
          <Particles particleCount={70} particleSpread={12} speed={0.05} particleColors={["#FFD9A8", "#F0A04B", "#FFF1DE"]}
            alphaParticles particleBaseSize={60} sizeRandomness={1.2} moveParticlesOnHover={false} clickBurst={false}
            drift="up" driftSpeed={0.35} twinkle={0.5} glow={0.6} opacity={0.6} />
        </Suspense>
      </div>
      <div className="mx-wrap nh-hero-in">
        <h1 id="nh-title">
          {t("The house gets quiet.", "Ev sakitləşir.", "В доме тихо.")}
          <span>{t("The phone stays close.", "Telefon yaxında qalır.", "Телефон рядом.")}</span>
        </h1>
        <p className="nh-lead">{t("At dinner and bedtime, distracting apps go dark on every iPhone in the family. Calls, Messages and SOS stay lit.",
          "Şam yeməyində və yuxu vaxtı ailədəki hər iPhone-da diqqəti yayındıran tətbiqlər sönür. Zənglər, Mesajlar və SOS yanılı qalır.",
          "За ужином и перед сном отвлекающие приложения гаснут на каждом iPhone в семье. Звонки, Сообщения и SOS остаются включёнными.")}</p>
        <button type="button" className={"nh-tag" + (rest ? " on" : "")} onClick={replay}
          aria-label={t("Play the Dinner rule again", "Şam yeməyi qaydasını yenidən göstər", "Показать правило «Ужин» ещё раз")}>
          <i />{rest
            ? t("Dinner · 19:00–20:00 · everyone", "Şam yeməyi · 19:00–20:00 · hamı", "Ужин · 19:00–20:00 · все")
            : t("Dinner starts…", "Şam yeməyi başlayır…", "Ужин начинается…")}
        </button>
        <div className="nh-stage"><RestingPhone rest={rest} /></div>
        <div className="nh-invite" id="hero-invite">
          <p>{t("Free while in testing · iPhone", "Sınaq dövründə pulsuz · iPhone", "Бесплатно на время тестирования · iPhone")}</p>
          <InviteForm />
        </div>
        <p className="nh-note">{t("Example family, live clock. Tap any app on the phone to try it.", "Nümunə ailə, canlı saat. Sınamaq üçün telefondakı istənilən tətbiqə toxunun.", "Пример семьи, живые часы. Нажмите любое приложение на телефоне, чтобы попробовать.")}</p>
      </div>
    </section>
  );
}

export type Chapter = { id: string; title: ReactNode; text: ReactNode; extra?: ReactNode; art: ReactNode };

/** The day in chapters: copy and a phone in its own pool of light, alternating sides. */
export function NightChapters({ chapters }: { chapters: Chapter[] }) {
  return (
    <div className="nh-chapters">
      {chapters.map((c, i) => (
        <section key={c.id} id={c.id} className={"nh-chapter" + (i % 2 ? " flip" : "")}>
          <div className="mx-wrap nh-chapter-in">
            <div className="nh-chapter-copy">
              <h2>{c.title}</h2>
              <p>{c.text}</p>
              {c.extra}
            </div>
            <div className="nh-chapter-art">{c.art}</div>
          </div>
        </section>
      ))}
    </div>
  );
}

/** Apple-style chapter: where TopGuard lives on the iPhone, with a small live 3D render in the middle. */
export function NightApple() {
  const t = useT();
  const sc = useScene();
  return (
    <section className="nh-apple" aria-labelledby="nh-apple-title">
      <div className="mx-wrap">
        <h2 id="nh-apple-title">{t("Made for the iPhone in your pocket.", "Cibinizdəki iPhone üçün yaradılıb.", "Создано для iPhone в вашем кармане.")}</h2>
        <p className="nh-apple-lead">{t("TopGuard uses Apple's Screen Time, so locks run on the phone itself. The countdown sits on the Lock Screen and in the Dynamic Island.",
          "TopGuard Apple-ın Screen Time imkanından istifadə edir, ona görə kilidlər telefonun özündə işləyir. Geri sayım kilid ekranında və Dynamic Island-da görünür.",
          "TopGuard использует Экранное время Apple, поэтому блокировки работают на самом телефоне. Обратный отсчёт виден на экране блокировки и в Dynamic Island.")}</p>
        <div className="nh-apple-grid">
          <figure className="nh-tile">
            <div className="nh-tile-art nh-tile-lock"><Fk><LockScreenPhone /></Fk></div>
            <figcaption><b>{t("Lock Screen", "Kilid ekranı", "Экран блокировки")}</b>{t("See when apps open again, without unlocking.", "Tətbiqlərin nə vaxt açılacağını kilidi açmadan görün.", "Видно, когда откроются приложения, без разблокировки.")}</figcaption>
          </figure>
          <figure className="nh-tile nh-tile-hero">
            <div className="nh-tile-art"><Phone3D label={t("A 3D iPhone during Dinner: the countdown runs in the Dynamic Island, Screen Time has dimmed the distracting apps, Phone and Messages stay open",
              "Şam yeməyi zamanı 3D iPhone: geri sayım Dynamic Island-da gedir, Screen Time diqqəti yayındıran tətbiqləri söndürüb, Telefon və Mesajlar açıqdır",
              "3D-iPhone во время ужина: отсчёт идёт в Dynamic Island, Экранное время погасило отвлекающие приложения, Телефон и Сообщения открыты")}
              hint={t("Drag to turn", "Çevirmək üçün sürüşdürün", "Потяните, чтобы повернуть")} /></div>
            <figcaption><b>{t("Built on Screen Time", "Screen Time əsasında", "На основе Экранного времени")}</b>{t("Apple's own controls. App choices stay private on the phone.", "Apple-ın öz idarəetməsi. Tətbiq seçimləri telefonda qalır.", "Собственные инструменты Apple. Выбор приложений остаётся на телефоне.")}</figcaption>
          </figure>
          <figure className="nh-tile">
            <div className="nh-tile-art nh-tile-island"><Fk><IslandPill /></Fk><span className="nh-isl-clock" aria-hidden="true">{sc.clock}</span></div>
            <figcaption><b>Dynamic Island</b>{t("The rule's countdown, always in view.", "Qaydanın geri sayımı həmişə gözünüzün önündə.", "Отсчёт правила всегда на виду.")}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
