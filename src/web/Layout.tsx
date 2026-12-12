import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Wordmark } from "../components/Logo";
import { useAuth, isPanelRole, dashboardPath } from "../lib/auth";
import { db } from "../lib/data";
import { storedTheme } from "../lib/motion";
import { Ico } from "../site/mocks";
import { L, LANGS, useLang, useT } from "../site/i18n";
import "./web.css";
import "./showroom.css";
import "./day.css";
import "./premium.css";
import "./night-gen.css";
import "./night.css";
import "./iphone.css";
import "./mascot-gen.css";   // day.css colours mapped to the mascot palette (scripts/gen-mascot-css.py)
import "./mascot.css";   // concept brand book look with the lock mascot (2026-12-09)
import "./pro.css";   // calmer, grown-up look for families, schools and companies (2026-12-11)
import "./mix.css";   // blocks from the 2026-12-12 morning redesign, loaded last
import { DayHeader, useReveal } from "./day";

/* ---------- Resources menu ---------- */
/** Built at render time so it follows the language switch. */
const resGroups = (): [string, [string, string, string][]][] => [
  [L("Support", "Dəstək", "Поддержка"), [
    ["/help", L("Help centre", "Yardım mərkəzi", "Центр помощи"), L("Set-up steps and fixes", "Quraşdırma addımları və həllər", "Настройка и решения")],
    ["/faq", L("FAQ", "Suallar", "Вопросы"), L("Short answers", "Qısa cavablar", "Короткие ответы")],
    ["/status", L("Status", "Status", "Статус"), L("What is live today", "Bu gün nə işləyir", "Что работает сегодня")]]],
  [L("Company", "Şirkət", "Компания"), [
    ["/about", L("About us", "Haqqımızda", "О нас"), L("Who TopGuard is for", "TopGuard kimin üçündür", "Для кого TopGuard")],
    ["/investors", L("Investors", "İnvestorlar", "Инвесторам"), L("What is built, what is next", "Nə hazırdır, nə gəlir", "Что готово и что дальше")],
    ["/press", L("Press kit", "Mətbuat üçün", "Для прессы"), L("Logo, colours and facts", "Loqo, rənglər və faktlar", "Логотип, цвета и факты")],
    ["/whats-new", L("What's new", "Yeniliklər", "Что нового"), L("Every update", "Bütün yeniləmələr", "Все обновления")]]],
  [L("More", "Daha çox", "Ещё"), [
    ["/pricing", L("Pricing", "Qiymətlər", "Цены"), L("Free to use today", "Hazırda pulsuzdur", "Сейчас бесплатно")],
    ["/how-it-works#compare", L("Compare", "Müqayisə", "Сравнение"), L("Pouches, lockers and more", "Kisələr, şkaflar və s.", "Чехлы, шкафчики и другое")],
    ["/contact", L("Contact", "Əlaqə", "Контакты"), L("Talk to us", "Bizə yazın", "Напишите нам")],
    ["/resources", L("All resources", "Bütün resurslar", "Все ресурсы"), L("Everything in one place", "Hər şey bir yerdə", "Всё в одном месте")]]],
];
const RES_PATHS = ["/resources", "/help", "/faq", "/status", "/about", "/investors", "/press", "/whats-new", "/pricing", "/contact"];

/* ---------- The four audiences ---------- */
export type Status = "now" | "next" | "later" | "build";
export const PLACES: { to: string; name: string; status: Status; statusText: string; color: string; photo: string; alt: string; text: string; cta: string }[] = [
  { to: "/families", name: "Family", status: "now", statusText: "Available now", color: "#F0483E", photo: "homework",
    alt: "A mother helps her teenage daughter with homework at a table by the window",
    text: "Rules, family time, places, a family map and chat, for every iPhone in the family.", cta: "For families" },
  { to: "/education", name: "Education", status: "now", statusText: "Available now", color: "#333333", photo: "classroom",
    alt: "A teacher talks to a class of older students sitting at their desks",
    text: "Phones rest in lessons and inside the school zone, with phone approval, attendance and early leave.", cta: "For schools" },
  { to: "/industrial", name: "Industrial", status: "later", statusText: "Coming soon", color: "#B8B0A3", photo: "site",
    alt: "A construction worker in a hard hat on a timber building frame against a blue sky",
    text: "Sites, wards and secure floors: phones rest by place and shift, work apps stay open.", cta: "For workplaces" },
  { to: "/investors", name: "Investors", status: "now", statusText: "Open to talk", color: "#1F6644", photo: "baku",
    alt: "Baku's Flame Towers above the Caspian Sea promenade",
    text: "What is built, what comes next, and why families first.", cta: "For investors" },
];

export function Dot({ color }: { color: string }) { return <span className="mx-dot" style={{ "--c": color } as React.CSSProperties} aria-hidden="true" />; }
export function Plate({ status, children, onPhoto }: { status: Status; children: ReactNode; onPhoto?: boolean }) {
  return <span className={"mx-plate" + (onPhoto ? " on-photo" : "")} data-status={status}><i aria-hidden="true" />{children}</span>;
}
/** The app's phone pictures read their colours from the .fk tokens: wrap them. */
export function Fk({ children }: { children: ReactNode }) { return <div className="fk mx-fk">{children}</div>; }
export function Check({ s = 18 }: { s?: number }) { return <Ico n="check" s={s} w={2.6} />; }

/** Inner-page hero: drawn by the chosen look (see looks.tsx). */
export function ProductHero({ tag, title, lead, children, phones, under }: { tag?: ReactNode; title: ReactNode; lead: ReactNode; children?: ReactNode; phones: ReactNode[]; under?: ReactNode }) {
  return <DayHeader tag={tag} title={title} under={under} lead={lead} actions={children} art={phones} />;
}

export function Section({ id, title, intro, children, alt, tight, center, className = "" }: {
  id?: string; title?: ReactNode; intro?: ReactNode; children: ReactNode; alt?: boolean; tight?: boolean; center?: boolean; className?: string;
}) {
  return (
    <section id={id} className={"mx-section" + (alt ? " alt" : "") + (tight ? " tight" : "") + (className ? " " + className : "")}>
      <div className="mx-wrap">
        {title && (
          <div className={"mx-section-head" + (center ? " center" : "")}>
            <h2>{title}</h2>
            {intro && <p>{intro}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

export function Faq({ items }: { items: [string, ReactNode][] }) {
  return (
    <div className="mx-faq">
      {items.map(([q, a]) => (
        <details key={q}><summary>{q}<Ico n="plus" s={22} /></summary><p>{a}</p></details>
      ))}
    </div>
  );
}

/* ---------- Forms: both go to the TopGuard team (they open the visitor's email app with the message ready to send) ---------- */
type Audience = "family" | "school" | "university" | "industrial" | "investor";
const audiences = (): { id: Audience; title: string; sub: string; color: string }[] => [
  { id: "family", title: L("A family", "Ailə", "Семья"), sub: L("Questions about the family app", "Ailə tətbiqi ilə bağlı suallar", "Вопросы о семейном приложении"), color: "#F0483E" },
  { id: "school", title: L("A school", "Məktəb", "Школа"), sub: L("Set TopGuard up at your school", "TopGuard-ı məktəbinizdə qurun", "Подключить TopGuard в школе"), color: "#333333" },
  { id: "university", title: L("A university or course centre", "Universitet və ya kurs mərkəzi", "Вуз или учебный центр"), sub: L("Same system, your lesson times", "Eyni sistem, sizin dərs saatlarınız", "Та же система, ваше расписание"), color: "#333333" },
  { id: "industrial", title: L("A workplace", "İş yeri", "Предприятие"), sub: L("Sites, wards, secure floors", "Obyektlər, palatalar, qorunan mərtəbələr", "Объекты, отделения, охраняемые этажи"), color: "#B8B0A3" },
  { id: "investor", title: L("An investor", "İnvestor", "Инвестор"), sub: L("Book a conversation with the team", "Komanda ilə görüş təyin edin", "Договориться о разговоре с командой"), color: "#1F6644" },
];

function friendly(msg: string) {
  if (/too many/i.test(msg)) return L("Too many requests from this address in the last hour. Please try again a little later.", "Son bir saatda bu ünvandan çox sorğu gəlib. Bir az sonra yenidən cəhd edin.", "За последний час с этого адреса было слишком много запросов. Попробуйте чуть позже.");
  if (/email/i.test(msg)) return L("That email address doesn't look right. Check it and send again.", "Bu e-poçt ünvanı düzgün görünmür. Yoxlayıb yenidən göndərin.", "Похоже, адрес почты указан с ошибкой. Проверьте и отправьте снова.");
  if (/name/i.test(msg)) return L("Please write your name (at least 2 letters).", "Adınızı yazın (ən azı 2 hərf).", "Напишите имя (не меньше 2 букв).");
  if (/organi[sz]ation/i.test(msg)) return L("Please write the name of your organisation.", "Təşkilatınızın adını yazın.", "Напишите название организации.");
  if (/fetch|network/i.test(msg)) return L("We couldn't reach the server. Check your connection and send again.", "Serverə qoşulmaq alınmadı. İnterneti yoxlayıb yenidən göndərin.", "Не удалось связаться с сервером. Проверьте интернет и отправьте снова.");
  return msg || L("Something went wrong. Please send again.", "Nəsə alınmadı. Yenidən göndərin.", "Что-то пошло не так. Отправьте ещё раз.");
}

/** The store links (EA 2026-12-11): shown everywhere the app is offered, but they do nothing until the apps are
 *  approved. Put each store's address here and the buttons start working. */
export const APP_LINKS = { ios: "", android: "" };

/** App Store and Google Play buttons. */
/** Closing band on consumer pages: store buttons first, a quiet way to ask a question second (2026-12-11). */
export function GetApp({ title, sub }: { title?: ReactNode; sub?: ReactNode }) {
  const t = useT();
  return (
    <div className="sr"><section className="sr-sec dark sr-cta" id="get">
      <div className="mx-wrap sr-narrow center">
        <h2 className="sr-h2">{title ?? t("Calmer evenings start tonight.", "Sakit axşamlar bu gün başlayır.", "Спокойные вечера начинаются сегодня.")}</h2>
        <p className="sr-sub">{sub ?? t("TopGuard is coming to iPhone and Android. Setting up a family takes a few minutes.", "TopGuard tezliklə iPhone və Android-də olacaq. Ailəni qurmaq bir neçə dəqiqə çəkir.", "TopGuard скоро появится на iPhone и Android. Настройка семьи занимает несколько минут.")}</p>
        <StoreButtons className="center" />
        <p className="sr-small">{t("Questions first?", "Əvvəlcə sualınız var?", "Сначала есть вопросы?")} <Link to="/help">{t("Help centre", "Yardım mərkəzi", "Справочный центр")}</Link> · <Link to="/contact">{t("Write to us", "Bizə yazın", "Напишите нам")}</Link></p>
      </div>
    </section></div>
  );
}

export function StoreButtons({ className = "" }: { className?: string }) {
  const t = useT();
  const stores: [keyof typeof APP_LINKS, ReactNode, string, string][] = [
    ["ios", <svg key="i" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" /></svg>,
      t("Download on the", "Yükləyin", "Загрузите в"), "App Store"],
    ["android", <svg key="a" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z" /></svg>,
      t("Get it on", "Əldə edin", "Доступно в"), "Google Play"],
  ];
  return (
    <div className={"store-btns " + className}>
      {stores.map(([k, icon, small, big]) => {
        const href = APP_LINKS[k];
        // Until the apps are released the badges say so, instead of looking like working links.
        const label = href ? small : t("Coming soon to", "Tezliklə", "Скоро в");
        const inner = <>{icon}<span><small>{label}</small><b>{big}</b></span></>;
        return href
          ? <a key={k} href={href} className="store-btn" target="_blank" rel="noopener noreferrer">{inner}</a>
          : <span key={k} className="store-btn soon" role="img" aria-label={`${label} ${big}`}>{inner}</span>;
      })}
    </div>
  );
}

/** Small invite form in the home hero: name + email, family test. */
export function InviteForm() {
  const t = useT();
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [ages, setAges] = useState(""); const [hp, setHp] = useState("");
  const [busy, setBusy] = useState(false); const [error, setError] = useState<string | null>(null); const [done, setDone] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    if (name.trim().length < 2) { setError(t("Please write your name (at least 2 letters).", "Adınızı yazın (ən azı 2 hərf).", "Напишите имя (не меньше 2 букв).")); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) { setError(t("Please write a valid email address, like you@example.com.", "Düzgün e-poçt ünvanı yazın, məsələn you@example.com.", "Укажите правильный адрес, например you@example.com.")); return; }
    setBusy(true);
    const { error } = await db.rpc("request_meeting", { p_name: name, p_email: email, p_organization: "", p_org_type: "family",
      p_role: "Parent", p_size: null, p_preferred: null, p_message: "Family test invite (home page)" + (ages.trim() ? ` · children: ${ages.trim()}` : ""), p_website: hp || null });
    setBusy(false);
    if (error) setError(friendly(error.message)); else setDone(true);
  }
  if (done) return (
    <div className="mx-invite-done" role="status">
      <span className="mx-sent-mark" style={{ width: 36, height: 36 }}><Check s={18} /></span>
      <div><b>{t("One more step.", "Daha bir addım.", "Ещё один шаг.")}</b>
        <p className="mx-muted mx-small">{t("Your email app opened with your message. Press Send there to reach us.", "E-poçt tətbiqiniz mesajla açıldı. Bizə çatması üçün orada Göndər düyməsini basın.", "Открылось ваше почтовое приложение с готовым письмом. Нажмите «Отправить», чтобы оно дошло до нас.")}</p></div>
    </div>
  );
  return (
    <>
      <form className="mx-invite" onSubmit={submit} noValidate>
        <label>{t("Your name", "Adınız", "Ваше имя")}<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Nərmin Məmmədova" aria-invalid={!!error && /name|Ad|имя/i.test(error)} /></label>
        <label>{t("Email", "E-poçt", "Эл. почта")}<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" aria-invalid={!!error && /mail|poçt|адрес/i.test(error)} /></label>
        <label><span>{t("Children's ages", "Uşaqların yaşı", "Возраст детей")} <span className="opt">{t("(optional)", "(istəyə görə)", "(необязательно)")}</span></span><input value={ages} onChange={(e) => setAges(e.target.value)} placeholder={t("e.g. 9 and 13", "məs. 9 və 13", "напр. 9 и 13")} /></label>
        <label className="mx-hp" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} /></label>
        <button className="mx-btn" disabled={busy}>{busy ? t("Sending…", "Göndərilir…", "Отправка…") : t("Ask for a family invite", "Ailə dəvəti istə", "Получить приглашение для семьи")}</button>
      </form>
      {error && <p className="mx-error" role="alert">{error}</p>}
    </>
  );
}

/** Full contact form with an audience picker. */
export function ContactForm({ initial = "family" }: { initial?: Audience }) {
  const t = useT();
  const opt = <span className="opt">{t("(optional)", "(istəyə görə)", "(необязательно)")}</span>;
  const [aud, setAud] = useState<Audience>(initial);
  useEffect(() => { setAud(initial); }, [initial]);
  const [f, setF] = useState({ name: "", email: "", org: "", role: "", size: "", preferred: "", message: "", hp: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const [busy, setBusy] = useState(false); const [error, setError] = useState<string | null>(null); const [done, setDone] = useState(false);
  const isFamily = aud === "family"; const isInvestor = aud === "investor";

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    const { error } = await db.rpc("request_meeting", {
      p_name: f.name, p_email: f.email, p_organization: f.org, p_org_type: isInvestor ? "other" : aud,
      p_role: (isInvestor ? `Investor${f.role ? " · " + f.role : ""}` : f.role) || null, p_size: f.size || null,
      p_preferred: f.preferred || null, p_message: (isInvestor ? "[Investor] " : "") + (f.message || "") || null, p_website: f.hp || null,
    });
    setBusy(false);
    if (error) setError(friendly(error.message)); else setDone(true);
  }

  return (
    <div className="mx-contact">
      <div className="mx-contact-side">
        <h2>{t("Let’s talk.", "Gəlin danışaq.", "Давайте поговорим.")}</h2>
        <p>{t("Tell us who you are. Requests go straight to the TopGuard team, and we reply by email.", "Kim olduğunuzu yazın. Sorğular birbaşa TopGuard komandasına gedir, cavabı e-poçtla göndəririk.", "Расскажите, кто вы. Запросы сразу попадают к команде TopGuard, а отвечаем мы по почте.")}</p>
        <div className="mx-audience" role="group" aria-label={t("I am", "Mən", "Я")}>
          {audiences().map((a) => (
            <button key={a.id} type="button" aria-pressed={aud === a.id} onClick={() => { setAud(a.id); setDone(false); }}>
              <Dot color={a.color} />
              <span>{a.title}<small>{a.sub}</small></span>
              <span className="chev"><Ico n="arrow" s={18} /></span>
            </button>
          ))}
        </div>
      </div>
      <div className="mx-form">
        {done ? (
          <div className="mx-sent" role="status">
            <span className="mx-sent-mark" aria-hidden="true"><Check s={24} /></span>
            <h3>{t("One more step.", "Daha bir addım.", "Ещё один шаг.")}</h3>
            <p className="mx-muted">{t("Your email app opened with your message. Press Send there to reach us.", "E-poçt tətbiqiniz mesajla açıldı. Bizə çatması üçün orada Göndər düyməsini basın.", "Открылось ваше почтовое приложение с готовым письмом. Нажмите «Отправить», чтобы оно дошло до нас.")}</p>
            <button type="button" className="mx-btn ghost sm" onClick={() => { setDone(false); setF({ ...f, message: "" }); }}>{t("Send another request", "Başqa sorğu göndər", "Отправить ещё запрос")}</button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="mx-form-grid">
              <label>{t("Your name", "Adınız", "Ваше имя")}<input required minLength={2} value={f.name} onChange={set("name")} autoComplete="name" /></label>
              <label>{t("Email", "E-poçt", "Эл. почта")}<input required type="email" value={f.email} onChange={set("email")} autoComplete="email" /></label>
              {isFamily
                ? <label><span>{t("Family name", "Ailənin adı", "Название семьи")} {opt}</span><input value={f.org} onChange={set("org")} placeholder={t("e.g. Məmmədov family", "məs. Məmmədovlar ailəsi", "напр. семья Мамедовых")} /></label>
                : <label>{isInvestor ? t("Fund or firm", "Fond və ya şirkət", "Фонд или компания") : t("Organisation", "Təşkilat", "Организация")}<input required minLength={2} value={f.org} onChange={set("org")} autoComplete="organization"
                    placeholder={isInvestor ? t("e.g. Caspian Ventures", "məs. Caspian Ventures", "напр. Caspian Ventures") : aud === "industrial" ? t("e.g. North Plant", "məs. Şimal zavodu", "напр. Северный завод") : t("e.g. School No. 20", "məs. 20 nömrəli məktəb", "напр. Школа № 20")} /></label>}
              <label><span>{t("Your role", "Vəzifəniz", "Ваша роль")} {opt}</span><input value={f.role} onChange={set("role")}
                placeholder={isFamily ? t("e.g. Parent", "məs. Valideyn", "напр. Родитель") : isInvestor ? t("e.g. Partner", "məs. Tərəfdaş", "напр. Партнёр") : aud === "industrial" ? t("e.g. Site manager, HSE lead", "məs. Obyekt rəhbəri, ƏMTƏ mütəxəssisi", "напр. Начальник участка, специалист по ОТ") : t("e.g. Principal, IT lead", "məs. Direktor, İT məsulu", "напр. Директор, ИТ-специалист")} /></label>
              {!isInvestor && (
                <label><span>{isFamily ? t("Phones in your family", "Ailənizdəki telefonlar", "Телефонов в семье") : t("Number of people", "İnsan sayı", "Число людей")} {opt}</span>
                  <select value={f.size} onChange={set("size")}>
                    <option value="">{t("Choose…", "Seçin…", "Выберите…")}</option>
                    {(isFamily ? ["2", "3", "4", "5", "6+"] : ["1–50", "51–200", "201–1,000", "1,001–5,000", "5,000+"]).map((s) => <option key={s}>{s}</option>)}
                  </select>
                </label>
              )}
              <label><span>{t("Best time for a call", "Zəng üçün uyğun vaxt", "Удобное время для звонка")} {opt}</span><input value={f.preferred} onChange={set("preferred")} placeholder={t("e.g. weekday evenings, Baku time", "məs. iş günləri axşam, Bakı vaxtı", "напр. по будням вечером, по Баку")} /></label>
              <label className="span2"><span>{t("Anything we should know?", "Bilməli olduğumuz nəsə var?", "Что нам стоит знать?")} {opt}</span><textarea rows={4} value={f.message} onChange={set("message")}
                placeholder={isFamily ? t("Children's ages, which phones, what you'd like to calm down…", "Uşaqların yaşı, hansı telefonlar, nəyi sakitləşdirmək istəyirsiniz…", "Возраст детей, какие телефоны, что хотите успокоить…") : isInvestor ? t("What you'd like to understand first…", "İlk növbədə nəyi bilmək istəyirsiniz…", "Что хотите понять в первую очередь…") : t("Your goals, timeline, questions…", "Məqsədləriniz, vaxt planı, suallar…", "Цели, сроки, вопросы…")} /></label>
              <label className="mx-hp" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={f.hp} onChange={set("hp")} /></label>
            </div>
            {error && <p className="mx-error" role="alert">{error}</p>}
            <div className="mx-form-foot">
              <p>{t("We only use these details to reply to you.", "Bu məlumatlardan yalnız sizə cavab vermək üçün istifadə edirik.", "Эти данные нужны только для ответа вам.")}</p>
              <button className="mx-btn" disabled={busy}>{busy ? t("Sending…", "Göndərilir…", "Отправка…") : isFamily ? t("Send", "Göndər", "Отправить") : t("Book a meeting", "Görüş təyin et", "Записаться на встречу")}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/* ---------- Frame: header (transparent over a photo hero), footer ---------- */
function Langs() {
  const { lang, setLang } = useLang();
  return (
    <div className="rs-lang" role="group" aria-label="Language / Dil / Язык">
      {LANGS.map((l) => <button key={l.code} type="button" lang={l.code} aria-pressed={lang === l.code} title={l.name} onClick={() => setLang(l.code)}>{l.label}</button>)}
    </div>
  );
}

export function MxLayout({ children }: { children: ReactNode; photo?: boolean }) {
  const t = useT();
  const { session, profile } = useAuth();
  const { pathname, hash } = useLocation();
  const isAdmin = isPanelRole(profile?.role);
  const dashboardHref = !session || !isAdmin ? "/login" : dashboardPath(profile?.role, profile?.org_id);
  const eduHref = session && isAdmin && profile?.role !== "platform_owner" ? dashboardHref : "/login/education";

  useEffect(() => {
    if (!hash) { window.scrollTo(0, 0); return; }
    // Pictures and phones above the section are still laying out on first load, which cuts a
    // single scroll short. Aim again a few times until the section sits at the top.
    const id = decodeURIComponent(hash.slice(1));
    const timers = [0, 250, 700, 1400].map((ms, i) => window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el && Math.abs(el.getBoundingClientRect().top) > 80) el.scrollIntoView({ behavior: i === 0 ? "smooth" : "auto" });
    }, ms));
    const stop = () => timers.forEach(clearTimeout);   // the visitor scrolled themselves: leave them be
    const evs = ["wheel", "touchstart", "keydown"] as const;
    evs.forEach((e) => window.addEventListener(e, stop, { once: true, passive: true }));
    return () => { stop(); evs.forEach((e) => window.removeEventListener(e, stop)); };
  }, [pathname, hash]);


  const nav: [string, string][] = [
    ["/how-it-works", t("How it works", "Necə işləyir", "Как работает")],
    ["/families", t("Family", "Ailə", "Семья")],
    ["/education", t("Education", "Təhsil", "Образование")],
    ["/industrial", t("Companies", "Şirkətlər", "Компании")],
    ["/security", t("Security", "Təhlükəsizlik", "Безопасность")],
    ["/resources", t("Resources", "Resurslar", "Ресурсы")],
  ];
  useReveal();
  const [scrolled, setScrolled] = useState(false);
  // The header takes the colour of the band beneath it (gradient page tops use their first colour), so it never
  // sits as a foreign strip on top of a page. Over the pinned home stage the stage sets the colour itself.
  const [head, setHead] = useState<{ bg: string; fg: string } | null>(null);
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      setScrolled(window.scrollY > 8);
      let el = document.elementFromPoint(window.innerWidth / 2, 72) as HTMLElement | null;
      if (!el || el.closest(".dk-day.pinned") || el.closest(".mx-header, .mx-mobile")) { setHead(null); return; }
      let bg = "";
      for (; el && el !== document.body; el = el.parentElement) {
        const cs = getComputedStyle(el);
        const m = cs.backgroundImage.match(/rgba?\([^)]*\)/);
        if (cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent") { bg = cs.backgroundColor; break; }
        if (m && cs.backgroundImage.includes("linear-gradient")) { bg = m[0]; break; }
      }
      if (!bg) { setHead(null); return; }
      const [r, g, b] = (bg.match(/[\d.]+/g) ?? ["251", "244", "230"]).map(Number);
      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      const fg = lum < 0.55 ? "#EEEAE4" : "#121214";
      setHead((h) => (h && h.bg === bg && h.fg === fg ? h : { bg, fg }));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read(); window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    const t = window.setTimeout(read, 400);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); clearTimeout(t); };
  }, [pathname]);
  const [menu, setMenu] = useState(false);
  useEffect(() => { setMenu(false); }, [pathname, hash]);
  useEffect(() => { document.body.style.overflow = menu ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [menu]);
  useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("keydown", esc); return () => document.removeEventListener("keydown", esc);
  }, [menu]);

  // Concept brand book look (2026-12-09): cream by default, the brand book's night palette when the visitor's device
  // (or a saved choice, or ?appearance=) asks for dark. Was always dark in the 12-08 Night look.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.panelTheme = storedTheme();
    return () => { root.dataset.panelTheme = storedTheme(); };
  }, []);

  const login = useRef<HTMLDetailsElement>(null);
  const res = useRef<HTMLDetailsElement>(null);
  useEffect(() => { if (res.current) res.current.open = false; }, [pathname, hash]);
  useEffect(() => {
    const close = (e: Event) => {
      const d = res.current; if (!d?.open) return;
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !d.contains(e.target as Node)) d.open = false;
    };
    document.addEventListener("click", close); document.addEventListener("keydown", close);
    return () => { document.removeEventListener("click", close); document.removeEventListener("keydown", close); };
  }, []);
  useEffect(() => {
    const close = (e: Event) => {
      const d = login.current; if (!d?.open) return;
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !d.contains(e.target as Node)) d.open = false;
    };
    document.addEventListener("click", close); document.addEventListener("keydown", close);
    return () => { document.removeEventListener("click", close); document.removeEventListener("keydown", close); };
  }, []);

  const logins = (
    <>
      <Link to="/login/family"><Dot color="#F0483E" /><span><b>{t("Family", "Ailə", "Семья")}</b><small>{t("Families sign in inside the TopGuard app", "Ailələr TopGuard tətbiqinin içində daxil olur", "Семьи входят в приложении TopGuard")}</small></span></Link>
      <a href={eduHref}><Dot color="#333333" /><span><b>{t("School staff", "Məktəb əməkdaşları", "Сотрудники школы")}</b><small>{t("Admin panel for schools", "Məktəblər üçün idarə paneli", "Панель управления для школ")}</small></span></a>
      <Link to="/login/corporations"><Dot color="#B8B0A3" /><span><b>{t("Companies", "Şirkətlər", "Компании")}</b><small>{t("Coming soon", "Tezliklə", "Скоро")}</small></span></Link>
    </>
  );

  return (
    <div className="mx look-dusk look-mascot">
      <a href="#main" className="mx-skip">{t("Skip to content", "Məzmuna keç", "Перейти к содержанию")}</a>
      <header className={"mx-header" + (scrolled || menu ? " scrolled" : "") + (head && !menu && head.fg !== "#121214" ? " on-dark" : "")}
        style={head && !menu ? ({ "--dk-head": head.bg, "--dk-head-fg": head.fg, color: head.fg } as React.CSSProperties) : undefined}>
        <div className="mx-wrap mx-header-in">
          <Link to="/" className="mx-brand" aria-label={t("TopGuard home", "TopGuard ana səhifə", "TopGuard, главная")}><Wordmark height={34} /></Link>
          <nav className="mx-nav" aria-label="Main">
            {nav.slice(0, -1).map(([to, name]) => <NavLink key={to} to={to} className={({ isActive }) => (isActive ? "active" : "")}>{name}</NavLink>)}
            <details className="mx-res" ref={res}>
              <summary className={RES_PATHS.includes(pathname) ? "active" : ""}>{nav[nav.length - 1][1]}<Ico n="plus" s={13} w={2.6} /></summary>
              <div className="mx-res-menu">
                {resGroups().map(([g, links]) => (
                  <div key={g}><b>{g}</b>{links.map(([to, n, d]) => <Link key={to} to={to}><span>{n}</span><small>{d}</small></Link>)}</div>
                ))}
              </div>
            </details>
          </nav>
          <div className="mx-head-end">
            <Langs />
            <details className="mx-login" ref={login}>
              <summary>{t("Log in", "Daxil ol", "Войти")}</summary>
              <div className="mx-login-menu">{logins}</div>
            </details>
            <Link to="/#download" className="mx-btn sm">{t("Get the app", "Tətbiqi əldə edin", "Получить приложение")}</Link>
            <button type="button" className="mx-icon-btn mx-burger" aria-label={menu ? t("Close menu", "Menyunu bağla", "Закрыть меню") : t("Open menu", "Menyunu aç", "Открыть меню")} aria-expanded={menu} aria-controls="mx-mobile" onClick={() => setMenu((m) => !m)}>
              <Ico n={menu ? "x" : "menu"} s={24} />
            </button>
          </div>
        </div>
      </header>
      <div id="mx-mobile" className={"mx-mobile" + (menu ? " open" : "")} hidden={!menu}>
        {nav.slice(0, -1).map(([to, name]) => <Link key={to} to={to} className="row">{name}</Link>)}
        <div className="sub">{t("Resources", "Resurslar", "Ресурсы")}</div>
        <div className="sub-links">{resGroups().flatMap(([, l]) => l).map(([to, n]) => <Link key={to} to={to}>{n}</Link>)}</div>
        <div className="sub">{t("Log in", "Daxil ol", "Войти")}</div>
        <div className="sub-links"><Link to="/login/family">{t("Family", "Ailə", "Семья")}</Link><a href={eduHref}>{t("School staff", "Məktəb əməkdaşları", "Сотрудники школы")}</a><Link to="/login/corporations">{t("Companies", "Şirkətlər", "Компании")}</Link></div>
        <Langs />
        <Link to="/#download" className="mx-btn">{t("Get the app", "Tətbiqi əldə edin", "Получить приложение")}</Link>
      </div>

      <main id="main" className="sr">{children}</main>

      <footer className="mx-footer">
        <div className="mx-wrap">
          <p className="mx-footer-note">{t("TopGuard is coming to iPhone and Android, for families and schools. TopGuard for companies is coming soon. App pictures show an example family and example data. iPhone, App Store and Dynamic Island are trademarks of Apple Inc. Android and Google Play are trademarks of Google LLC.",
            "TopGuard tezliklə ailələr və məktəblər üçün iPhone və Android-də olacaq. Şirkətlər üçün TopGuard tezliklə. Tətbiq şəkillərində nümunə ailə və nümunə məlumatlar göstərilir. iPhone, App Store və Dynamic Island Apple Inc. şirkətinin ticarət nişanlarıdır. Android və Google Play Google LLC şirkətinin ticarət nişanlarıdır.",
            "TopGuard скоро появится на iPhone и Android для семей и школ. TopGuard для компаний скоро. На изображениях приложения показаны пример семьи и примерные данные. iPhone, App Store и Dynamic Island являются товарными знаками Apple Inc. Android и Google Play являются товарными знаками Google LLC.")}</p>
          <div className="mx-footer-grid dy-foot">
            <div>
              <Link to="/" className="mx-brand" aria-label={t("TopGuard home", "TopGuard ana səhifə", "TopGuard, главная")}><Wordmark height={32} /></Link>
              <p>{t("Pauses distracting apps at the right place and time. Calls, family messages and SOS stay open.", "Yayındıran tətbiqləri doğru yerdə və doğru vaxtda dayandırır. Zənglər, ailə mesajları və SOS açıq qalır.", "Ставит отвлекающие приложения на паузу в нужном месте и в нужное время. Звонки, семейные сообщения и SOS открыты.")}</p>
              <Link to="/#download" className="mx-btn sm">{t("Get the app", "Tətbiqi əldə edin", "Получить приложение")}</Link>
            </div>
            <div><b>{t("Product", "Məhsul", "Продукт")}</b><nav><Link to="/how-it-works">{t("How it works", "Necə işləyir", "Как работает")}</Link><Link to="/families">{t("Family", "Ailə", "Семья")}</Link><Link to="/education">{t("Education", "Təhsil", "Образование")}</Link><Link to="/industrial">{t("Companies", "Şirkətlər", "Компании")}</Link><Link to="/security">{t("Security", "Təhlükəsizlik", "Безопасность")}</Link><Link to="/pricing">{t("Pricing", "Qiymətlər", "Цены")}</Link></nav></div>
            <div><b>{t("Company", "Şirkət", "Компания")}</b><nav><Link to="/about">{t("About us", "Haqqımızda", "О нас")}</Link><Link to="/investors">{t("Investors", "İnvestorlar", "Инвесторам")}</Link><Link to="/press">{t("Press kit", "Mətbuat üçün", "Для прессы")}</Link><Link to="/whats-new">{t("What's new", "Yeniliklər", "Что нового")}</Link><Link to="/contact">{t("Contact", "Əlaqə", "Контакты")}</Link></nav></div>
            <div><b>{t("Support", "Dəstək", "Поддержка")}</b><nav><Link to="/help">{t("Help centre", "Yardım mərkəzi", "Центр помощи")}</Link><Link to="/faq">{t("FAQ", "Suallar", "Вопросы")}</Link><Link to="/status">{t("Status", "Status", "Статус")}</Link><Link to="/resources">{t("All resources", "Bütün resurslar", "Все ресурсы")}</Link><Link to="/how-it-works#compare">{t("Compare", "Müqayisə", "Сравнение")}</Link></nav></div>
            <div><b>{t("Legal", "Hüquqi", "Правовая информация")}</b><nav><Link to="/privacy">{t("Privacy", "Məxfilik", "Конфиденциальность")}</Link><Link to="/terms">{t("Terms", "Şərtlər", "Условия")}</Link><Link to="/delete-account">{t("Delete account", "Hesabı sil", "Удалить аккаунт")}</Link><Link to="/cookies">{t("Cookies", "Kukilər", "Файлы cookie")}</Link><Link to="/accessibility">{t("Accessibility", "Əlçatanlıq", "Доступность")}</Link></nav></div>
            <div><b>{t("Log in", "Daxil ol", "Войти")}</b><nav><Link to="/login/family">{t("Family", "Ailə", "Семья")}</Link><a href={eduHref}>{t("School staff", "Məktəb əməkdaşları", "Сотрудники школы")}</a><a href={dashboardHref}>{t("Admin", "Admin", "Админ")}</a></nav></div>
          </div>
          <div className="mx-footer-base">
            <span>© {new Date().getFullYear()} TopGuard. {t("All rights reserved.", "Bütün hüquqlar qorunur.", "Все права защищены.")}</span>
          </div>
          <div className="mix-foot-big" aria-hidden="true"><Wordmark height={300} /></div>
        </div>
      </footer>
    </div>
  );
}
