/* Extra phone pictures for the website's School and Workplace lines, built from the same blocks as src/site/mocks.tsx.
   School screens follow the student and staff screens in ios/ (Home with lesson lock, Daily check, Early leave, Today).
   The workplace screen is a CONCEPT (TopGuard Work is not built) and says so in its label. Example data only.
   Every word goes through t(en, az, ru), using the app's own terms (ios/scripts/l10n). */
import type { CSSProperties } from "react";
import { Avatar, Ico, Phone, TimerCard, type Tone } from "../site/mocks";
import { useScene } from "../site/live";
import { useT } from "../site/i18n";

type T = ReturnType<typeof useT>;
const tv = (tone: Tone) => ({ "--t": `var(--fk-${tone})`, "--t-edge": `var(--fk-${tone}-edge)`, "--t-text": `var(--fk-${tone}-text)`,
  "--t-soft": `var(--fk-${tone}-soft)`, "--t-line": `var(--fk-${tone}-line)` }) as CSSProperties;

function Tabs({ items, active }: { items: [string, string][]; active: number }) {
  return (
    <div className="m-tabs">
      {items.map(([label, icon], i) => (
        <span key={icon + i} className={"m-tab" + (i === active ? " on" : "")}><Ico n={icon} s={15} /><small>{label}</small></span>
      ))}
    </div>
  );
}
const studentTabs = (t: T): [string, string][] => [[t("Home", "Ev", "Дом"), "home"], [t("Notices", "Bildirişlər", "Уведомления"), "bell"], [t("Profile", "Profil", "Профиль"), "user"]];
const staffTabs = (t: T): [string, string][] => [[t("Today", "Bu gün", "Сегодня"), "home"], [t("Students", "Şagirdlər", "Ученики"), "users"], [t("Leave", "Çıxış", "Уход"), "nav"], [t("More", "Daha çox", "Ещё"), "menu"]];
const childTabs = (t: T): [string, string][] => [[t("Home", "Ev", "Дом"), "home"], [t("Today", "Bu gün", "Сегодня"), "calendar"], [t("Map", "Xəritə", "Карта"), "map"],
  [t("Ask", "İstə", "Запрос"), "help"], [t("Chat", "Çat", "Чат"), "chat"], [t("Me", "Mən", "Я"), "user"]];

function Row({ i, t, a, b, pill }: { i: string; t: Tone; a: string; b: string; pill?: string }) {
  return (
    <div className="m-feed" style={tv(t)}><span className="m-tile sm"><Ico n={i} s={14} /></span>
      <div className="m-grow"><b>{a}</b><small>{b}</small></div>{pill && <span className="m-pill">{pill}</span>}</div>
  );
}

/** Student: lesson lock running inside the school zone. */
export function StudentLesson() {
  const t = useT();
  return (
    <Phone label={t("Example: a student's Home screen during lessons", "Nümunə: dərs zamanı şagirdin Ev ekranı", "Пример: экран «Дом» у ученика во время уроков")}>
      <div className="m-head">
        <Avatar name="Murad" tone="school" size={36} />
        <div className="m-grow"><b className="m-h">{t("Hi, Murad", "Salam, Murad", "Привет, Мурад")}</b><small>{t("School No. 20 · 9B", "20 nömrəli məktəb · 9B", "Школа № 20 · 9Б")}</small></div>
        <span className="m-sos">SOS</span>
      </div>
      <TimerCard tone="school" icon="book" title={t("Lessons · Locked", "Dərslər · Kilidli", "Уроки · Заблокировано")} sub={t("In the school zone · apps open at 15:00", "Məktəb ərazisində · tətbiqlər 15:00-da açılır", "На территории школы · приложения откроются в 15:00")} time="2:14:30" done={4} />
      <div className="m-card m-apps">
        <small className="m-label">{t("School apps stay open", "Məktəb tətbiqləri açıq qalır", "Школьные приложения открыты")}</small>
        <div className="m-app-row">
          {([[t("Phone", "Telefon", "Телефон"), "phone", "#34C759"], ["Classroom", "book", "#1E8E3E"], ["Desmos", "plus", "#2B6CB0"], [t("Maps", "Xəritələr", "Карты"), "map", "#5AC8A8"]] as [string, string, string][]).map(([n, i, c]) => (
            <span key={i}><b style={{ background: c }}><Ico n={i} s={14} w={2.4} /></b><small>{n}</small></span>
          ))}
        </div>
      </div>
      <small className="m-label">{t("Today", "Bu gün", "Сегодня")}</small>
      <Row i="check" t="places" a={t("Daily check done", "Gündəlik yoxlama edildi", "Ежедневная проверка пройдена")} b={t("07:52 · nothing to do", "07:52 · heç nə etmək lazım deyil", "07:52 · ничего делать не нужно")} />
      <Row i="clock" t="school" a={t("Break", "Tənəffüs", "Перемена")} b={t("10:15–10:35 · apps open", "10:15–10:35 · tətbiqlər açıqdır", "10:15–10:35 · приложения открыты")} />
      <Tabs items={studentTabs(t)} active={0} />
    </Phone>
  );
}

/** Student: an early-leave pass shown at the gate. */
export function StudentEarlyLeave() {
  const t = useT();
  return (
    <Phone label={t("Example: a student's early-leave pass", "Nümunə: şagirdin erkən çıxış icazəsi", "Пример: пропуск ученика на ранний уход")}>
      <div className="m-head">
        <Avatar name="Murad" tone="school" size={36} />
        <div className="m-grow"><b className="m-h">{t("Early leave", "Erkən çıxış", "Ранний уход")}</b><small>{t("Approved by Ms. Hüseynova", "Təsdiqlədi: Hüseynova xanım", "Одобрила: г-жа Гусейнова")}</small></div>
      </div>
      <div className="m-card" style={{ ...tv("school"), textAlign: "center", padding: "18px 12px" }}>
        <small className="m-label" style={{ margin: 0 }}>{t("Show this code at the gate", "Bu kodu darvazada göstərin", "Покажите этот код на проходной")}</small>
        <span className="m-clock xl" style={{ display: "block", letterSpacing: ".12em", margin: "8px 0 4px", color: "var(--fk-text)" }}>4 8 2 6</span>
        <small>{t("Valid until 12:55 · Dentist appointment", "12:55-dək etibarlıdır · Diş həkimi", "Действует до 12:55 · Визит к стоматологу")}</small>
      </div>
      <small className="m-label">{t("What happens next", "Sonra nə olur", "Что дальше")}</small>
      <Row i="nav" t="school" a={t("Security checks the code", "Mühafizə kodu yoxlayır", "Охрана проверяет код")} b={t("You leave the school zone", "Məktəb ərazisindən çıxırsınız", "Вы выходите с территории школы")} />
      <Row i="unlock" t="places" a={t("Apps open when you leave", "Çıxanda tətbiqlər açılır", "Приложения откроются, когда вы выйдете")} b={t("No violation is recorded", "Pozuntu yazılmır", "Нарушение не записывается")} />
      <Row i="laptop" t="brand" a={t("Staff see it on Early leave", "Əməkdaşlar bunu Erkən çıxış bölməsində görür", "Сотрудники видят это в «Раннем уходе»")} b={t("With the reason and the time", "Səbəb və vaxtla birlikdə", "С причиной и временем")} />
      <Tabs items={studentTabs(t)} active={0} />
    </Phone>
  );
}

/** Staff: the Today screen in the staff role. */
export function StaffToday() {
  const t = useT();
  return (
    <Phone label={t("Example: a school staff member's Today screen", "Nümunə: məktəb əməkdaşının Bu gün ekranı", "Пример: экран «Сегодня» у сотрудника школы")}>
      <div className="m-head">
        <Avatar name="Leyla" tone="school" size={36} />
        <div className="m-grow"><b className="m-h">{t("Today", "Bu gün", "Сегодня")}</b><small>{t("Leyla Hüseynova · homeroom 9B", "Leyla Hüseynova · 9B sinif rəhbəri", "Лейла Гусейнова · классный руководитель 9Б")}</small></div>
        <span className="m-bell"><Ico n="bell" s={15} /><i>3</i></span>
      </div>
      <div className="m-card" style={tv("school")}>
        <div className="m-row"><span className="m-tile"><Ico n="users" s={17} /></span>
          <div className="m-grow"><b>{t("9B · Lesson 3", "9B · 3-cü dərs", "9Б · 3-й урок")}</b><small className="m-tone-text">{t("26 of 28 phones locked", "28 telefondan 26-sı kilidlidir", "Заблокировано 26 из 28 телефонов")}</small></div><span className="m-pill">{t("Live", "Canlı", "Онлайн")}</span></div>
      </div>
      <small className="m-label">{t("Needs you", "Sizi gözləyir", "Ждёт вас")}</small>
      <Row i="nav" t="meals" a={t("Early leave: Murad", "Erkən çıxış: Murad", "Ранний уход: Мурад")} b={t("Dentist · 12:40", "Diş həkimi · 12:40", "Стоматолог · 12:40")} pill={t("Review", "Bax", "Посмотреть")} />
      <Row i="device" t="brand" a={t("New phone: Aysel", "Yeni telefon: Aysel", "Новый телефон: Айсель")} b={t("Approve with the 6-digit code", "6 rəqəmli kodla təsdiqləyin", "Подтвердите 6-значным кодом")} pill={t("Code", "Kod", "Код")} />
      <Row i="sos" t="danger" a={t("Out of zone: Kamran", "Zonadan kənarda: Kamran", "Вне зоны: Камран")} b={t("15 min to come back · 11:02", "Qayıtmaq üçün 15 dəq · 11:02", "15 мин, чтобы вернуться · 11:02")} />
      <small className="m-label">{t("Attendance", "Davamiyyət", "Посещаемость")}</small>
      <Row i="check" t="places" a={t("Lesson 3 marked", "3-cü dərs qeyd olundu", "3-й урок отмечен")} b={t("27 present · 1 late", "27 iştirak edir · 1 gecikib", "27 присутствуют · 1 опоздал")} />
      <Tabs items={staffTabs(t)} active={0} />
    </Phone>
  );
}

/** Workplace: CONCEPT of a site shift (not built). */
export function WorkShiftConcept() {
  const t = useT();
  return (
    <Phone label={t("Coming soon: a worker's phone during a site shift", "Tezliklə: obyektdə növbə zamanı işçinin telefonu", "Скоро: телефон работника во время смены на объекте")}>
      <div className="m-head">
        <Avatar name="Rauf" tone="meals" size={36} />
        <div className="m-grow"><b className="m-h">{t("North Tower site", "Şimal Qülləsi obyekti", "Объект «Северная башня»")}</b><small>{t("Coming soon · TopGuard Work", "Tezliklə · TopGuard Work", "Скоро · TopGuard Work")}</small></div>
        <span className="m-sos">SOS</span>
      </div>
      <TimerCard tone="meals" icon="shield" title={t("On shift · Locked", "Növbədə · Kilidli", "На смене · Заблокировано")} sub={t("Inside the site · until 17:30", "Obyektin içində · 17:30-dək", "На объекте · до 17:30")} time="3:42:10" done={5} pill={t("Coming soon", "Tezliklə", "Скоро")} />
      <div className="m-card m-apps">
        <small className="m-label">{t("Work apps stay open", "İş tətbiqləri açıq qalır", "Рабочие приложения открыты")}</small>
        <div className="m-app-row">
          {([[t("Phone", "Telefon", "Телефон"), "phone", "#34C759"], [t("Radio", "Ratsiya", "Рация"), "megaphone", "#C2410C"], [t("Permits", "İcazələr", "Допуски"), "book", "#1F6FAD"], [t("Maps", "Xəritələr", "Карты"), "map", "#5AC8A8"]] as [string, string, string][]).map(([n, i, c]) => (
            <span key={i}><b style={{ background: c }}><Ico n={i} s={14} w={2.4} /></b><small>{n}</small></span>
          ))}
        </div>
      </div>
      <small className="m-label">{t("Today", "Bu gün", "Сегодня")}</small>
      <Row i="clock" t="places" a={t("Lunch in the cabin", "Kabinədə nahar", "Обед в бытовке")} b={t("12:30–13:15 · apps open", "12:30–13:15 · tətbiqlər açıqdır", "12:30–13:15 · приложения открыты")} />
      <Row i="nav" t="meals" a={t("Crane zone", "Kran zonası", "Зона крана")} b={t("Phones stay locked near the crane", "Kranın yanında telefonlar kilidli qalır", "Возле крана телефоны заблокированы")} />
      <Tabs items={[[t("Shift", "Növbə", "Смена"), "home"], [t("Team", "Komanda", "Команда"), "users"], [t("Me", "Mən", "Я"), "user"]]} active={0} />
    </Phone>
  );
}

/** The school admin panel, drawn flat (matches the real panel's Today page and sidebar items). */
export function PanelWindow() {
  const t = useT();
  const side = [t("Today", "Bu gün", "Сегодня"), t("Classes", "Siniflər", "Классы"), t("Students", "Şagirdlər", "Ученики"), t("Attendance", "Davamiyyət", "Посещаемость"),
    t("Early leave", "Erkən çıxış", "Ранний уход"), t("Approvals", "Təsdiqlər", "Подтверждения"), t("Violations", "Pozuntular", "Нарушения"), t("Notices", "Bildirişlər", "Уведомления"),
    t("Staff", "Əməkdaşlar", "Сотрудники"), t("Schedule", "Cədvəl", "Расписание")];
  const school = t("School No. 20", "20 nömrəli məktəb", "Школа № 20");
  return (
    <div className="mx-window" role="img" aria-label={t("Example: the school admin panel's Today page", "Nümunə: məktəb idarə panelinin Bu gün səhifəsi", "Пример: страница «Сегодня» в панели управления школы")}>
      <div className="mx-window-bar"><i /><i /><i /><span>TopGuard · {school} · {side[0]}</span></div>
      <div className="mx-window-body">
        <div className="mx-window-side" aria-hidden="true">
          <b>{school}</b>
          {side.map((x, i) => <span key={i} className={i === 0 ? "on" : ""}>{x}</span>)}
        </div>
        <div className="mx-window-main">
          <h4>{t("Thursday, lesson 3", "Cümə axşamı, 3-cü dərs", "Четверг, 3-й урок")}</h4>
          <div className="mx-kpis">
            <div><b>612</b><small>{t("phones locked", "telefon kilidli", "телефонов заблокировано")}</small></div>
            <div><b>9</b><small>{t("outside the zone", "zonadan kənarda", "вне зоны")}</small></div>
            <div><b>3</b><small>{t("early leave today", "bu gün erkən çıxış", "ранний уход сегодня")}</small></div>
            <div><b>2</b><small>{t("phones to approve", "təsdiq gözləyən telefon", "телефона ждут подтверждения")}</small></div>
          </div>
          <div className="mx-rows">
            <div><span>{t("9B · Lesson 3", "9B · 3-cü dərs", "9Б · 3-й урок")}</span><span>26 / 28</span><em className="ok">{t("In zone", "Zonada", "В зоне")}</em></div>
            <div><span>Kamran Məmmədov</span><span>11:02</span><em className="warn">{t("Out of zone", "Zonadan kənarda", "Вне зоны")}</em></div>
            <div><span>Aysel Quliyeva</span><span>{t("Battery 3%", "Batareya 3%", "Батарея 3%")}</span><em className="off">{t("No signal", "Siqnal yoxdur", "Нет сигнала")}</em></div>
            <div><span>Murad Məmmədov</span><span>12:40</span><em className="ok">{t("Leave approved", "Çıxış təsdiqləndi", "Уход одобрен")}</em></div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The TopGuard Live Activity as it sits on the Lock Screen, drawn to float inside a photograph (example data). */
export function LiveCard() {
  const t = useT();
  const sc = useScene();
  return (
    <div>
      <div className="mx-la" role="img" aria-label={t("Example: TopGuard's Lock Screen card. Family time counting down to 20:00, calls work.", "Nümunə: TopGuard-ın kilid ekranı kartı. Ailə vaxtı 20:00-a qədər geri sayır, zənglər işləyir.", "Пример: карточка TopGuard на экране блокировки. Семейное время до 20:00, звонки работают.")}>
        <div className="mx-la-top">
          <span className="mx-la-ring"><span><Ico n="users" s={14} w={2.4} /></span></span>
          <div><small>{t("TopGuard family", "TopGuard ailə", "TopGuard семья")}</small><b>{t("Family time", "Ailə vaxtı", "Семейное время")}</b></div>
          <span className="pill">{t("Apps paused", "Tətbiqlər dayandırılıb", "Приложения на паузе")}</span>
        </div>
        <div className="mx-la-time"><strong>{sc.leftText}</strong><span>{t("left", "qalıb", "осталось")}<br />{t("ends 20:00", "20:00-da bitir", "до 20:00")}</span></div>
        <div className="mx-la-bar"><i style={{ width: `${Math.round(sc.remaining * 100)}%` }} /></div>
        <div className="mx-la-foot"><span>{t("3 of 3 phones resting", "3 telefondan 3-ü dincəlir", "Отдыхают 3 из 3 телефонов")}</span><span>{t("Calls work", "Zənglər işləyir", "Звонки работают")}</span></div>
      </div>
      <p className="mx-scene-note">{t("On every phone at the table", "Masadakı hər telefonda", "На каждом телефоне за столом")}</p>
    </div>
  );
}

/** A locked iPhone where only Phone, Messages and SOS stay lit (the "calls always ring" promise). Example. */
export function LockedHome({ label }: { label?: string }) {
  const t = useT();
  const apps = Array.from({ length: 16 }, (_, i) => i);
  const sc = useScene();
  const lit: Record<number, [string, string, string]> = { 12: [t("Phone", "Telefon", "Телефон"), "phone", "#34C759"], 13: [t("Messages", "Mesajlar", "Сообщения"), "chat", "#30B0FF"], 15: ["SOS", "sos", "#D93A49"] };
  return (
    <Phone className="m-full" label={label ?? t("A locked iPhone: every app is paused except Phone, Messages and Emergency SOS", "Kilidli iPhone: Telefon, Mesajlar və təcili SOS-dan başqa bütün tətbiqlər dayandırılıb", "Заблокированный iPhone: на паузе всё, кроме Телефона, Сообщений и экстренного SOS")} dark>
      <div className="lh">
        <div className="lh-time">{sc.clock}</div>
        <div className="lh-note"><Ico n="lock" s={12} w={2.6} />{t("Dinner · until 20:00", "Şam yeməyi · 20:00-dək", "Ужин · до 20:00")}</div>
        <div className="lh-grid">
          {apps.map((i) => lit[i]
            ? <span key={i} className="on"><b style={{ background: lit[i][2] }}><Ico n={lit[i][1]} s={20} w={2.3} /></b><small>{lit[i][0]}</small></span>
            : <span key={i}><b /><small>&nbsp;</small></span>)}
        </div>
      </div>
    </Phone>
  );
}

export type AskState = "locked" | "asked" | "approved" | "declined";
/** Aysel's phone in the ask-and-approve demo. `left` is the 10-minute countdown after approval (seconds). */
export function AyselPhone({ state, left = 600 }: { state: AskState; left?: number }) {
  const t = useT();
  const mm = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
  const what = state === "approved" ? t("extra time approved", "əlavə vaxt təsdiqləndi", "дополнительное время одобрено")
    : state === "asked" ? t("waiting for Mum", "anadan cavab gözləyir", "ждёт ответа мамы") : t("Dinner rule on", "Şam yeməyi qaydası işləyir", "действует правило «Ужин»");
  return (
    <Phone label={`${t("Example: Aysel's phone", "Nümunə: Ayselin telefonu", "Пример: телефон Айсель")}, ${what}`}>
      <div className="m-head">
        <Avatar name="Aysel" tone="meals" size={36} />
        <div className="m-grow"><b className="m-h">{t("Hi, Aysel", "Salam, Aysel", "Привет, Айсель")}</b><small>{state === "approved" ? t("Mum said yes", "Ana razılaşdı", "Мама разрешила") : t("Dinner with the family", "Ailə ilə şam yeməyi", "Ужин с семьёй")}</small></div>
        <span className="m-sos">SOS</span>
      </div>
      {state === "approved"
        ? <TimerCard tone="places" icon="unlock" title={t("Extra time from Mum", "Anadan əlavə vaxt", "Дополнительное время от мамы")} sub={t("Apps open · then Dinner again", "Tətbiqlər açıqdır · sonra yenə Şam yeməyi", "Приложения открыты · потом снова Ужин")} time={mm} done={Math.ceil((left / 600) * 10)} pill={t("+10 min", "+10 dəq", "+10 мин")} live={false} />
        : <TimerCard tone="meals" icon="meals" title={t("Dinner · Locked", "Şam yeməyi · Kilidli", "Ужин · Заблокировано")} sub={t("Apps open at 20:00", "Tətbiqlər 20:00-da açılır", "Приложения откроются в 20:00")} time="48:12" done={5} />}
      <div className="m-card m-apps">
        <small className="m-label">{t("Open during locks", "Kilid zamanı açıq", "Открыты при блокировке")}</small>
        <div className="m-app-row">
          {([[t("Phone", "Telefon", "Телефон"), "phone", "#34C759"], [t("Messages", "Mesajlar", "Сообщения"), "chat", "#30B0FF"], [t("Maps", "Xəritələr", "Карты"), "map", "#5AC8A8"], [t("Calc", "Kalkulyator", "Калькулятор"), "plus", "#8E8E93"]] as [string, string, string][]).map(([n, i, c]) => (
            <span key={i}><b style={{ background: c }}><Ico n={i} s={14} w={2.4} /></b><small>{n}</small></span>
          ))}
        </div>
      </div>
      {state === "asked" && <div className="m-card" style={tv("meals")}><div className="m-row"><span className="m-tile sm"><Ico n="clock" s={14} /></span><div className="m-grow"><b>{t("Asked Mum for 10 minutes", "Anadan 10 dəqiqə istədi", "Попросила у мамы 10 минут")}</b><small>{t("“I'm finishing my maths homework”", "«Riyaziyyat tapşırığımı bitirirəm»", "«Доделываю домашку по математике»")}</small></div></div></div>}
      {state === "declined" && <div className="m-card" style={tv("danger")}><div className="m-row"><span className="m-tile sm"><Ico n="x" s={14} /></span><div className="m-grow"><b>{t("Mum said not now", "Ana «indi yox» dedi", "Мама сказала «не сейчас»")}</b><small>{t("Apps open at 20:00", "Tətbiqlər 20:00-da açılır", "Приложения откроются в 20:00")}</small></div></div></div>}
      {state === "locked" && <span className="m-btn wide" style={tv("brand")}><Ico n="clock" s={14} w={2.5} /> {t("Ask for 10 more minutes", "Daha 10 dəqiqə istə", "Попросить ещё 10 минут")}</span>}
      <Tabs items={childTabs(t)} active={0} />
    </Phone>
  );
}
