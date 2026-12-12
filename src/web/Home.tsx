import { Fragment, useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChildLocked, Ico, LockScreenPhone, ParentHome } from "../site/mocks";
import { useT } from "../site/i18n";
import { AyselPhone, LockedHome, StaffToday, StudentLesson, WorkShiftConcept, type AskState } from "./screens";
import { Faq, Fk, MxLayout, StoreButtons } from "./Layout";
import { Compare, DashboardPeek, Functions, StatusList } from "./blocks";
import { DuskHomework, ParentPanel } from "./day";
import { EveningStrip, FourFaces, MascotHero, PeachBand, SetupSteps } from "./mascot";
import "./showroom.css";
import { ProCloser, ProHero, ProPlaces, ProStatus, ProSteps } from "./pro";
import { MixAlwaysOpen, MixPrivacy, MixSteps } from "./mix";

/* Home, "Showroom" direction (2026-12-05). The owner's references: Apple product pages (centred hero, product as the hero,
   white tiles), Samsung (bold type, black pill buttons, tabbed product switcher), LockedIn (warm stone ground, child and
   parent side by side, privacy split), SOCAR (plain facts, a transparent status list, AZ first),
   and the TopGuard app itself (its font, colours and screens). The app is shown as a 3D phone render built in CSS.
   AZ / RU / EN. Example family and data. */

function useDemo() {
  const [state, setState] = useState<AskState>("locked");
  const [left, setLeft] = useState(600);
  useEffect(() => {
    if (state !== "approved") return;
    const id = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [state]);
  return { state, left, ask: () => setState("asked"), answer: (ok: boolean) => { setLeft(600); setState(ok ? "approved" : "declined"); }, reset: () => { setState("locked"); setLeft(600); } };
}

/** Opens the hero phones out of their tilt as the page scrolls (off with reduced motion). */
function useTilt() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => el.style.setProperty("--p", Math.min(1, Math.max(0, window.scrollY / 600)).toFixed(3)));
    };
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  return ref;
}

type Lane = "family" | "school" | "work" | "invest";

export function MxHome() {
  const t = useT();
  const d = useDemo();
  const tilt = useTilt();
  const [lane, setLane] = useState<Lane>("family");

  const lanes: { id: Lane; name: string; status: string; tone: string; title: string; text: string; points: string[]; to: string; cta: string; phones: ReactElement[] }[] = [
    { id: "family", name: t("Family", "Ailə", "Семья"), status: t("Available now", "İndi mövcuddur", "Уже доступно"), tone: "#F0483E",
      title: t("Dinner, homework and bedtime, without the arguments.", "Şam yeməyi, dərs və yuxu vaxtı, mübahisəsiz.", "Ужин, уроки и сон без споров."),
      text: t("Parents set the rules once. Each child's phone follows them, shows when the lock ends, and lets them ask for more time.", "Valideynlər qaydaları bir dəfə qurur. Hər uşağın telefonu onlara əməl edir, kilidin nə vaxt bitdiyini göstərir və əlavə vaxt istəməyə imkan verir.", "Родители задают правила один раз. Телефон каждого ребёнка их выполняет, показывает, когда закончится блокировка, и даёт попросить ещё времени."),
      points: [t("Rules by place and time", "Yerə və vaxta görə qaydalar", "Правила по месту и времени"), t("Family time for everyone at once", "Hamı üçün birdən ailə vaxtı", "Семейное время для всех сразу"), t("Family map, chat and inbox", "Ailə xəritəsi, çat və gələnlər", "Семейная карта, чат и входящие")],
      to: "/families", cta: t("Explore Family", "Ailə üçün", "Для семьи"), phones: [<ParentHome key="a" />, <ChildLocked key="b" />] },
    { id: "school", name: t("Education", "Təhsil", "Образование"), status: t("Available now", "İndi mövcuddur", "Уже доступно"), tone: "#333333",
      title: t("Lessons without phones, inside the school zone.", "Məktəb ərazisində telefonsuz dərslər.", "Уроки без телефонов на территории школы."),
      text: t("The timetable locks students' phones during lessons. Staff approve phones and early leave from one panel.", "Cədvəl dərs vaxtı şagird telefonlarını kilidləyir. İşçilər telefonları və erkən çıxışı bir paneldən təsdiqləyir.", "Расписание блокирует телефоны учеников на уроках. Сотрудники подтверждают телефоны и ранний уход из одной панели."),
      points: [t("Lesson locks from the timetable", "Cədvəldən dərs kilidləri", "Блокировки по расписанию"), t("Phone approval and early leave", "Telefon təsdiqi və erkən çıxış", "Подтверждение телефонов и ранний уход"), t("Admin panel for staff", "İşçilər üçün idarə paneli", "Панель для сотрудников")],
      to: "/education", cta: t("Explore Education", "Təhsil üçün", "Для образования"), phones: [<StaffToday key="a" />, <StudentLesson key="b" />] },
    { id: "work", name: t("Companies", "Şirkətlər", "Компании"), status: t("Coming soon", "Tezliklə", "Скоро"), tone: "#B8B0A3",
      title: t("Focus on sites, wards and secure floors, by shift.", "Ərazilərdə, palatalarda və mühafizəli zonalarda növbə ilə fokus.", "Фокус на объектах, в отделениях и защищённых зонах по сменам."),
      text: t("The same rules engine, applied to shifts and places at work. Coming soon.", "Eyni qaydalar mexanizmi, iş növbələrinə və yerlərinə tətbiq olunur. Tezliklə.", "Тот же механизм правил для смен и рабочих мест. Скоро."),
      points: [t("Rules by site and shift", "Ərazi və növbəyə görə qaydalar", "Правила по объекту и смене"), t("Calls and SOS stay open", "Zənglər və SOS açıq qalır", "Звонки и SOS работают"), t("Planned after schools", "Məktəblərdən sonra", "После школ")],
      to: "/industrial", cta: t("Explore Industrial", "Sənaye üçün", "Для промышленности"), phones: [<WorkShiftConcept key="a" />] },
    { id: "invest", name: t("Investors", "İnvestorlar", "Инвесторам"), status: t("Open to talk", "Danışmağa açığıq", "Открыты к разговору"), tone: "#2FA86A",
      title: t("One app. Three markets. Families first.", "Bir tətbiq. Üç bazar. Əvvəlcə ailələr.", "Одно приложение. Три рынка. Сначала семьи."),
      text: t("What is built, what is live, and the order we are going in.", "Nə hazırdır, nə işləyir və hansı ardıcıllıqla gedirik.", "Что готово, что работает и в каком порядке мы движемся."),
      points: [t("On iPhone and Android", "iPhone və Android-də", "На iPhone и Android"), t("Server and notifications live", "Server və bildirişlər işləyir", "Сервер и уведомления работают"), t("School features built", "Məktəb funksiyaları hazırdır", "Школьные функции готовы")],
      to: "/investors", cta: t("For investors", "İnvestorlar üçün", "Для инвесторов"), phones: [<LockScreenPhone key="a" />] },
  ];
  const cur = lanes.find((l) => l.id === lane)!;

  const S = {
    hero: (<>
        {/* 1. Hero: centred, the product is the picture */}
        <section className="sr-hero">
          <div className="mx-wrap sr-hero-copy">
            <p className="sr-name">TopGuard</p>
            <h1>{t("Focus has a place.", "Fokusun öz yeri var.", "У фокуса есть место.")}</h1>
            <p className="sr-lead">{t("TopGuard pauses distracting apps at home, in class and at work, by place, time and role. Calls, family messages and SOS stay open.",
              "TopGuard evdə, dərsdə və işdə diqqəti yayındıran tətbiqləri yerə, vaxta və rola görə dayandırır. Zənglər, ailə mesajları və SOS həmişə açıq qalır.",
              "TopGuard приостанавливает отвлекающие приложения дома, на уроках и на работе — по месту, времени и роли. Звонки, семейные сообщения и SOS всегда работают.")}</p>
            <div className="sr-actions">
              <a href="#download" className="sr-btn">{t("Get the app", "Tətbiqi əldə edin", "Получить приложение")}</a>
              <Link to="/investors#contact" className="sr-btn line">{t("Book a meeting", "Görüş təyin et", "Назначить встречу")}</Link>
            </div>
          </div>
          <div className="sr-stage" ref={tilt}>
            <Fk>
              <div className="sr-render">
                <div className="sr-ph left"><ParentHome /></div>
                <div className="sr-ph right"><LockedHome /></div>
                <div className="sr-ph mid"><ChildLocked /></div>
              </div>
            </Fk>
            <div className="sr-float a" aria-hidden="true"><span className="sr-ic" style={{ background: "#F0483E" }}><Ico n="meals" s={15} w={2.4} /></span><span><b>Dinner</b><small>19:00–20:00 · {t("Home", "Ev", "Дом")}</small></span></div>
            <div className="sr-float b" aria-hidden="true"><span className="sr-ic" style={{ background: "#34C759" }}><Ico n="phone" s={15} w={2.4} /></span><span><b>{t("Calls still ring", "Zənglər gəlir", "Звонки проходят")}</b><small>{t("During every lock", "Hər kilid zamanı", "При любой блокировке")}</small></span></div>
          </div>
        </section>
    </>),
    facts: (<>
        {/* 2. Plain facts (SOCAR-style figures, all true today) */}
        <section className="sr-facts" aria-label={t("TopGuard in short", "Qısaca TopGuard", "Коротко о TopGuard")}>
          <div className="mx-wrap sr-facts-row">
            <div><b>{t("During locks", "Kilid zamanı", "При блокировке")}</b><span>{t("Calls, family messages and SOS stay open", "Zənglər, ailə mesajları və SOS açıqdır", "Звонки, сообщения семье и SOS открыты")}</span></div>
            <div><b className="mx-num">50 m – 2 km</b><span>{t("Place radius for a rule", "Qayda üçün yer radiusu", "Радиус места для правила")}</span></div>
            <div><b>{t("Offline", "İnternetsiz", "Офлайн")}</b><span>{t("Rules keep running on the phone", "Qaydalar telefonda işləməyə davam edir", "Правила продолжают работать на телефоне")}</span></div>
            <div><b className="mx-num">AZ · RU · EN</b><span>{t("This website, in three languages", "Bu sayt, üç dildə", "Этот сайт на трёх языках")}</span></div>
          </div>
        </section>
    </>),
    lanes: (<>
        {/* 3. Samsung-style switcher: one app, four lanes */}
        <section className="sr-sec" id="for">
          <div className="mx-wrap">
            <h2 className="sr-h2 center">{t("One app. Every place focus matters.", "Bir tətbiq. Fokusun vacib olduğu hər yer.", "Одно приложение. Везде, где важен фокус.")}</h2>
            <div className="sr-tabs" role="tablist" aria-label={t("Who it is for", "Kim üçündür", "Для кого")}>
              {lanes.map((l) => (
                <button key={l.id} type="button" role="tab" id={`tab-${l.id}`} aria-controls="lane-panel" aria-selected={lane === l.id} onClick={() => setLane(l.id)}>{l.name}</button>
              ))}
            </div>
            <div className="sr-lane" role="tabpanel" id="lane-panel" aria-labelledby={`tab-${lane}`} key={lane}>
              <div className="sr-lane-copy">
                <span className="sr-chip"><i style={{ background: cur.tone }} />{cur.status}</span>
                <h3>{cur.title}</h3>
                <p>{cur.text}</p>
                <ul>{cur.points.map((p) => <li key={p}><Ico n="check" s={16} w={2.6} />{p}</li>)}</ul>
                <Link to={cur.to} className="sr-btn">{cur.cta}<Ico n="arrow" s={16} /></Link>
              </div>
              <div className={"sr-lane-art n" + cur.phones.length}><Fk>{cur.phones}</Fk></div>
            </div>
          </div>
        </section>
    </>),
    demo: (<>
        {/* 4. Side by side: the child's phone and the parent's answer (working demo) */}
        <section className="sr-sec dark" id="try">
          <div className="mx-wrap sr-duo">
            <div className="sr-duo-copy">
              <h2 className="sr-h2">{t("Kids ask. Parents decide.", "Uşaq soruşur. Valideyn qərar verir.", "Дети просят. Родители решают.")}</h2>
              <p className="sr-sub">{t("It's dinner, so Aysel's apps rest until 20:00. Ask for more time as Aysel, then answer as her mum.",
                "Şam yeməyidir, Aysel-in tətbiqləri 20:00-dək dincəlir. Aysel kimi əlavə vaxt istəyin, sonra anası kimi cavab verin.",
                "Сейчас ужин, приложения Айсель отдыхают до 20:00. Попросите время как Айсель, а потом ответьте как мама.")}</p>
              <div className="sr-parent" role="status" aria-live="polite">
                <small>{t("Nərmin's phone", "Nərminin telefonu", "Телефон Нармин")}</small>
                {d.state === "locked" && <>
                  <p>{t("No requests right now.", "Hazırda sorğu yoxdur.", "Запросов пока нет.")}</p>
                  <button type="button" className="sr-btn light" onClick={d.ask}><Ico n="clock" s={16} w={2.4} />{t("Ask as Aysel: 10 more minutes", "Aysel kimi istə: 10 dəqiqə", "Попросить как Айсель: 10 минут")}</button>
                </>}
                {d.state === "asked" && <>
                  <p><b>{t("Aysel asks for 10 minutes", "Aysel 10 dəqiqə istəyir", "Айсель просит 10 минут")}</b><br />{t("“I'm finishing my maths homework.”", "“Riyaziyyat tapşırığımı bitirirəm.”", "«Доделываю математику».")}</p>
                  <div className="sr-row">
                    <button type="button" className="sr-btn line light" onClick={() => d.answer(false)}>{t("Not now", "İndi yox", "Не сейчас")}</button>
                    <button type="button" className="sr-btn light" onClick={() => d.answer(true)}>{t("Approve", "Təsdiq et", "Разрешить")}</button>
                  </div>
                </>}
                {(d.state === "approved" || d.state === "declined") && <>
                  <p>{d.state === "approved"
                    ? t("Approved. Aysel has 10 minutes, then Dinner continues.", "Təsdiqləndi. Aysel-in 10 dəqiqəsi var, sonra şam yeməyi davam edir.", "Разрешено. У Айсель 10 минут, потом ужин продолжается.")
                    : t("Aysel's phone keeps resting until 20:00. She can still call.", "Aysel-in telefonu 20:00-dək dincəlir. Zəng edə bilər.", "Телефон Айсель отдыхает до 20:00. Позвонить она может.")}</p>
                  <button type="button" className="sr-link" onClick={d.reset}>{t("Try again", "Yenidən sına", "Ещё раз")}</button>
                </>}
              </div>
            </div>
            <div className="sr-duo-phone"><Fk><div key={d.state} className="mx-phone-swap"><AyselPhone state={d.state} left={d.left} /></div></Fk></div>
          </div>
        </section>
    </>),
    funcs: (<>
        {/* 5. What organisations get (functions) */}
        <section className="sr-sec" id="how">
          <div className="mx-wrap">
            <h2 className="sr-h2 center">{t("Less policing. More focus.", "Daha az nəzarət. Daha çox fokus.", "Меньше надзора. Больше фокуса.")}</h2>
            <p className="sr-sub center-x">{t("What TopGuard takes off your hands, at home, in school and at work.", "TopGuard evdə, məktəbdə və işdə sizin yerinizə nə edir.", "Что TopGuard берёт на себя дома, в школе и на работе.")}</p>
            <Functions />
            <div className="sr-more"><Link to="/how-it-works" className="sr-btn line">{t("How it works", "Necə işləyir", "Как это работает")}<Ico n="arrow" s={16} /></Link></div>
          </div>
        </section>
    </>),
    dash: (<>
        {/* 5b. A peek at the dashboard */}
        <section className="sr-sec dark" id="dashboard">
          <div className="mx-wrap">
            <h2 className="sr-h2 center">{t("See every phone at a glance.", "Hər telefonu bir baxışda görün.", "Все телефоны — с одного взгляда.")}</h2>
            <p className="sr-sub center-x">{t("The admin panel shows who is locked, who is outside the zone, and what needs an answer. Example school and data.", "İdarə paneli kimin kilidli, kimin zonadan kənar olduğunu və nəyə cavab lazım olduğunu göstərir. Nümunə məktəb və məlumat.", "Панель показывает, кто заблокирован, кто вне зоны и что ждёт ответа. Пример школы и данных.")}</p>
            <DashboardPeek />
          </div>
        </section>
    </>),
    privacy: (<>
        {/* 6. Privacy split (LockedIn) */}
        <section className="sr-sec stone">
          <div className="mx-wrap">
            <h2 className="sr-h2">{t("Calm, not punitive. Open, not spying.", "Sakit, cəzasız. Açıq, izləmədən.", "Спокойно, без наказаний. Открыто, без слежки.")}</h2>
            <div className="sr-split">
              <div><h3>{t("For parents", "Valideynlər üçün", "Для родителей")}</h3><ul>
                <li><Ico n="check" s={16} w={2.6} />{t("Set rules once; phones follow them on their own", "Qaydaları bir dəfə qurun; telefonlar özü əməl edir", "Задайте правила один раз — телефоны выполняют их сами")}</li>
                <li><Ico n="check" s={16} w={2.6} />{t("Answer requests from anywhere", "Sorğulara istənilən yerdən cavab verin", "Отвечайте на запросы откуда угодно")}</li>
                <li><Ico n="check" s={16} w={2.6} />{t("See where each phone is now, nothing more", "Hər telefonun indi harada olduğunu görün, artıq heç nə", "Видно, где телефон сейчас, и ничего больше")}</li></ul></div>
              <div><h3>{t("For children", "Uşaqlar üçün", "Для детей")}</h3><ul>
                <li><Ico n="check" s={16} w={2.6} />{t("Calls, family messages and SOS keep working", "Zənglər, ailə mesajları və SOS işləyir", "Звонки, сообщения семье и SOS работают")}</li>
                <li><Ico n="check" s={16} w={2.6} />{t("Every lock shows when it ends", "Hər kilid nə vaxt bitdiyini göstərir", "Каждая блокировка показывает, когда закончится")}</li>
                <li><Ico n="check" s={16} w={2.6} />{t("Their phone says when the family can see the map", "Telefon ailənin xəritəni gördüyünü bildirir", "Телефон сообщает, что семья видит карту")}</li></ul></div>
            </div>
            <div className="sr-more"><Link to="/security" className="sr-btn line">{t("Security and privacy", "Təhlükəsizlik və məxfilik", "Безопасность и приватность")}<Ico n="arrow" s={16} /></Link></div>
          </div>
        </section>
    </>),
    compare: (<>
        {/* 7. Compared with the alternatives */}
        <section className="sr-sec" id="compare">
          <div className="mx-wrap">
            <h2 className="sr-h2 center">{t("Better than a pouch or a locker.", "Kisədən və şkafdan yaxşı.", "Лучше чехла или шкафчика.")}</h2>
            <p className="sr-sub center-x">{t("The phone stays with its owner, calls keep working, and nobody has to stand at the door.", "Telefon sahibində qalır, zənglər işləyir və heç kim qapıda dayanmalı deyil.", "Телефон остаётся у владельца, звонки работают, и никому не нужно стоять у двери.")}</p>
            <Compare />
          </div>
        </section>
    </>),
    status: (<>
        {/* 7b. Where we are (SOCAR-style transparency) */}
        <section className="sr-sec stone" id="status">
          <div className="mx-wrap sr-status-wrap">
            <div>
              <h2 className="sr-h2">{t("Where TopGuard is today.", "TopGuard bu gün haradadır.", "Где TopGuard сегодня.")}</h2>
              <p className="sr-sub">{t("No launch dates we can't keep. This is the honest state of each part.", "Saxlaya bilməyəcəyimiz tarixlər yoxdur. Hər hissənin dürüst vəziyyəti budur.", "Никаких дат, которые мы не сдержим. Вот честное состояние каждой части.")}</p>
            </div>
            <StatusList />
          </div>
        </section>
    </>),
    faq: (<>
        {/* 8. Questions */}
        <section className="sr-sec" id="faq">
          <div className="mx-wrap sr-narrow">
            <h2 className="sr-h2 center">{t("Questions people ask first.", "İlk verilən suallar.", "Частые вопросы.")}</h2>
            <Faq items={[
              [t("Can my child still call me during a lock?", "Kilid zamanı uşağım mənə zəng edə bilərmi?", "Сможет ли ребёнок позвонить мне во время блокировки?"),
                t("Yes. Phone calls, Messages to family and Emergency SOS stay open, whatever rule is running.", "Bəli. Hansı qayda işləsə də, telefon zəngləri, ailəyə mesajlar və təcili SOS açıq qalır.", "Да. Звонки, сообщения семье и экстренный SOS работают, какое бы правило ни действовало.")],
              [t("Can my child ask for more time?", "Uşağım əlavə vaxt istəyə bilərmi?", "Может ли ребёнок попросить больше времени?"),
                t("Yes. Children tap Ask for time and choose the whole phone, a few minutes or one app, with a reason. Parents answer from their own phone.", "Bəli. Uşaq «Vaxt istə» düyməsinə toxunur, bütün telefonu, bir neçə dəqiqəni və ya bir tətbiqi seçir və səbəbini yazır. Valideynlər öz telefonlarından cavab verir.", "Да. Ребёнок нажимает «Попросить время», выбирает весь телефон, несколько минут или одно приложение и пишет причину. Родители отвечают со своего телефона.")],
              [t("Can parents see where we have been?", "Valideynlər harada olduğumuzu görə bilərmi?", "Видят ли родители, где мы были?"),
                t("No. The family map shows each phone's latest position only, inside the family. No history is kept.", "Xeyr. Ailə xəritəsi yalnız hər telefonun son mövqeyini, yalnız ailə daxilində göstərir. Tarixçə saxlanmır.", "Нет. Семейная карта показывает только последнее местоположение каждого телефона и только внутри семьи. История не хранится.")],
              [t("Can a child turn it off?", "Uşaq bunu söndürə bilərmi?", "Может ли ребёнок это отключить?"),
                t("During a family lock a phone can't leave the family, and leaving the family needs a parent's OK. If TopGuard is removed from a phone, or a phone goes quiet for a day, the parents get a notification.", "Ailə kilidi zamanı telefon ailədən çıxa bilməz, ailədən çıxmaq üçün isə valideynin icazəsi lazımdır. TopGuard telefondan silinərsə və ya telefon bir gün əlaqəyə çıxmazsa, valideynlərə bildiriş gəlir.", "Во время семейной блокировки телефон не может выйти из семьи, а для выхода из семьи нужно согласие родителя. Если TopGuard удалят с телефона или телефон сутки не выходит на связь, родители получат уведомление.")],
              [t("Does TopGuard read messages?", "TopGuard mesajları oxuyurmu?", "Читает ли TopGuard сообщения?"),
                t("No. TopGuard pauses apps and never sees what is inside them. The family chat stays inside your family.", "Xeyr. TopGuard tətbiqləri dayandırır, amma onların içində nə olduğunu heç vaxt görmür. Ailə söhbəti yalnız ailənizin daxilində qalır.", "Нет. TopGuard ставит приложения на паузу и никогда не видит, что внутри них. Семейный чат остаётся внутри семьи.")],
              [t("Can both parents manage the family?", "Hər iki valideyn ailəni idarə edə bilərmi?", "Могут ли оба родителя управлять семьёй?"),
                t("Yes. A second parent joins by scanning a QR code on the first parent's phone. Both parents can set rules and answer requests.", "Bəli. İkinci valideyn birinci valideynin telefonundakı QR kodu skan edərək qoşulur. Hər iki valideyn qaydalar qura və sorğulara cavab verə bilər.", "Да. Второй родитель присоединяется, отсканировав QR-код на телефоне первого. Оба родителя могут задавать правила и отвечать на запросы.")],
              [t("Which phones does it work on?", "Hansı telefonlarda işləyir?", "На каких телефонах работает?"),
                t("iPhone and Android. TopGuard is coming to the App Store and Google Play.", "iPhone və Android. TopGuard tezliklə App Store və Google Play-də olacaq.", "iPhone и Android. TopGuard скоро появится в App Store и Google Play.")],
              [t("How much does it cost?", "Bu neçəyə başa gəlir?", "Сколько это стоит?"),
                t("The family app is free to use today, with every feature and every phone in your family. Schools can book a meeting to get started.", "Ailə tətbiqi hazırda pulsuzdur: bütün funksiyalar və ailənizdəki bütün telefonlar daxildir. Məktəblər başlamaq üçün görüş təyin edə bilər.", "Семейное приложение сейчас бесплатно: все функции и все телефоны в семье. Школы могут записаться на встречу, чтобы начать.")],
              
            ]} />
          </div>
        </section>
    </>),
    invite: (<>
        {/* 9. Invite */}
        <section className="sr-sec dark sr-cta" id="download">
          <div className="mx-wrap sr-narrow center">
            <h2 className="sr-h2">{t("Bring TopGuard to your family, school or team.", "TopGuard-ı ailənizə, məktəbinizə və ya komandanıza gətirin.", "TopGuard для вашей семьи, школы или команды.")}</h2>
            <p className="sr-sub">{t("TopGuard is coming to iPhone and Android. Setting up a family takes a few minutes.", "TopGuard tezliklə iPhone və Android-də olacaq. Ailəni qurmaq bir neçə dəqiqə çəkir.", "TopGuard скоро появится на iPhone и Android. Настройка семьи занимает несколько минут.")}</p>
            <StoreButtons className="center" />
            <p className="sr-small">{t("A school, company or investor?", "Məktəb, şirkət və ya investor?", "Школа, компания или инвестор?")} <Link to="/contact#meeting">{t("Book a meeting", "Görüş təyin edin", "Записаться на встречу")}</Link></p>
          </div>
        </section>
    </>),
  };
  const actions = (<>
    <a href="#download" className="sr-btn">{t("Get the app", "Tətbiqi əldə edin", "Получить приложение")}</a>
    <Link to="/investors#contact" className="sr-btn line">{t("Book a meeting", "Görüş təyin et", "Назначить встречу")}</Link>
  </>);
  const scenes = [
    { id: "top", sky: "morning" as const, h1: true, label: t("Morning", "Səhər", "Утро"),
      title: t("Focus has a time.", "Fokusun öz vaxtı var.", "У фокуса есть время."),
      text: t("TopGuard pauses distracting apps by place, time and role. Calls, family messages and SOS stay open.", "TopGuard diqqəti yayındıran tətbiqləri yerə, vaxta və rola görə dayandırır. Zənglər, ailə mesajları və SOS açıq qalır.", "TopGuard приостанавливает отвлекающие приложения по месту, времени и роли. Звонки, сообщения семье и SOS работают."),
      extra: <div className="dk-actions">{actions}</div>, art: <Fk><ParentHome /></Fk> },
    { id: "school", sky: "school" as const, label: t("Education", "Təhsil", "Образование"),
      title: t("Lessons without phones.", "Telefonsuz dərslər.", "Уроки без телефонов."),
      text: t("The timetable locks phones inside the school zone. No pouches, no lockers, nobody at the door.", "Cədvəl məktəb ərazisində telefonları kilidləyir. Kisə yox, şkaf yox, qapıda heç kim yox.", "Расписание блокирует телефоны на территории школы. Без чехлов, шкафчиков и дежурных у двери."),
      extra: <div className="dk-actions"><Link to="/education" className="sr-btn">{t("Explore Education", "Təhsil üçün", "Для образования")}<Ico n="arrow" s={16} /></Link></div>, art: <Fk><StudentLesson /></Fk> },
    { id: "homework", sky: "afternoon" as const, label: t("Homework", "Ev tapşırığı", "Уроки"),
      title: t("Rules run on time, by themselves.", "Qaydalar vaxtında, özü işləyir.", "Правила работают сами, вовремя."),
      text: t("Dinner, bedtime, homework: pick the days, the hours and the people. From 50 m to 2 km. Every lock shows when it ends.", "Şam yeməyi, yuxu, dərs: günləri, saatları və insanları seçin. 50 m-dən 2 km-ə. Hər kilid sonunu göstərir.", "Ужин, сон, уроки: выберите дни, часы и людей. От 50 м до 2 км. Каждая блокировка показывает конец."),
      extra: <div className="dk-actions"><Link to="/families" className="sr-btn">{t("Explore Family", "Ailə üçün", "Для семьи")}<Ico n="arrow" s={16} /></Link></div>, art: <DuskHomework /> },
    { id: "try", sky: "evening" as const, label: t("Dinner", "Şam yeməyi", "Ужин"),
      title: t("Kids ask. Parents decide.", "Uşaq soruşur. Valideyn qərar verir.", "Дети просят. Родители решают."),
      text: t("Try it: ask for more time as Aysel, then answer as her mum.", "Sınayın: Aysel kimi əlavə vaxt istəyin, sonra anası kimi cavab verin.", "Попробуйте: попросите время как Айсель, затем ответьте как мама."),
      extra: <ParentPanel d={d} className="dk-panel" />, art: <Fk><div key={d.state} className="mx-phone-swap"><AyselPhone state={d.state} left={d.left} /></div></Fk> },
    { id: "night", sky: "night" as const, label: t("Bedtime", "Yuxu vaxtı", "Сон"),
      title: t("Phones sleep. Calls still ring.", "Telefonlar yatır. Zənglər gəlir.", "Телефоны спят. Звонки проходят."),
      text: t("Phone, Messages to family and Emergency SOS stay open during every lock. The map keeps no history.", "Telefon, ailəyə mesajlar və təcili SOS hər kilid zamanı açıqdır. Xəritə tarixçə saxlamır.", "Звонки, сообщения семье и экстренный SOS открыты при любой блокировке. Карта не хранит историю."),
      extra: <div className="dk-actions"><Link to="/security" className="sr-btn">{t("Security", "Təhlükəsizlik", "Безопасность")}<Ico n="arrow" s={16} /></Link></div>, art: <Fk><LockedHome /></Fk> },
  ];
  const chapters = scenes.slice(1).map(({ id, title, text, extra, art }) => ({ id, title, text, extra, art }));
  // Concept brand book home (2026-12-09): mascot hero, the four faces, the evening, setup, then the existing blocks.
  void chapters;
  // EA 2026-12-11 ("really childish, make it a mix for corporate, school and families"): one calm home for all three.
  void MascotHero; void FourFaces; void EveningStrip; void SetupSteps; void PeachBand;
  // EA 2026-12-11 "too long and boring for consumers": six short sections; the try-it demo is back.
  void ProStatus; void ProSteps;
  // EA 2026-12-12 "make the website look a mix of this and our version": the always-open strip, the three steps and the
  // privacy rows come from the morning redesign (mix.tsx); the rest is the tested site.
  const order: ReactNode[] = [<ProHero key="hero" />, <MixAlwaysOpen key="open" />, <MixSteps key="steps" />, <ProCloser key="closer" />, S.demo, <ProPlaces key="places" />, <MixPrivacy key="privacy" />, S.faq, S.invite];
  return (
    <MxLayout>
      <div className="sr">
        {order.map((n, i) => <Fragment key={i}>{n}</Fragment>)}
      </div>
    </MxLayout>
  );
}
