/* The school admin panel as a working demo, in the Studio Night look.
   Every sidebar page opens and every button does something to the example data; the clock is live
   (Lesson 3, 10:40–11:25, starting at 11:04:48 and running in real seconds). Example school and data only:
   nothing here talks to a server. Panel wording follows the real admin panel, in EN/AZ/RU like it (2026-12-11). */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Ico } from "../site/mocks";
import { useT } from "../site/i18n";
import { fmtLeft, nowElapsed, useElapsed } from "../site/live";
import "./school-dash.css";

type St = "locked" | "out" | "offline" | "new" | "declined";
type Student = { id: number; n: string; c: string; s: St; note?: string; notified?: boolean; unlockAt?: number; absent?: boolean };
type Leave = { id: number; who: string; c: string; at: string; why: string; s: "waiting" | "approved" | "declined" };
type Notice = { id: number; text: string; to: string; at: number; total: number; base?: number };

const PAGES = ["Today", "Students", "Classes", "Attendance", "Early leave", "Approvals", "Violations", "Notices", "Schedule", "Apps", "Staff", "Settings"] as const;
type Page = (typeof PAGES)[number];
const ICONS: Record<Page, string> = { Today: "home", Students: "users", Classes: "book", Attendance: "check", "Early leave": "clock", Approvals: "device",
  Violations: "sos", Notices: "megaphone", Schedule: "calendar", Apps: "inbox", Staff: "user", Settings: "settings" };

const CLASSES: [string, number][] = [["8C", 24], ["9B", 28], ["10A", 30], ["11B", 25]];
const SEED: Student[] = [
  { id: 1, n: "Kamran Məmmədov", c: "9B", s: "out", note: "Left the zone at 10:49" },
  { id: 2, n: "Aysel Quliyeva", c: "10A", s: "offline", note: "Battery 3%" },
  { id: 3, n: "Leyla Həsənova", c: "8C", s: "new", note: "New iPhone 15" },
  { id: 4, n: "Rauf Kərimov", c: "11B", s: "new", note: "Replaced phone" },
  { id: 5, n: "Nigar Rzayeva", c: "9B", s: "locked" },
  { id: 6, n: "Elvin Hüseynov", c: "10A", s: "locked" },
  { id: 7, n: "Səbinə Abbasova", c: "8C", s: "locked" },
  { id: 8, n: "Tural Babayev", c: "11B", s: "out", note: "Left the zone at 10:58" },
  { id: 9, n: "Günay İsmayılova", c: "10A", s: "locked", absent: true },
  { id: 10, n: "Orxan Nəsirov", c: "9B", s: "locked" },
  { id: 11, n: "Fidan Cəfərova", c: "11B", s: "locked" },
  { id: 12, n: "Ramil Sadıqov", c: "8C", s: "locked", absent: true },
];
const LESSONS: [string, string, string][] = [["1", "08:30", "09:15"], ["2", "09:25", "10:10"], ["Break", "10:10", "10:40"], ["3", "10:40", "11:25"],
  ["4", "11:35", "12:20"], ["Lunch", "12:20", "13:00"], ["5", "13:00", "13:45"], ["6", "13:55", "14:40"]];
const START = 11 * 3600 + 4 * 60 + 48, L3_START = 10 * 3600 + 40 * 60, L3_END = 11 * 3600 + 25 * 60;
const HIDDEN_OUT = 7, HIDDEN_OFF = 3, TOTAL = 640;
const sec = (hm: string) => { const [h, m] = hm.split(":").map(Number); return h * 3600 + m * 60; };
const hhmm = (s: number) => `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}`;

function Toggle({ on, set, label, locked }: { on: boolean; set: (v: boolean) => void; label: string; locked?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={locked} className={"sd-switch" + (on ? " on" : "")} onClick={() => set(!on)}>
      <i />
    </button>
  );
}
function Pill({ kind, children }: { kind: "amber" | "green" | "red" | "dim" | "blue"; children: ReactNode }) {
  return <em className={"sd-pill " + kind}>{children}</em>;
}

export function DashboardPeek() {
  const t = useT();
  /** Shows the example's fixed English words (page names, notes, roles, apps, reasons) in the chosen language. */
  const W = (x: string): string => {
    const m = /^Left the zone at (\d\d:\d\d)$/.exec(x);
    if (m) return t(x, `${m[1]}-da zonanı tərk edib`, `Покинул(а) зону в ${m[1]}`);
    const d: Record<string, string> = {
      Today: t("Today", "Bu gün", "Сегодня"), Students: t("Students", "Şagirdlər", "Ученики"), Classes: t("Classes", "Siniflər", "Классы"),
      Attendance: t("Attendance", "Davamiyyət", "Посещаемость"), "Early leave": t("Early leave", "Erkən çıxış", "Ранний уход"), Approvals: t("Approvals", "Təsdiqlər", "Подтверждения"),
      Violations: t("Violations", "Pozuntular", "Нарушения"), Notices: t("Notices", "Bildirişlər", "Уведомления"), Schedule: t("Schedule", "Cədvəl", "Расписание"),
      Apps: t("Apps", "Tətbiqlər", "Приложения"), Staff: t("Staff", "Əməkdaşlar", "Сотрудники"), Settings: t("Settings", "Parametrlər", "Настройки"),
      "Battery 3%": t("Battery 3%", "Batareya 3%", "Батарея 3%"), "New iPhone 15": t("New iPhone 15", "Yeni iPhone 15", "Новый iPhone 15"),
      "Replaced phone": t("Replaced phone", "Dəyişdirilmiş telefon", "Заменённый телефон"), "Pinging…": t("Pinging…", "Yoxlanılır…", "Проверяем…"), Declined: t("Declined", "Rədd edildi", "Отклонено"),
      "Whole school": t("Whole school", "Bütün məktəb", "Вся школа"), All: t("All", "Hamısı", "Все"),
      "Head teacher": t("Head teacher", "Direktor", "Директор"), IT: t("IT", "İT", "ИТ"), "9B form tutor": t("9B form tutor", "9B sinif rəhbəri", "Классный руководитель 9Б"),
      Teacher: t("Teacher", "Müəllim", "Учитель"), Admin: t("Admin", "Admin", "Админ"), Invited: t("Invited", "Dəvət olunub", "Приглашён"),
      Dentist: t("Dentist", "Diş həkimi", "Стоматолог"), Family: t("Family", "Ailə", "Семья"), Break: t("Break", "Tənəffüs", "Перемена"), Lunch: t("Lunch", "Nahar", "Обед"),
      Phone: t("Phone", "Telefon", "Телефон"), Messages: t("Messages", "Mesajlar", "Сообщения"), Maps: t("Maps", "Xəritələr", "Карты"), Calculator: t("Calculator", "Kalkulyator", "Калькулятор"),
      Dictionary: t("Dictionary", "Lüğət", "Словарь"), Camera: t("Camera", "Kamera", "Камера"),
    };
    return d[x] ?? x;
  };
  const lessonName = (n: string) => (isNaN(+n) ? W(n) : t(`Lesson ${n}`, `${n}-ci dərs`, `${n}-й урок`));
  const e = useElapsed();
  const now = L3_START + ((START - L3_START + e) % (L3_END - L3_START)); // loops inside Lesson 3
  const [page, setPage] = useState<Page>("Today");
  const [people, setPeople] = useState<Student[]>(SEED);
  const [leaves, setLeaves] = useState<Leave[]>([
    { id: 1, who: "Murad Əhmədov", c: "11B", at: "12:40", why: "Dentist", s: "waiting" },
    { id: 2, who: "Səbinə Abbasova", c: "8C", at: "13:00", why: "Family", s: "approved" },
  ]);
  const [notices, setNotices] = useState<Notice[]>([{ id: 1, text: "", to: "Whole school", at: -1, total: TOTAL, base: 598 }]);
  const [classOpen, setClassOpen] = useState<Record<string, number>>({});
  const [apps, setApps] = useState<Record<string, boolean>>({ Phone: true, Messages: true, Maps: false, Calculator: true, Dictionary: true, "Google Classroom": true, Camera: false });
  const [settings, setSettings] = useState({ zone: true, parents: true, breaks: true, sos: true, radius: 150 });
  const [lessonLock, setLessonLock] = useState<Record<string, boolean>>({});
  const [staff, setStaff] = useState<[string, string, string][]>([["Nərmin Məmmədova", "Head teacher", "Admin"], ["Kənan Orucov", "IT", "Admin"], ["Lalə Qasımova", "9B form tutor", "Teacher"]]);
  const [toast, setToast] = useState<string | null>(null);
  const [q, setQ] = useState(""), [cls, setCls] = useState("All");
  const [draft, setDraft] = useState(""), [to, setTo] = useState("Whole school");
  const [invite, setInvite] = useState("");
  const [leaveForm, setLeaveForm] = useState({ who: 5, at: "13:00", why: "" });
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)); };
  const say = (m: string) => { setToast(m); later(() => setToast((x) => (x === m ? null : x)), 2600); };
  const upd = (id: number, p: Partial<Student>) => setPeople((xs) => xs.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const first = (n: string) => n.split(" ")[0];

  // unlocks that ran out lock again
  useEffect(() => { setPeople((xs) => xs.some((x) => x.unlockAt && x.unlockAt <= e) ? xs.map((x) => (x.unlockAt && x.unlockAt <= e ? { ...x, unlockAt: undefined } : x)) : xs); }, [e]);
  useEffect(() => { setClassOpen((o) => Object.values(o).some((v) => v <= e) ? Object.fromEntries(Object.entries(o).filter(([, v]) => v > e)) : o); }, [e]);

  const out = people.filter((x) => x.s === "out"), off = people.filter((x) => x.s === "offline"), news = people.filter((x) => x.s === "new");
  const unlocked = people.filter((x) => x.unlockAt).length + Object.keys(classOpen).reduce((a, c) => a + (CLASSES.find((k) => k[0] === c)?.[1] ?? 0), 0);
  const kpi = {
    locked: TOTAL - HIDDEN_OUT - out.length - HIDDEN_OFF - off.length - news.length - 13 - unlocked,
    out: HIDDEN_OUT + out.length, off: HIDDEN_OFF + off.length, approve: news.length,
  };
  const leaveWaiting = leaves.filter((l) => l.s === "waiting").length;
  const badge: Partial<Record<Page, number>> = { Approvals: news.length, "Early leave": leaveWaiting, Violations: out.length };
  const classStats = CLASSES.map(([c, n]) => {
    const inList = people.filter((x) => x.c === c);
    const away = inList.filter((x) => x.s === "out" || x.s === "offline" || x.absent).length + (c === "9B" ? 1 : c === "11B" ? 2 : 0);
    return { c, n, here: n - away, open: classOpen[c] };
  });

  const notify = (x: Student) => { upd(x.id, { notified: true }); say(t(`${first(x.n)}'s parents got a message`, `${first(x.n)}: valideynlərə mesaj getdi`, `${first(x.n)}: родителям отправлено сообщение`)); };
  const ping = (x: Student) => { upd(x.id, { note: "Pinging…" }); later(() => { upd(x.id, { s: "locked", note: undefined }); say(t(`${first(x.n)}'s phone checked in and locked`, `${first(x.n)}: telefon qoşuldu və kilidləndi`, `${first(x.n)}: телефон на связи и заблокирован`)); }, 1600); };
  const approve = (x: Student, yes: boolean) => { upd(x.id, { s: yes ? "locked" : "declined", note: yes ? undefined : "Declined" }); say(yes ? t(`${first(x.n)}'s phone approved and locked for lessons`, `${first(x.n)}: telefon təsdiqləndi və dərslər üçün kilidləndi`, `${first(x.n)}: телефон подтверждён и заблокирован на уроки`)
    : t(`${first(x.n)}'s new phone declined`, `${first(x.n)}: yeni telefon rədd edildi`, `${first(x.n)}: новый телефон отклонён`)); };
  const resolve = (x: Student) => { upd(x.id, { s: "locked", note: undefined }); say(t(`${first(x.n)} is back in the zone`, `${first(x.n)} zonaya qayıtdı`, `${first(x.n)} снова в зоне`)); };
  const unlock = (x: Student) => { upd(x.id, { unlockAt: nowElapsed() + 600 }); say(t(`${first(x.n)}'s apps open for 10 minutes`, `${first(x.n)}: tətbiqlər 10 dəqiqəlik açıqdır`, `${first(x.n)}: приложения открыты на 10 минут`)); };
  const setLeave = (id: number, s: Leave["s"]) => { setLeaves((ls) => ls.map((l) => (l.id === id ? { ...l, s } : l))); say(s === "approved" ? t("Early leave approved; parents told", "Erkən çıxış təsdiqləndi; valideynlərə bildirildi", "Ранний уход одобрен; родители в курсе") : t("Early leave declined", "Erkən çıxış rədd edildi", "Ранний уход отклонён")); };

  const row = (x: Student, actions: ReactNode, right?: ReactNode) => (
    <div key={x.id} className="sd-row">
      <span className="sd-av" aria-hidden="true">{x.n[0]}</span>
      <div className="sd-grow"><b>{x.n} <small>· {x.c}</small></b><small>{x.note ? W(x.note) : t("Locked for Lesson 3", "3-cü dərs üçün kilidli", "Заблокировано на 3-й урок")}</small></div>
      {right}
      <div className="sd-acts">{actions}</div>
    </div>
  );
  const outFor = (x: Student) => {
    const m = /(\d\d):(\d\d)/.exec(x.note ?? ""); if (!m) return null;
    return Math.max(1, Math.floor((now - sec(`${m[1]}:${m[2]}`)) / 60));
  };

  const attention = [
    ...out.map((x) => row(x, x.notified
      ? <Pill kind="green">{t("Parents told", "Valideynlərə deyildi", "Родители в курсе")}</Pill>
      : <button type="button" className="sd-btn" onClick={() => notify(x)}>{t("Tell parents", "Valideynlərə de", "Сообщить родителям")}</button>, <Pill kind="amber">{t(`${outFor(x)} min out`, `${outFor(x)} dəq kənarda`, `${outFor(x)} мин вне зоны`)}</Pill>)),
    ...off.map((x) => row(x, <button type="button" className="sd-btn" onClick={() => ping(x)} disabled={x.note === "Pinging…"}>{x.note === "Pinging…" ? W("Pinging…") : t("Ping phone", "Telefonu yoxla", "Проверить телефон")}</button>, <Pill kind="dim">{t("Offline", "Oflayn", "Офлайн")}</Pill>)),
    ...news.map((x) => row(x, <><button type="button" className="sd-btn ghost" onClick={() => approve(x, false)}>{t("Decline", "Rədd et", "Отклонить")}</button><button type="button" className="sd-btn primary" onClick={() => approve(x, true)}>{t("Approve", "Təsdiqlə", "Одобрить")}</button></>)),
  ];

  const lessonLeft = L3_END - now;
  const views: Record<Page, () => ReactNode> = {
    Today: () => <>
      <div className="sd-kpis">
        <button type="button" onClick={() => setPage("Students")}><b>{kpi.locked}</b><small>{t("Phones locked", "Kilidli telefonlar", "Телефоны заблокированы")}</small></button>
        <button type="button" onClick={() => setPage("Violations")} className={kpi.out ? "warn" : ""}><b>{kpi.out}</b><small>{t("Outside the zone", "Zonadan kənarda", "Вне зоны")}</small></button>
        <button type="button" onClick={() => setPage("Students")}><b>{kpi.off}</b><small>{t("Offline", "Oflayn", "Офлайн")}</small></button>
        <button type="button" onClick={() => setPage("Approvals")} className={kpi.approve ? "ask" : ""}><b>{kpi.approve}</b><small>{t("Phones to approve", "Təsdiq gözləyən telefonlar", "Телефоны на подтверждение")}</small></button>
      </div>
      <div className="sd-cols">
        <section className="sd-card"><h5>{t("Needs attention", "Diqqət tələb edir", "Требует внимания")} <span>{attention.length}</span></h5>
          {attention.length ? attention : <p className="sd-empty"><Ico n="check" s={16} w={2.6} /> {t("All clear. Every phone is where it should be.", "Hər şey qaydasındadır. Hər telefon öz yerindədir.", "Всё в порядке. Каждый телефон на своём месте.")}</p>}
        </section>
        <section className="sd-card"><h5>{t("Classes now", "İndi siniflər", "Классы сейчас")}</h5>
          {classStats.map((k) => (
            <button type="button" key={k.c} className="sd-class" onClick={() => setPage("Classes")}>
              <b>{k.c}</b><span className="sd-bar"><i style={{ width: `${(k.here / k.n) * 100}%` }} /></span><span className="sd-n">{k.here}/{k.n}</span>
            </button>
          ))}
          <div className="sd-lesson"><small>{t("Lesson 3 ends in", "3-cü dərsin bitməsinə", "До конца 3-го урока")}</small><b className="sd-num">{fmtLeft(lessonLeft)}</b>
            <span className="sd-bar thin"><i style={{ width: `${((now - L3_START) / (L3_END - L3_START)) * 100}%` }} /></span></div>
        </section>
      </div>
    </>,
    Students: () => {
      const list = people.filter((x) => x.s !== "declined" && (cls === "All" || x.c === cls) && x.n.toLowerCase().includes(q.trim().toLowerCase()));
      return <>
        <div className="sd-tools">
          <div className="sd-search"><Ico n="search" s={14} /><input value={q} onChange={(ev) => setQ(ev.target.value)} placeholder={t("Search students", "Şagird axtar", "Поиск учеников")} aria-label={t("Search students", "Şagird axtar", "Поиск учеников")} /></div>
          <div className="sd-chips" role="group" aria-label={t("Class", "Sinif", "Класс")}>{["All", ...CLASSES.map((c) => c[0])].map((c) => <button type="button" key={c} aria-pressed={cls === c} onClick={() => setCls(c)}>{W(c)}</button>)}</div>
        </div>
        <section className="sd-card">
          {list.length ? list.map((x) => {
            const left = x.unlockAt ? x.unlockAt - e : 0;
            const st = x.unlockAt ? <Pill kind="green">{t("Open", "Açıq", "Открыто")} · {fmtLeft(left)}</Pill> : x.s === "out" ? <Pill kind="amber">{t("Out of zone", "Zonadan kənarda", "Вне зоны")}</Pill> : x.s === "offline" ? <Pill kind="dim">{t("Offline", "Oflayn", "Офлайн")}</Pill> : x.s === "new" ? <Pill kind="blue">{t("To approve", "Təsdiq gözləyir", "Ждёт подтверждения")}</Pill> : <Pill kind="amber">{t("Locked", "Kilidli", "Заблокировано")}</Pill>;
            return row(x, x.s === "locked" ? (x.unlockAt
              ? <button type="button" className="sd-btn ghost" onClick={() => { upd(x.id, { unlockAt: undefined }); say(t(`${first(x.n)} locked again`, `${first(x.n)} yenidən kilidləndi`, `${first(x.n)}: снова заблокировано`)); }}>{t("Lock again", "Yenidən kilidlə", "Заблокировать снова")}</button>
              : <button type="button" className="sd-btn" onClick={() => unlock(x)}>{t("Open 10 min", "10 dəq aç", "Открыть на 10 мин")}</button>) : null, st);
          }) : <p className="sd-empty">{t(`No student matches “${q}”.`, `«${q}» üzrə şagird tapılmadı.`, `Нет учеников по запросу «${q}».`)}</p>}
        </section>
      </>;
    },
    Classes: () => <div className="sd-grid">
      {classStats.map((k) => (
        <section key={k.c} className={"sd-card sd-classcard" + (k.open ? " open" : "")}>
          <h5>{k.c} <span>{k.here}/{k.n} {t("here", "burada", "здесь")}</span></h5>
          <p>{k.open ? <>{t("Apps open for group work", "Qrup işi üçün tətbiqlər açıqdır", "Приложения открыты для групповой работы")} · <b className="sd-num">{fmtLeft(k.open - e)}</b></> : t("Locked for Lesson 3", "3-cü dərs üçün kilidli", "Заблокировано на 3-й урок")}</p>
          {k.open
            ? <button type="button" className="sd-btn ghost" onClick={() => { setClassOpen((o) => { const n = { ...o }; delete n[k.c]; return n; }); say(t(`${k.c} locked again`, `${k.c} yenidən kilidləndi`, `${k.c}: снова заблокировано`)); }}>{t("Lock now", "İndi kilidlə", "Заблокировать")}</button>
            : <button type="button" className="sd-btn" onClick={() => { setClassOpen((o) => ({ ...o, [k.c]: nowElapsed() + 300 })); say(t(`${k.c}: apps open for 5 minutes`, `${k.c}: tətbiqlər 5 dəqiqəlik açıqdır`, `${k.c}: приложения открыты на 5 минут`)); }}>{t("Open 5 min for group work", "Qrup işi üçün 5 dəq aç", "Открыть на 5 мин для группы")}</button>}
        </section>
      ))}
    </div>,
    Attendance: () => <>
      <div className="sd-grid">{classStats.map((k) => <section key={k.c} className="sd-card sd-att"><h5>{k.c}</h5><b className="sd-num">{Math.round((k.here / k.n) * 100)}%</b><small>{t(`${k.here} of ${k.n} phones in the zone`, `${k.n} telefondan ${k.here}-i zonadadır`, `${k.here} из ${k.n} телефонов в зоне`)}</small></section>)}</div>
      <section className="sd-card"><h5>{t("Not in class", "Sinifdə deyil", "Не в классе")}</h5>
        {people.filter((x) => x.absent || x.s === "out").map((x) => row(x, x.absent
          ? <button type="button" className="sd-btn" onClick={() => { upd(x.id, { absent: false }); say(t(`${first(x.n)} marked present`, `${first(x.n)} iştirakçı kimi qeyd olundu`, `${first(x.n)}: отмечено присутствие`)); }}>{t("Mark present", "İştirak edir", "Отметить присутствие")}</button>
          : <Pill kind="amber">{t("Out of zone", "Zonadan kənarda", "Вне зоны")}</Pill>))}
        {!people.some((x) => x.absent || x.s === "out") && <p className="sd-empty"><Ico n="check" s={16} w={2.6} /> {t("Everyone is in class.", "Hamı sinifdədir.", "Все в классе.")}</p>}
      </section>
    </>,
    "Early leave": () => <>
      <section className="sd-card">
        {leaves.map((l) => (
          <div key={l.id} className="sd-row">
            <span className="sd-av" aria-hidden="true">{l.who[0]}</span>
            <div className="sd-grow"><b>{l.who} <small>· {l.c}</small></b><small>{t(`Leaves at ${l.at}`, `${l.at}-da çıxır`, `Уходит в ${l.at}`)} · {l.why ? W(l.why) : t("No reason given", "Səbəb göstərilməyib", "Причина не указана")}</small></div>
            <div className="sd-acts">{l.s === "waiting"
              ? <><button type="button" className="sd-btn ghost" onClick={() => setLeave(l.id, "declined")}>{t("Decline", "Rədd et", "Отклонить")}</button><button type="button" className="sd-btn primary" onClick={() => setLeave(l.id, "approved")}>{t("Approve", "Təsdiqlə", "Одобрить")}</button></>
              : <Pill kind={l.s === "approved" ? "green" : "dim"}>{l.s === "approved" ? t("Approved", "Təsdiqləndi", "Одобрено") : W("Declined")}</Pill>}</div>
          </div>
        ))}
      </section>
      <form className="sd-card sd-form" onSubmit={(ev) => {
        ev.preventDefault(); const p = people.find((x) => x.id === leaveForm.who)!;
        setLeaves((ls) => [...ls, { id: Date.now(), who: p.n, c: p.c, at: leaveForm.at, why: leaveForm.why.trim(), s: "approved" }]);
        setLeaveForm({ ...leaveForm, why: "" }); say(t(`Early leave added for ${first(p.n)}; the phone opens at ${leaveForm.at}`, `${first(p.n)} üçün erkən çıxış əlavə olundu; telefon ${leaveForm.at}-da açılır`, `Ранний уход для ${first(p.n)} добавлен; телефон откроется в ${leaveForm.at}`));
      }}>
        <h5>{t("Add early leave", "Erkən çıxış əlavə et", "Добавить ранний уход")}</h5>
        <div className="sd-fields">
          <select value={leaveForm.who} onChange={(ev) => setLeaveForm({ ...leaveForm, who: +ev.target.value })} aria-label={t("Student", "Şagird", "Ученик")}>{people.map((x) => <option key={x.id} value={x.id}>{x.n} · {x.c}</option>)}</select>
          <input type="time" value={leaveForm.at} onChange={(ev) => setLeaveForm({ ...leaveForm, at: ev.target.value })} aria-label={t("Time", "Vaxt", "Время")} />
          <input value={leaveForm.why} onChange={(ev) => setLeaveForm({ ...leaveForm, why: ev.target.value })} placeholder={t("Reason (optional)", "Səbəb (istəyə görə)", "Причина (необязательно)")} aria-label={t("Reason", "Səbəb", "Причина")} />
          <button type="submit" className="sd-btn primary">{t("Add", "Əlavə et", "Добавить")}</button>
        </div>
      </form>
    </>,
    Approvals: () => <section className="sd-card"><h5>{t("New phones", "Yeni telefonlar", "Новые телефоны")} <span>{news.length}</span></h5>
      {news.length ? news.map((x) => row(x, <><button type="button" className="sd-btn ghost" onClick={() => approve(x, false)}>{t("Decline", "Rədd et", "Отклонить")}</button><button type="button" className="sd-btn primary" onClick={() => approve(x, true)}>{t("Approve", "Təsdiqlə", "Одобрить")}</button></>))
        : <p className="sd-empty"><Ico n="check" s={16} w={2.6} /> {t("No phones waiting.", "Gözləyən telefon yoxdur.", "Нет телефонов в ожидании.")}</p>}
    </section>,
    Violations: () => <section className="sd-card"><h5>{t("Outside the zone during lessons", "Dərs zamanı zonadan kənarda", "Вне зоны во время уроков")} <span>{out.length}</span></h5>
      {out.length ? out.map((x) => row(x, <>{!x.notified && <button type="button" className="sd-btn ghost" onClick={() => notify(x)}>{t("Tell parents", "Valideynlərə de", "Сообщить родителям")}</button>}<button type="button" className="sd-btn primary" onClick={() => resolve(x)}>{t("Mark back", "Qayıdıb", "Вернулся")}</button></>, <Pill kind="amber">{t(`${outFor(x)} min`, `${outFor(x)} dəq`, `${outFor(x)} мин`)}</Pill>))
        : <p className="sd-empty"><Ico n="check" s={16} w={2.6} /> {t("Nobody is outside the zone.", "Zonadan kənarda heç kim yoxdur.", "Никого нет вне зоны.")}</p>}
    </section>,
    Notices: () => <>
      <form className="sd-card sd-form" onSubmit={(ev) => {
        ev.preventDefault(); if (!draft.trim()) return;
        const total = to === "Whole school" ? TOTAL : to === "Staff" ? staff.length : CLASSES.find((c) => c[0] === to)?.[1] ?? TOTAL;
        setNotices((ns) => [{ id: Date.now(), text: draft.trim(), to, at: nowElapsed(), total }, ...ns]); setDraft(""); say(to === "Whole school" ? t("Notice sent to the whole school", "Bildiriş bütün məktəbə göndərildi", "Уведомление отправлено всей школе") : t(`Notice sent to ${to}`, `Bildiriş göndərildi: ${W(to)}`, `Уведомление отправлено: ${W(to)}`));
      }}>
        <h5>{t("Send a notice", "Bildiriş göndər", "Отправить уведомление")}</h5>
        <textarea value={draft} onChange={(ev) => setDraft(ev.target.value)} placeholder={t("e.g. Buses leave 20 minutes late today.", "məs. Avtobuslar bu gün 20 dəqiqə gec gedir.", "напр. Автобусы сегодня уходят на 20 минут позже.")} rows={2} aria-label={t("Notice", "Bildiriş", "Уведомление")} maxLength={200} />
        <div className="sd-fields">
          <select value={to} onChange={(ev) => setTo(ev.target.value)} aria-label={t("Send to", "Kimə", "Кому")}>{["Whole school", ...CLASSES.map((c) => c[0]), "Staff"].map((x) => <option key={x} value={x}>{W(x)}</option>)}</select>
          <button type="submit" className="sd-btn primary" disabled={!draft.trim()}>{t("Send", "Göndər", "Отправить")}</button>
        </div>
      </form>
      <section className="sd-card">
        {notices.map((n) => {
          const read = n.base ?? Math.min(n.total, Math.floor(Math.max(0, e - n.at) * Math.max(1, n.total / 25)));
          return <div key={n.id} className="sd-row"><span className="sd-av"><Ico n="megaphone" s={14} /></span>
            <div className="sd-grow"><b>{n.id === 1 ? t("Fire drill at 12:00. Phones stay locked; SOS works.", "12:00-da yanğın təlimi. Telefonlar kilidli qalır; SOS işləyir.", "Учебная пожарная тревога в 12:00. Телефоны заблокированы; SOS работает.") : n.text}</b><small>{W(n.to)} · {t(`read by ${read} of ${n.total}`, `${n.total} nəfərdən ${read}-i oxudu`, `прочитали ${read} из ${n.total}`)}</small><span className="sd-bar thin"><i style={{ width: `${(read / n.total) * 100}%` }} /></span></div></div>;
        })}
      </section>
    </>,
    Schedule: () => <section className="sd-card">
      {LESSONS.map(([n, a, b]) => {
        const s = sec(a), en = sec(b), cur = now >= s && now < en, past = now >= en, brk = isNaN(+n);
        const lock = lessonLock[n] ?? !brk;
        return <div key={n} className={"sd-row sd-lessonrow" + (cur ? " now" : "") + (past ? " past" : "")}>
          <span className="sd-av">{brk ? <Ico n={n === "Lunch" ? "meals" : "sun"} s={14} /> : n}</span>
          <div className="sd-grow"><b>{lessonName(n)} <small>· {a}–{b}</small></b>
            {cur ? <><small>{t("Now", "İndi", "Сейчас")} · {fmtLeft(en - now)} {t("left", "qalıb", "осталось")}</small><span className="sd-bar thin"><i style={{ width: `${((now - s) / (en - s)) * 100}%` }} /></span></> : <small>{past ? t("Done", "Bitdi", "Прошёл") : t(`Starts ${a}`, `${a}-da başlayır`, `Начало в ${a}`)}</small>}</div>
          <span className="sd-tag">{lock ? t("Phones locked", "Telefonlar kilidli", "Телефоны заблокированы") : t("Phones open", "Telefonlar açıq", "Телефоны открыты")}</span>
          <Toggle on={lock} set={(v) => { setLessonLock((l) => ({ ...l, [n]: v })); say(`${lessonName(n)}: ${v ? t("phones locked", "telefonlar kilidli", "телефоны заблокированы") : t("phones open", "telefonlar açıq", "телефоны открыты")}`); }} label={`${t("Lock phones during", "Telefonları kilidlə:", "Блокировать телефоны:")} ${lessonName(n)}`} />
        </div>;
      })}
    </section>,
    Apps: () => <section className="sd-card"><h5>{t("Open during lessons", "Dərs zamanı açıq", "Открыто на уроках")}</h5>
      {Object.entries(apps).map(([a, on]) => <div key={a} className="sd-row"><span className="sd-av"><Ico n={a === "Phone" ? "phone" : a === "Messages" ? "chat" : a === "Maps" ? "map" : a === "Camera" ? "device" : a === "Calculator" ? "plus" : "book"} s={14} /></span>
        <div className="sd-grow"><b>{W(a)}</b><small>{a === "Phone" ? t("Calls always work", "Zənglər həmişə işləyir", "Звонки работают всегда") : on ? t("Open in lessons", "Dərsdə açıq", "Открыто на уроках") : t("Paused in lessons", "Dərsdə dayandırılıb", "На паузе на уроках")}</small></div>
        <Toggle on={on} locked={a === "Phone"} set={(v) => { setApps((x) => ({ ...x, [a]: v })); say(`${W(a)}: ${v ? t("open during lessons", "dərsdə açıq", "открыто на уроках") : t("paused during lessons", "dərsdə dayandırılıb", "на паузе на уроках")}`); }} label={`${W(a)}: ${t("open during lessons", "dərsdə açıq", "открыто на уроках")}`} /></div>)}
    </section>,
    Staff: () => <>
      <section className="sd-card">{staff.map(([n, r, role]) => <div key={n} className="sd-row"><span className="sd-av">{n[0]}</span><div className="sd-grow"><b>{n}</b><small>{W(r)}</small></div><Pill kind={role === "Invited" ? "blue" : "dim"}>{W(role)}</Pill></div>)}</section>
      <form className="sd-card sd-form" onSubmit={(ev) => { ev.preventDefault(); const v = invite.trim(); if (!/^\S+@\S+\.\S+$/.test(v)) { say(t("Enter a work email, e.g. name@school20.az", "İş e-poçtunu yazın, məs. name@school20.az", "Введите рабочую почту, напр. name@school20.az")); return; }
        setStaff((s) => [...s, [v, "Teacher", "Invited"]]); setInvite(""); say(t(`Invite sent to ${v}`, `Dəvət göndərildi: ${v}`, `Приглашение отправлено: ${v}`)); }}>
        <h5>{t("Invite a teacher", "Müəllim dəvət et", "Пригласить учителя")}</h5>
        <div className="sd-fields"><input type="email" value={invite} onChange={(ev) => setInvite(ev.target.value)} placeholder="name@school20.az" aria-label={t("Work email", "İş e-poçtu", "Рабочая почта")} /><button type="submit" className="sd-btn primary">{t("Invite", "Dəvət et", "Пригласить")}</button></div>
      </form>
    </>,
    Settings: () => <section className="sd-card">
      {([["zone", t("Lock phones inside the school zone", "Məktəb ərazisində telefonları kilidlə", "Блокировать телефоны на территории школы"), t("During lessons on the timetable", "Cədvəldəki dərslər zamanı", "Во время уроков по расписанию")],
        ["breaks", t("Open phones at break and lunch", "Tənəffüs və naharda telefonları aç", "Открывать телефоны на перемене и обеде"), t("Locks again when the next lesson starts", "Növbəti dərs başlayanda yenidən kilidlənir", "Снова блокируется, когда начинается следующий урок")],
        ["parents", t("Tell parents when a phone leaves the zone", "Telefon zonadan çıxanda valideynlərə bildir", "Сообщать родителям, когда телефон покидает зону"), t("During lessons only", "Yalnız dərs zamanı", "Только во время уроков")],
        ["sos", t("Emergency SOS and calls", "Təcili SOS və zənglər", "Экстренный SOS и звонки"), t("Always on. Can't be turned off", "Həmişə aktiv. Söndürmək olmaz", "Всегда включено. Нельзя отключить")]] as const).map(([k, a, b]) => (
        <div key={k} className="sd-row"><div className="sd-grow"><b>{a}</b><small>{b}</small></div>
          <Toggle on={settings[k]} locked={k === "sos"} set={(v) => { setSettings((s) => ({ ...s, [k]: v })); say(`${a}: ${v ? t("on", "aktiv", "вкл.") : t("off", "deaktiv", "выкл.")}`); }} label={a} /></div>
      ))}
      <div className="sd-row"><div className="sd-grow"><b>{t("School zone radius", "Məktəb ərazisinin radiusu", "Радиус территории школы")}</b><small>{t(`${settings.radius} m around the main building`, `Əsas binanın ətrafında ${settings.radius} m`, `${settings.radius} м вокруг главного здания`)}</small></div>
        <input type="range" min={50} max={400} step={10} value={settings.radius} onChange={(ev) => setSettings((s) => ({ ...s, radius: +ev.target.value }))} aria-label={t("School zone radius in metres", "Məktəb ərazisinin metrlə radiusu", "Радиус территории школы в метрах")} className="sd-range" /></div>
    </section>,
  };

  // the panel tilts flat as it scrolls into view
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el?.style.setProperty("--q", "1"); return; }
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect(); el.style.setProperty("--q", Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.9))).toFixed(3)); }); };
    on(); addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  const school = t("School No. 20", "20 nömrəli məktəb", "Школа № 20");
  const shown = people.filter((x) => x.s !== "declined").length;
  const sub: Record<Page, string> = {
    Today: t("Lesson 3 · 10:40–11:25", "3-cü dərs · 10:40–11:25", "3-й урок · 10:40–11:25"),
    Students: t(`${shown} shown of ${TOTAL}`, `${TOTAL} nəfərdən ${shown} göstərilir`, `Показано ${shown} из ${TOTAL}`),
    Classes: t("Lesson 3", "3-cü dərs", "3-й урок"), Attendance: t("Phones in the zone now", "İndi zonadakı telefonlar", "Телефоны в зоне сейчас"),
    "Early leave": t("Today", "Bu gün", "Сегодня"), Approvals: t("New and replaced phones", "Yeni və dəyişdirilmiş telefonlar", "Новые и заменённые телефоны"),
    Violations: t("Today", "Bu gün", "Сегодня"), Notices: t("To students, classes and staff", "Şagirdlərə, siniflərə və əməkdaşlara", "Ученикам, классам и сотрудникам"),
    Schedule: t("Thursday timetable", "Cümə axşamı cədvəli", "Расписание на четверг"), Apps: t("For every student phone", "Hər şagird telefonu üçün", "Для каждого телефона ученика"),
    Staff: t("Who can use this panel", "Bu paneldən kim istifadə edə bilər", "Кто может пользоваться панелью"), Settings: school,
  };

  return (
    <div className="sd-stage" ref={ref}>
      <div className="sd" role="region" aria-label={t("Try it: the TopGuard school admin panel with example data", "Sınayın: nümunə məlumatlarla TopGuard məktəb idarə paneli", "Попробуйте: панель администратора школы TopGuard с примерными данными")}>
        <div className="sd-bar-top" aria-hidden="true"><i /><i /><i /><span><Ico n="lock" s={11} w={2.6} />admin.topguard.az · {school}</span></div>
        <div className="sd-body">
          <nav className="sd-side" aria-label={t("Admin panel pages", "İdarə paneli səhifələri", "Страницы панели управления")}>
            <b className="sd-school"><span>20</span>{school}</b>
            {PAGES.map((p) => (
              <button type="button" key={p} aria-current={page === p ? "page" : undefined} className={page === p ? "on" : ""} onClick={() => setPage(p)}>
                <Ico n={ICONS[p]} s={15} w={2.2} /><span>{W(p)}</span>{badge[p] ? <em>{badge[p]}</em> : null}
              </button>
            ))}
          </nav>
          <div className="sd-main">
            <div className="sd-head">
              <div><small>{t("Thursday", "Cümə axşamı", "Четверг")} · {hhmm(now)}<span className="sd-sec">:{String(now % 60).padStart(2, "0")}</span> · {sub[page]}</small><h4>{W(page)}</h4></div>
              <span className="sd-live"><i />{t("Live", "Canlı", "Онлайн")}</span>
            </div>
            <div className="sd-view" key={page}>{views[page]()}</div>
            <div className={"sd-toast" + (toast ? " on" : "")} role="status" aria-live="polite">{toast}</div>
          </div>
        </div>
      </div>
      <p className="sd-hint">{t("Example school and data. Click around: every page and button works.", "Nümunə məktəb və məlumat. Klikləyin: hər səhifə və düymə işləyir.", "Пример школы и данных. Нажимайте: каждая страница и кнопка работают.")}</p>
    </div>
  );
}
