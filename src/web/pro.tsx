import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Mascot, type Mood } from "../components/Mascot";
import { Fk, StoreButtons } from "./Layout";
import { Ico } from "../site/mocks";
import { useLang, useT } from "../site/i18n";
import { LockedHome, PanelWindow, StaffToday, StudentEarlyLeave, StudentLesson, WorkShiftConcept } from "./screens";

/* Home in a calmer, grown-up look (EA 2026-12-11: "this design is good but really childish, make it a mix for
   corporate, school and families"). One home for three audiences: a switch in the hero picks Families, Schools or
   Companies. The lock mascot stays, small, as the status icon it is in the app, not as the hero. */

type Who = "family" | "school" | "work";

/** A real screenshot of the current app (iOS simulator, pretend family), in the iPhone frame. */
export function AppShot({ src, alt }: { src: string; alt: string }) {
  const { lang } = useLang();
  return (
    <div className="m-phone pr-shot" role="img" aria-label={alt}>
      <div className="m-screen"><img src={`/app/shots/${lang}/${src}.webp`} alt="" decoding="async" /></div>
      <i className="pr-isl" aria-hidden="true" />
    </div>
  );
}

/** An iOS notification banner floating over the renders (example data). */
function Banner({ title, line, sub, icon, className }: { title: string; line: string; sub?: string; icon: string; className: string }) {
  const now = useT()("now", "indi", "сейчас");
  return (
    <div className={"pr-banner " + className} aria-hidden="true">
      <span className="pr-banner-app"><Ico n={icon} s={15} w={2.4} /></span>
      <div><small><b>TopGuard</b><em>{now}</em></small><b>{line}</b>{sub && <span>{title} · {sub}</span>}</div>
    </div>
  );
}

export function ProHero() {
  const t = useT();
  const [who, setWho] = useState<Who>(() => { const w = new URLSearchParams(window.location.search).get("for"); return w === "school" || w === "work" ? w : "family"; });
  const tabs: [Who, string, string][] = [
    ["family", "users", t("Families", "Ailələr", "Семьи")],
    ["school", "book", t("Schools", "Məktəblər", "Школы")],
    ["work", "shield", t("Companies", "Şirkətlər", "Компании")],
  ];
  const copy: Record<Who, { lead: string; cta: ReactNode; note: string; phones: ReactNode[]; banners: ReactNode }> = {
    family: {
      lead: t("Set homework, dinner and bedtime once. Children's phones rest on time and open on time, and calls always ring.",
        "Dərs, şam yeməyi və yuxu vaxtını bir dəfə qurun. Uşaqların telefonları vaxtında dincəlir, vaxtında açılır, zənglər isə həmişə gəlir.",
        "Задайте уроки, ужин и сон один раз. Телефоны детей отдыхают и открываются вовремя, а звонки проходят всегда."),
      cta: <StoreButtons />,
      note: t("Available on iPhone and Android.", "iPhone və Android-də mövcuddur.", "Доступно на iPhone и Android."),
      phones: [<AppShot key="a" src="parent-family" alt={t("A parent's TopGuard: Aysel asks for 15 more minutes, family time running", "Valideynin TopGuard-ı: Aysel 15 dəqiqə istəyir, ailə vaxtı gedir", "TopGuard у родителя: Айсель просит 15 минут, идёт семейное время")} />,
        <AppShot key="b" src="child-home" alt={t("A child's TopGuard during dinner: time to rest, with Ask for time", "Şam yeməyi zamanı uşağın TopGuard-ı: dincəlmə vaxtı, vaxt istə düyməsi", "TopGuard у ребёнка во время ужина: время отдыха и кнопка «Попросить время»")} />,
        <AppShot key="c" src="parent-inbox" alt={t("The family inbox: requests, notices and what happened today", "Ailə gələnləri: sorğular, bildirişlər və bu gün baş verənlər", "Семейные входящие: запросы, объявления и события дня")} />],
      banners: <>
        <Banner className="l" icon="clock" title={t("Aysel", "Aysel", "Айсель")} sub={t("For my maths homework", "Riyaziyyat tapşırığım üçün", "Для домашки по математике")} line={t("Aysel asks for 15 more minutes", "Aysel 15 dəqiqə əlavə istəyir", "Айсель просит ещё 15 минут")} />
        <Banner className="r" icon="map" title={t("Murad", "Murad", "Мурад")} sub="17:42" line={t("Murad arrived at School", "Murad məktəbə çatdı", "Мурад пришёл в школу")} />
      </>,
    },
    school: {
      lead: t("The timetable quiets students' phones inside the school zone. No pouches, no lockers, nobody at the door, and staff see every class at a glance.",
        "Cədvəl məktəb ərazisində şagirdlərin telefonlarını susdurur. Kisə yox, şkaf yox, qapıda heç kim yox; müəllimlər hər sinfi bir baxışda görür.",
        "Расписание приглушает телефоны учеников на территории школы. Без чехлов, шкафчиков и дежурных у двери, а сотрудники видят каждый класс с одного взгляда."),
      cta: <Link to="/contact#meeting" className="pr-btn">{t("Book a meeting", "Görüş təyin edin", "Записаться на встречу")}</Link>,
      note: t("Students use the app on iPhone and Android. Staff use the web panel.", "Şagirdlər tətbiqi iPhone və Android-də istifadə edir. Heyət veb paneldən istifadə edir.", "Ученики пользуются приложением на iPhone и Android, сотрудники — веб-панелью."),
      phones: [<StaffToday key="a" />, <StudentLesson key="b" />, <StudentEarlyLeave key="c" />],
      banners: <>
        <Banner className="l" icon="users" title="9B" sub={t("Lesson 3", "3-cü dərs", "Урок 3")} line={t("26 of 28 phones locked", "28 telefondan 26-sı kilidlidir", "Заблокировано 26 из 28 телефонов")} />
        <Banner className="r" icon="nav" title={t("Murad", "Murad", "Мурад")} sub="12:40" line={t("Early leave approved", "Erkən çıxış təsdiqləndi", "Ранний уход одобрен")} />
      </>,
    },
    work: {
      lead: t("Focused shifts and safe zones on site. Phones rest where it matters, and calls, radios and work apps stay open.",
        "Diqqətli növbələr və obyektdə təhlükəsiz zonalar. Telefonlar lazım olan yerdə dincəlir; zənglər, ratsiyalar və iş tətbiqləri açıq qalır.",
        "Сосредоточенные смены и безопасные зоны на объекте. Телефоны отдыхают там, где это важно, а звонки, рации и рабочие приложения остаются открыты."),
      cta: <Link to="/investors#contact" className="pr-btn">{t("Talk to us", "Bizimlə danışın", "Связаться с нами")}</Link>,
      note: t("TopGuard for companies is coming soon.", "Şirkətlər üçün TopGuard tezliklə.", "TopGuard для компаний скоро."),
      phones: [<LockedHome key="a" label={t("Coming soon: a worker's locked phone, with Phone, Messages and SOS open", "Tezliklə: işçinin kilidli telefonu, Telefon, Mesajlar və SOS açıqdır", "Скоро: заблокированный телефон работника, открыты Телефон, Сообщения и SOS")} />, <WorkShiftConcept key="b" />],
      banners: <>
        <Banner className="l" icon="shield" title={t("North Tower", "Şimal Qülləsi", "Северная башня")} sub={t("until 17:30", "17:30-dək", "до 17:30")} line={t("Shift lock is on", "Növbə kilidi aktivdir", "Блокировка смены включена")} />
        <Banner className="r" icon="nav" title={t("Rauf", "Rauf", "Рауф")} sub="10:12" line={t("Rauf left the crane zone", "Rauf kran zonasını tərk etdi", "Рауф вышел из зоны крана")} />
      </>,
    },
  };
  const c = copy[who];
  return (
    <section className="pr-hero">
      <div className="mx-wrap pr-hero-copy">
        <div className="pr-switch" role="tablist" aria-label={t("Who is it for", "Kimin üçün", "Для кого")}>
          {tabs.map(([id, ic, label]) => (
            <button key={id} type="button" role="tab" aria-selected={who === id} className={who === id ? "on" : ""} onClick={() => setWho(id)}>
              <Ico n={ic} s={15} w={2.2} />{label}
            </button>
          ))}
        </div>
        <h1>{t("Phone rules that", "Telefon qaydaları", "Правила для телефонов,")}<br />{t("run themselves.", "özü işləyir.", "которые работают сами.")}</h1>
        <p className="pr-lead" key={who}>{c.lead}</p>
        <div className="pr-actions">
          {c.cta}
          <Link to="/how-it-works" className="pr-btn line">{t("How it works", "Necə işləyir", "Как это работает")}</Link>
        </div>
        <p className="pr-note">{c.note}</p>
      </div>
      <div className="pr-show" key={who} data-n={c.phones.length}>
        <Fk><div className="pr-trio">{c.phones.map((ph, i) => <div key={i} className={"pr-ph p" + i}>{ph}</div>)}</div></Fk>
        {c.banners}
      </div>
      <div className="mx-wrap">
        <ul className="pr-facts">
          <li><Ico n="phone" s={16} w={2.2} />{t("Calls and Emergency SOS always open", "Zənglər və təcili SOS həmişə açıq", "Звонки и экстренный SOS всегда открыты")}</li>
          <li><Ico n="shield" s={16} w={2.2} />{t("Works on iPhone and Android", "iPhone və Android-də işləyir", "Работает на iPhone и Android")}</li>
          <li><Ico n="map" s={16} w={2.2} />{t("Latest position only, no history", "Yalnız son mövqe, tarixçə yoxdur", "Только последнее место, без истории")}</li>
          <li><Ico n="globe" s={16} w={2.2} />{t("English, Azərbaycanca, Русский", "English, Azərbaycanca, Русский", "English, Azərbaycanca, Русский")}</li>
        </ul>
      </div>
    </section>
  );
}

/** "Take a closer look": an Apple-style bento of detailed renders. */
export function ProCloser() {
  const t = useT();
  const { lang } = useLang();
  return (
    <section className="pr-sec" id="closer">
      <div className="mx-wrap">
        <span className="pr-eyebrow center">{t("Take a closer look", "Yaxından baxın", "Посмотрите поближе")}</span>
        <h2 className="pr-h2 center">{t("Every detail, where you'd expect it.", "Hər detal gözlədiyiniz yerdə.", "Каждая деталь там, где вы её ждёте.")}</h2>
        <div className="pr-bento">
          <article className="pr-tile tall lock">
            <div className="pr-tile-copy"><h3>{t("The Lock Screen tells the time.", "Kilid ekranı vaxtı göstərir.", "Экран блокировки показывает время.")}</h3>
              <p>{t("A Live Activity counts down every lock and sits in the Dynamic Island, with one button to ask for more.", "Live Activity hər kilidi geri sayır və Dynamic Island-da qalır; əlavə vaxt üçün bir düymə var.", "Live Activity отсчитывает каждую блокировку и живёт в Dynamic Island, а одна кнопка просит ещё времени.")}</p></div>
            <div className="pr-lock" aria-hidden="true">
              <img className="pr-lock-isl" src={`/app/shots/${lang}/island.webp`} alt="" />
              <small>{t("Friday 11 December", "Cümə, 11 dekabr", "Пятница, 11 декабря")}</small>
              <b>9:41</b>
              <img className="pr-lock-card" src={`/app/shots/${lang}/live-card.webp`} alt="" />
            </div>
          </article>
          <article className="pr-tile sky">
            <div className="pr-tile-copy"><h3>{t("Where they are now. Nothing more.", "İndi haradadırlar. Artıq heç nə.", "Где они сейчас. И ничего больше.")}</h3>
              <p>{t("Saved places and arrival alerts. No location history.", "Saxlanmış yerlər və gəliş bildirişləri. Məkan tarixçəsi yoxdur.", "Сохранённые места и уведомления о прибытии. Без истории.")}</p></div>
            <div className="pr-tile-art phone crop"><AppShot src="parent-map" alt={t("The family map", "Ailə xəritəsi", "Семейная карта")} /></div>
          </article>
          <article className="pr-tile peach">
            <div className="pr-tile-copy"><h3>{t("Chat that works during every lock.", "Hər kilid zamanı işləyən söhbət.", "Чат, который работает при любой блокировке.")}</h3>
              <p>{t("Family groups and quick messages like “On my way”.", "Ailə qrupları və “Yoldayam” kimi tez mesajlar.", "Семейные группы и быстрые сообщения вроде «Я в пути».")}</p></div>
            <div className="pr-tile-art phone crop"><AppShot src="parent-chat" alt={t("Family chats", "Ailə söhbətləri", "Семейные чаты")} /></div>
          </article>
          <article className="pr-tile wide rules sun">
            <div className="pr-tile-copy"><h3>{t("Rules in plain words.", "Sadə dildə qaydalar.", "Правила простыми словами.")}</h3>
              <p>{t("Days, hours, people and places. Start from a template, pause everything with Holiday mode.", "Günlər, saatlar, insanlar və yerlər. Şablondan başlayın, Tətil rejimi ilə hamısını dayandırın.", "Дни, часы, люди и места. Начните с шаблона или поставьте всё на паузу режимом «Каникулы».")}</p></div>
            <div className="pr-tile-art phone crop side"><AppShot src="parent-rules" alt={t("Family rules", "Ailə qaydaları", "Правила семьи")} /></div>
          </article>
          <article className="pr-tile mint">
            <div className="pr-tile-copy"><h3>{t("Kids ask, kindly.", "Uşaqlar nəzakətlə soruşur.", "Дети просят вежливо.")}</h3>
              <p>{t("Pick the time, add a short note, send.", "Vaxtı seçin, qısa qeyd yazın, göndərin.", "Выберите время, добавьте записку, отправьте.")}</p></div>
            <div className="pr-tile-art phone crop"><AppShot src="child-ask" alt={t("A child asks for more time", "Uşaq əlavə vaxt istəyir", "Ребёнок просит ещё времени")} /></div>
          </article>
          <article className="pr-tile wide dark">
            <div className="pr-tile-copy"><h3>{t("Every class at a glance.", "Hər sinif bir baxışda.", "Каждый класс с одного взгляда.")}</h3>
              <p>{t("The admin panel for schools: who is locked, who left the zone, what needs an answer.", "Məktəblər üçün idarə paneli: kim kilidlidir, kim zonadan çıxıb, nəyə cavab lazımdır.", "Панель для школ: кто заблокирован, кто вышел из зоны, что ждёт ответа.")}</p></div>
            <div className="pr-tile-art mac"><div className="pr-mac"><PanelWindow /></div></div>
          </article>
        </div>
        <p className="pr-table-note plain">{t("Example screens and data.", "Nümunə ekranlar və məlumat.", "Примеры экранов и данных.")}</p>
      </div>
    </section>
  );
}

/** One status language for home, school and work: a calm list, the mascot as a small status icon. */
export function ProStatus() {
  const t = useT();
  const rows: { mood: Mood; who: string; where: string; word: string; detail: string }[] = [
    { mood: "blocked", who: t("Aysel's iPhone", "Ayselin iPhone-u", "iPhone Айсель"), where: t("Family", "Ailə", "Семья"),
      word: t("Blocked", "Bağlı", "Заблокирован"), detail: t("Homework · until 18:00", "Dərs · 18:00-dək", "Уроки · до 18:00") },
    { mood: "supervised", who: t("Class 9B · 28 phones", "9B sinfi · 28 telefon", "Класс 9B · 28 телефонов"), where: t("School", "Məktəb", "Школа"),
      word: t("Supervised", "Nəzarətdə", "Под присмотром"), detail: t("Break · lesson 4 at 10:35", "Fasilə · 4-cü dərs 10:35-də", "Перемена · 4-й урок в 10:35") },
    { mood: "open", who: t("Rauf · North site", "Rauf · Şimal obyekti", "Рауф · Северный объект"), where: t("Work", "İş", "Работа"),
      word: t("Open", "Açıq", "Открыт"), detail: t("Lunch break · back at 13:15", "Nahar fasiləsi · 13:15-də qayıdır", "Обед · вернётся в 13:15") },
    { mood: "offline", who: t("Murad's iPad", "Muradın iPad-i", "iPad Мурада"), where: t("Family", "Ailə", "Семья"),
      word: t("Offline", "Oflayn", "Не в сети"), detail: t("Last seen 2 h ago · rules still run", "2 saat əvvəl görünüb · qaydalar işləyir", "Был в сети 2 ч назад · правила работают") },
  ];
  return (
    <section className="pr-sec" id="status-at-a-glance">
      <div className="mx-wrap pr-split">
        <div>
          <span className="pr-eyebrow">{t("At a glance", "Bir baxışda", "С одного взгляда")}</span>
          <h2 className="pr-h2">{t("One status for every phone.", "Hər telefon üçün bir status.", "Один статус для каждого телефона.")}</h2>
          <p className="pr-sub">{t("Parents, teachers and site leads read the same four states, in the app, on the Lock Screen and in the admin panel.",
            "Valideynlər, müəllimlər və obyekt rəhbərləri eyni dörd vəziyyəti görür: tətbiqdə, kilid ekranında və idarə panelində.",
            "Родители, учителя и руководители объектов видят одни и те же четыре состояния: в приложении, на экране блокировки и в панели.")}</p>
        </div>
        <div className="pr-table" role="table" aria-label={t("Example phones and their status", "Nümunə telefonlar və onların statusu", "Пример телефонов и их статусов")}>
          {rows.map((r) => (
            <div key={r.who} className="pr-tr" role="row">
              <span className="pr-face" role="cell"><Mascot mood={r.mood} size={30} lively={false} /></span>
              <span className="pr-who" role="cell"><b>{r.who}</b><small>{r.where}</small></span>
              <span className="pr-chip" data-mood={r.mood} role="cell"><i />{r.word}</span>
              <span className="pr-detail" role="cell">{r.detail}</span>
            </div>
          ))}
          <p className="pr-table-note">{t("Example data.", "Nümunə məlumat.", "Пример данных.")}</p>
        </div>
      </div>
    </section>
  );
}

/** Three places, one product. */
export function ProPlaces() {
  const t = useT();
  const cards: { id: Who; ic: string; title: string; lead: string; points: string[]; to: string; go: string; tag?: string }[] = [
    { id: "family", ic: "users", title: t("Families", "Ailələr", "Семьи"), to: "/families", go: t("For families", "Ailələr üçün", "Для семей"),
      lead: t("Homework, dinner and bedtime, from wherever you are.", "Dərs, şam yeməyi və yuxu, harada olmağınızdan asılı olmayaraq.", "Уроки, ужин и сон, где бы вы ни были."),
      points: [t("Children ask for more time, parents answer", "Uşaq vaxt istəyir, valideyn cavab verir", "Дети просят время, родители отвечают"),
        t("Arrival alerts for saved places", "Saxlanmış yerlərə gəliş bildirişləri", "Уведомления о прибытии в сохранённые места"),
        t("Two parents, one family", "İki valideyn, bir ailə", "Два родителя, одна семья")] },
    { id: "school", ic: "book", title: t("Schools", "Məktəblər", "Школы"), to: "/education", go: t("For schools", "Məktəblər üçün", "Для школ"),
      lead: t("Lessons without phones, run by the timetable.", "Cədvəllə idarə olunan telefonsuz dərslər.", "Уроки без телефонов по расписанию."),
      points: [t("Class lists, early leave and attendance", "Sinif siyahıları, erkən çıxış və davamiyyət", "Списки классов, ранний уход и посещаемость"),
        t("Private staff–student chats", "Müəllim–şagird şəxsi söhbətləri", "Личные чаты сотрудников и учеников"),
        t("Families can link a child's school account", "Ailələr uşağın məktəb hesabını bağlaya bilər", "Семья может привязать школьный аккаунт ребёнка")] },
    { id: "work", ic: "shield", title: t("Companies", "Şirkətlər", "Компании"), to: "/industrial", go: t("For companies", "Şirkətlər üçün", "Для компаний"), tag: t("Coming soon", "Tezliklə", "Скоро"),
      lead: t("Focused shifts and safe zones on site.", "Obyektdə diqqətli növbələr və təhlükəsiz zonalar.", "Сосредоточенные смены и безопасные зоны на объекте."),
      points: [t("Rules by shift, place and role", "Növbə, yer və rola görə qaydalar", "Правила по смене, месту и роли"),
        t("Work apps and radios stay open", "İş tətbiqləri və ratsiyalar açıq qalır", "Рабочие приложения и рации открыты"),
        t("A daily summary for site leads", "Obyekt rəhbərləri üçün gündəlik xülasə", "Ежедневная сводка для руководителей")] },
  ];
  return (
    <section className="pr-sec tint" id="places">
      <div className="mx-wrap">
        <span className="pr-eyebrow center">{t("One product, three places", "Bir məhsul, üç yer", "Один продукт, три места")}</span>
        <h2 className="pr-h2 center">{t("Home, school and work, on one set of rules.", "Ev, məktəb və iş: bir qaydalar toplusu ilə.", "Дом, школа и работа на одних правилах.")}</h2>
        <div className="pr-cards">
          {cards.map((c) => (
            <article key={c.id} className="pr-card" data-who={c.id}>
              <div className="pr-card-top"><span className="pr-ic"><Ico n={c.ic} s={18} w={2.2} /></span>{c.tag && <span className="pr-tag">{c.tag}</span>}</div>
              <h3>{c.title}</h3>
              <p>{c.lead}</p>
              <ul>{c.points.map((p) => <li key={p}><Ico n="check" s={14} w={2.6} />{p}</li>)}</ul>
              <Link to={c.to} className="pr-link">{c.go}<Ico n="arrow" s={15} /></Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProSteps() {
  const t = useT();
  const steps: [string, string, string][] = [
    ["users", t("Create your space", "Məkanınızı yaradın", "Создайте пространство"),
      t("A family, a school or a team. A second admin joins with a QR code.", "Ailə, məktəb və ya komanda. İkinci admin QR kodla qoşulur.", "Семья, школа или команда. Второй администратор подключается по QR-коду.")],
    ["device", t("Add the phones", "Telefonları əlavə edin", "Добавьте телефоны"),
      t("Scan a QR code on each phone and allow access. Children need no account.", "Hər telefonda QR kodu skan edin və icazə verin. Uşaqlara hesab lazım deyil.", "Отсканируйте QR-код на каждом телефоне и разрешите доступ. Детям аккаунт не нужен.")],
    ["clock", t("Set the rules", "Qaydaları qurun", "Задайте правила"),
      t("Times, days, places and people. Start from a template.", "Vaxt, gün, yer və insanlar. Şablondan başlayın.", "Время, дни, места и люди. Начните с шаблона.")],
    ["check", t("It runs on its own", "Özü işləyir", "Дальше всё само"),
      t("Phones rest and open on time. Requests arrive as a notification.", "Telefonlar vaxtında dincəlir və açılır. Sorğular bildiriş kimi gəlir.", "Телефоны отдыхают и открываются вовремя. Запросы приходят уведомлением.")],
  ];
  return (
    <section className="pr-sec" id="steps">
      <div className="mx-wrap">
        <span className="pr-eyebrow">{t("How it works", "Necə işləyir", "Как это работает")}</span>
        <h2 className="pr-h2">{t("Set it up once. It runs every day.", "Bir dəfə qurun. Hər gün işləyir.", "Настройте один раз. Работает каждый день.")}</h2>
        <ol className="pr-steps">
          {steps.map(([ic, h, p], n) => (
            <li key={h}><span className="pr-num">{String(n + 1).padStart(2, "0")}</span><span className="pr-ic"><Ico n={ic} s={18} w={2.2} /></span><h3>{h}</h3><p>{p}</p></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
