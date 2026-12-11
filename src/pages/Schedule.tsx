import { useEffect, useMemo, useRef, useState } from "react";
import { L, triList } from "../site/i18n";
import { Link } from "react-router-dom";
import { supabase, check } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { useOrg } from "./SchoolLayout";
import { WEEKDAYS, terms, type ClassRow, type ScheduleException } from "../lib/types";
import { PageHeader } from "../components/Help";
import { Icon } from "../components/Icon";
import { CountUp } from "../components/CountUp";
import { useToast } from "../components/Toast";
import { syncPhones } from "../lib/phones";
import { schoolClock } from "../lib/live";

/* Planner-style schedule.
   School mode (one timetable for everyone): one row per weekday of the shown week; dark bars are the hours when
   phones lock, the gaps between them are breaks. Group mode (lesson times per class/group): one row per group for
   the chosen day. Drag a bar to move it, drag its ends to change the times, click it to edit, click an empty spot
   to add. Every change can be undone from the message at the bottom. Weekly hours repeat every week; closed and
   special days are for one date and follow the same rules as the phones (see in_school_hours / group_session_now). */

const ORDER = [1, 2, 3, 4, 5, 6, 0];          // Monday first
const SHORT = triList(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], ["B.", "B.e.", "Ç.a.", "Ç.", "C.a.", "C.", "Ş."], ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"]);
const MONTHS = triList(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avq", "sen", "okt", "noy", "dek"],
  ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"]);
/** "every Monday" in the current language. */
const every = (wd: string) => L(`every ${wd}`, `hər ${wd.toLowerCase()}`, `каждую неделю, ${wd.toLowerCase()}`);
const SNAP = 5;                                 // minutes
const MIN_LEN = 10;                             // shortest block, minutes
const MAX_BREAK = 180;                          // a gap up to 3 h between two blocks is shown as a break

type Kind = "school" | "class";
interface Blk { id: string; kind: Kind; weekday: number; start: number; end: number; classId?: string }
interface Row { key: string; label: string; sub: string; date: string; weekday: number; blocks: Blk[]; classId?: string; empty?: boolean }

// ---------- time & date helpers ----------
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const fmt = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const dur = (m: number) => {
  const h = L("h", " s", " ч"), mn = L("m", " dəq", " мин");
  return m <= 0 ? `0${h}` : m % 60 === 0 ? `${m / 60}${h}` : m < 60 ? `${m}${mn}` : `${Math.floor(m / 60)}${h} ${m % 60}${mn}`;
};
const d0 = (iso: string) => new Date(iso + "T00:00:00Z");
const addDays = (iso: string, n: number) => { const d = d0(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const dow = (iso: string) => d0(iso).getUTCDay();
const mondayOf = (iso: string) => addDays(iso, -((dow(iso) + 6) % 7));
const dayNum = (iso: string) => d0(iso).getUTCDate();
const dayMonth = (iso: string) => `${dayNum(iso)} ${MONTHS[d0(iso).getUTCMonth()]}`;
const overlaps = (list: { id?: string; start: number; end: number }[], s: number, e: number, except?: string) =>
  list.find((b) => b.id !== except && b.start < e && b.end > s);
/** Joins overlapping or touching intervals. */
function merge(xs: [number, number][]): [number, number][] {
  const s = [...xs].sort((a, b) => a[0] - b[0]); const out: [number, number][] = [];
  for (const x of s) { const last = out[out.length - 1]; if (last && x[0] <= last[1]) last[1] = Math.max(last[1], x[1]); else out.push([...x]); }
  return out;
}
const friendly = (m: string) => (m.includes("duplicate") ? L("A lesson already starts at that time on that day.", "Həmin gün bu vaxtda artıq dərs başlayır.", "В этот день в это время уже есть урок.") : m);
const END_AFTER = () => L("The end time must be after the start time.", "Bitmə vaxtı başlama vaxtından sonra olmalıdır.", "Время окончания должно быть позже начала.");

const NO_SCHOOL = () => L("No school", "Dərs yoxdur", "Нет уроков");
const SPECIAL = () => L("Special hours", "Xüsusi saatlar", "Особые часы");
const TODAY = () => L("Today", "Bu gün", "Сегодня");
const BREAK = () => L("Break", "Fasilə", "Перемена");
const LESSON = () => L("Lesson", "Dərs", "Урок");
const LOCKED = () => L("Phones locked", "Telefonlar kilidli", "Телефоны заблокированы");
const ADD_LESSON = () => L("Add lesson", "Dərs əlavə et", "Добавить урок");
const ADD_HOURS = () => L("Add hours", "Saat əlavə et", "Добавить часы");
const REMOVED_AGAIN = () => L("Removed again", "Yenidən silindi", "Снова удалено");
const STARTS = () => L("Starts", "Başlayır", "Начало");
const ENDS = () => L("Ends", "Bitir", "Конец");
const DAYS = () => L("Days", "Günlər", "Дни");
const SAVE = () => L("Save", "Saxla", "Сохранить");
const REMOVE = () => L("Remove", "Sil", "Удалить");

type Sheet =
  | { type: "block"; blk: Blk }
  | { type: "add"; tab: "hours" | "break" | "day"; weekday?: number; start?: number; classId?: string; date?: string }
  | { type: "exception"; ex: ScheduleException };

export function Schedule() {
  const org = useOrg();
  const t = terms(org.edu_type);
  const byGroup = org.schedule_by_group;
  const toast = useToast();

  const { data, error, reload } = useAsync(async () => {
    const exceptions = check(await supabase.from("schedule_exceptions").select("*").eq("org_id", org.id).order("day")) as ScheduleException[];
    if (!byGroup) {
      const rows = check(await supabase.from("schedule_blocks").select("id,weekday,start_time,end_time").eq("org_id", org.id).order("start_time")) as
        { id: string; weekday: number; start_time: string; end_time: string }[];
      return { exceptions, classes: [] as ClassRow[], blocks: rows.map((b): Blk => ({ id: b.id, kind: "school", weekday: b.weekday, start: toMin(b.start_time), end: toMin(b.end_time) })) };
    }
    const classes = check(await supabase.from("classes").select("id,org_id,name,kind,subject,teacher_id").eq("org_id", org.id).order("name")) as ClassRow[];
    const rows = check(await supabase.from("class_schedule_blocks").select("id,class_id,weekday,start_time,end_time,classes!inner(org_id)")
      .eq("classes.org_id", org.id).order("start_time")) as unknown as { id: string; class_id: string; weekday: number; start_time: string; end_time: string }[];
    return { exceptions, classes, blocks: rows.map((b): Blk => ({ id: b.id, kind: "class", classId: b.class_id, weekday: b.weekday, start: toMin(b.start_time), end: toMin(b.end_time) })) };
  }, [org.id, byGroup]);

  // School clock (the school's time zone), refreshed every 30 s for the "now" line.
  const [clock, setClock] = useState(() => schoolClock(org.timezone));
  useEffect(() => { const i = setInterval(() => setClock(schoolClock(org.timezone)), 30_000); return () => clearInterval(i); }, [org.timezone]);
  const today = clock.date;

  const [sel, setSel] = useState(today);
  const [view, setView] = useState<"timeline" | "agenda">("timeline");
  const [sheet, setSheet] = useState<Sheet | null>(null);
  // Narrow screens: the week strip scrolls sideways, so keep the chosen day in view.
  const stripRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = stripRef.current, on = strip?.querySelector<HTMLElement>(".ws-day.on");
    if (!strip || !on || strip.scrollWidth <= strip.clientWidth) return;
    strip.scrollTo({ left: on.offsetLeft - (strip.clientWidth - on.offsetWidth) / 2, behavior: "smooth" });
  }, [sel]);
  const [moved, setMoved] = useState<Record<string, { start: number; end: number }>>({});   // optimistic positions
  useEffect(() => { setMoved({}); }, [data]);

  const blocks = useMemo(() => (data?.blocks ?? []).map((b) => (moved[b.id] ? { ...b, ...moved[b.id] } : b)), [data, moved]);
  const exByDay = useMemo(() => new Map((data?.exceptions ?? []).map((x) => [x.day, x])), [data]);
  const monday = mondayOf(sel);
  const week = ORDER.map((_, i) => addDays(monday, i));
  const classById = useMemo(() => new Map((data?.classes ?? []).map((c) => [c.id, c])), [data]);

  /** When phones actually lock on a date, after closed/special days (same rules as the database). */
  const effective = (date: string): [number, number][] => {
    const ex = exByDay.get(date), wd = dow(date);
    if (ex?.closed) return [];
    if (!byGroup) return ex ? [[toMin(ex.start_time!), toMin(ex.end_time!)]] : merge(blocks.filter((b) => b.weekday === wd).map((b) => [b.start, b.end]));
    let iv = merge(blocks.filter((b) => b.weekday === wd).map((b) => [b.start, b.end]));
    if (ex) { const s = toMin(ex.start_time!), e = toMin(ex.end_time!); iv = iv.map(([a, b]): [number, number] => [Math.max(a, s), Math.min(b, e)]).filter(([a, b]) => b > a); }
    return iv;
  };
  const lockedMin = (date: string) => effective(date).reduce((n, [a, b]) => n + b - a, 0);

  // ---------- rows ----------
  const rows: Row[] = useMemo(() => {
    if (!data) return [];
    if (!byGroup) {
      return week.filter((d) => {
        const wd = dow(d);
        return (wd >= 1 && wd <= 5) || blocks.some((b) => b.weekday === wd) || exByDay.has(d);
      }).map((d) => {
        const wd = dow(d), bl = blocks.filter((b) => b.weekday === wd).sort((a, b) => a.start - b.start), ex = exByDay.get(d);
        const sub = ex?.closed ? NO_SCHOOL() : ex ? SPECIAL() : bl.length ? L(`${dur(bl.reduce((n, b) => n + b.end - b.start, 0))} locked`, `${dur(bl.reduce((n, b) => n + b.end - b.start, 0))} kilidli`, `${dur(bl.reduce((n, b) => n + b.end - b.start, 0))} блокировки`) : NO_SCHOOL();
        return { key: d, label: WEEKDAYS[wd], sub, date: d, weekday: wd, blocks: bl, empty: !bl.length };
      });
    }
    const wd = dow(sel);
    return data.classes.map((c) => {
      const bl = blocks.filter((b) => b.classId === c.id && b.weekday === wd).sort((a, b) => a.start - b.start);
      return { key: c.id, label: c.name, sub: bl.length ? `${L(`${bl.length} lesson${bl.length === 1 ? "" : "s"}`, `${bl.length} dərs`, `уроков: ${bl.length}`)} · ${dur(bl.reduce((n, b) => n + b.end - b.start, 0))}` : L("No lessons", "Dərs yoxdur", "Уроков нет"),
        date: sel, weekday: wd, blocks: bl, classId: c.id, empty: !bl.length };
    });
  }, [data, blocks, byGroup, sel, monday, exByDay]);   // eslint-disable-line react-hooks/exhaustive-deps

  // Visible hours: from an hour before the first block to an hour after the last (at least 07:00–18:00 when empty).
  const [rs, re] = useMemo(() => {
    const all = (data?.blocks ?? []).map((b) => [b.start, b.end]);
    for (const x of data?.exceptions ?? []) if (!x.closed && x.start_time && x.end_time) all.push([toMin(x.start_time), toMin(x.end_time)]);
    if (!all.length) return [7 * 60, 18 * 60];
    let s = Math.floor(Math.min(...all.map((a) => a[0])) / 60) * 60 - 60, e = Math.ceil(Math.max(...all.map((a) => a[1])) / 60) * 60 + 60;
    s = Math.max(0, s); e = Math.min(24 * 60, e);
    while (e - s < 8 * 60) { if (s > 0) s -= 60; if (e - s < 8 * 60 && e < 24 * 60) e += 60; if (s === 0 && e === 24 * 60) break; }
    return [s, e];
  }, [data]);
  const span = re - rs;
  const pct = (m: number) => ((m - rs) / span) * 100;

  // ---------- saving ----------
  const tbl = (k: Kind) => (k === "school" ? "schedule_blocks" : "class_schedule_blocks");
  async function save(op: PromiseLike<{ error: { message: string } | null }>): Promise<boolean> {
    const { error } = await op;
    if (error) { toast({ text: friendly(error.message), tone: "error" }); return false; }
    reload(); syncPhones(org.id, "schedule"); return true;
  }
  const rowOf = (b: Blk) => blocks.filter((x) => x.kind === b.kind && x.weekday === b.weekday && x.classId === b.classId);
  const whoText = (b: Blk) => (b.kind === "class" ? `${classById.get(b.classId!)?.name ?? t.group}, ${every(WEEKDAYS[b.weekday])}` : every(WEEKDAYS[b.weekday]));

  async function moveBlock(b: Blk, start: number, end: number, before: { start: number; end: number }) {
    const clash = overlaps(rowOf(b), start, end, b.id);
    if (clash) { setMoved((m) => { const n = { ...m }; delete n[b.id]; return n; }); toast({ text: L(`That would overlap ${fmt(clash.start)}–${fmt(clash.end)}. Nothing changed.`, `Bu ${fmt(clash.start)}–${fmt(clash.end)} ilə üst-üstə düşərdi. Heç nə dəyişmədi.`, `Это пересекается с ${fmt(clash.start)}–${fmt(clash.end)}. Ничего не изменено.`), tone: "error" }); return; }
    setMoved((m) => ({ ...m, [b.id]: { start, end } }));
    const ok = await save(supabase.from(tbl(b.kind)).update({ start_time: fmt(start), end_time: fmt(end) }).eq("id", b.id));
    if (!ok) { setMoved((m) => { const n = { ...m }; delete n[b.id]; return n; }); return; }
    toast({ text: `${whoText(b)}: ${fmt(start)}–${fmt(end)}`, undo: async () => {
      setMoved((m) => ({ ...m, [b.id]: before }));
      if (await save(supabase.from(tbl(b.kind)).update({ start_time: fmt(before.start), end_time: fmt(before.end) }).eq("id", b.id))) toast({ text: L(`Back to ${fmt(before.start)}–${fmt(before.end)}`, `Geri qaytarıldı: ${fmt(before.start)}–${fmt(before.end)}`, `Возвращено: ${fmt(before.start)}–${fmt(before.end)}`) });
    } });
  }
  const rowFor = (b: Blk) => (b.kind === "school" ? { org_id: org.id } : { class_id: b.classId });
  async function removeBlock(b: Blk) {
    if (!(await save(supabase.from(tbl(b.kind)).delete().eq("id", b.id)))) return;
    setSheet(null);
    toast({ text: L(`Removed ${fmt(b.start)}–${fmt(b.end)} (${whoText(b).toLowerCase()})`, `Silindi: ${fmt(b.start)}–${fmt(b.end)} (${whoText(b)})`, `Удалено: ${fmt(b.start)}–${fmt(b.end)} (${whoText(b)})`), undo: async () => {
      if (await save(supabase.from(tbl(b.kind)).insert({ ...rowFor(b), weekday: b.weekday, start_time: fmt(b.start), end_time: fmt(b.end) }))) toast({ text: L("Restored", "Bərpa olundu", "Восстановлено") });
    } });
  }
  async function joinBreak(a: Blk, b: Blk) {
    // Removing a break = the first block runs until the second one ends.
    if (!(await save(supabase.from(tbl(a.kind)).update({ end_time: fmt(b.end) }).eq("id", a.id)))) return;
    await save(supabase.from(tbl(b.kind)).delete().eq("id", b.id));
    toast({ text: L(`Break ${fmt(a.end)}–${fmt(b.start)} removed on ${WEEKDAYS[a.weekday]}s`, `Fasilə ${fmt(a.end)}–${fmt(b.start)} silindi (${WEEKDAYS[a.weekday]})`, `Перемена ${fmt(a.end)}–${fmt(b.start)} удалена (${WEEKDAYS[a.weekday]})`), undo: async () => {
      await save(supabase.from(tbl(a.kind)).update({ end_time: fmt(a.end) }).eq("id", a.id));
      if (await save(supabase.from(tbl(b.kind)).insert({ ...rowFor(b), weekday: b.weekday, start_time: fmt(b.start), end_time: fmt(b.end) }))) toast({ text: L("Break is back", "Fasilə qaytarıldı", "Перемена возвращена") });
    } });
  }

  const upcoming = (data?.exceptions ?? []).filter((x) => x.day >= today);
  const pastCount = (data?.exceptions ?? []).length - upcoming.length;
  const selEx = exByDay.get(sel);
  const selIv = effective(sel);
  const selBlocks = byGroup ? blocks.filter((b) => b.weekday === dow(sel)) : blocks.filter((b) => b.weekday === dow(sel)).sort((a, b) => a.start - b.start);
  const breaks = !byGroup && !selEx ? selBlocks.slice(1).filter((b, i) => b.start - selBlocks[i].end > 0 && b.start - selBlocks[i].end <= MAX_BREAK).length : 0;
  const weekMax = Math.max(1, ...week.map(lockedMin));

  const title = byGroup ? L("Schedule", "Cədvəl", "Расписание") : L(`${t.school} hours`, "Dərs saatları", "Учебные часы");
  const subtitle = byGroup
    ? L(`Lesson times for each ${t.one}. A student's phone locks only during their own lessons. Drag a lesson to move it, drag its ends to change the times. Times are in ${org.timezone}.`,
      `Hər ${t.one} üçün dərs vaxtları. Şagirdin telefonu yalnız öz dərsləri zamanı kilidlənir. Dərsi sürüşdürərək köçürün, kənarlarını çəkərək vaxtı dəyişin. Vaxt ${org.timezone} üzrədir.`,
      `Время занятий для каждой группы. Телефон ученика блокируется только во время его уроков. Перетащите урок, чтобы сдвинуть, тяните за края, чтобы изменить время. Время по ${org.timezone}.`)
    : L(`Phones lock during these hours while the student is inside the ${t.school.toLowerCase()} area; the gaps are breaks. Drag a block to move it, drag its ends to change the times. Times are in ${org.timezone}.`,
      `Şagird ${t.school.toLowerCase()} ərazisində olanda telefonlar bu saatlarda kilidlənir; aralıqlar fasilədir. Bloku sürüşdürərək köçürün, kənarlarını çəkərək vaxtı dəyişin. Vaxt ${org.timezone} üzrədir.`,
      `Телефоны блокируются в эти часы, пока ученик на территории; промежутки — перемены. Перетащите блок, чтобы сдвинуть, тяните за края, чтобы изменить время. Время по ${org.timezone}.`);

  return (
    <div className="sched">
      <PageHeader title={title} subtitle={subtitle} action={
        <div className="row">
          <button className="secondary" onClick={() => setSheet({ type: "add", tab: "day", date: sel })}><Icon name="calendar" size={16} /> {L("Closed or special day", "Qeyri-iş və ya xüsusi gün", "Выходной или особый день")}</button>
          <button onClick={() => setSheet({ type: "add", tab: "hours", weekday: byGroup ? dow(sel) : undefined })}><Icon name="plus" size={16} /> {byGroup ? ADD_LESSON() : ADD_HOURS()}</button>
        </div>} />
      {error && <p className="error">{error}</p>}

      {/* Week strip + view switch */}
      <div className="sched-bar">
        <div className="week-strip" role="tablist" aria-label={L("Days of the week", "Həftənin günləri", "Дни недели")} ref={stripRef}>
          <button className="ws-arrow" aria-label={L("Previous week", "Əvvəlki həftə", "Предыдущая неделя")} onClick={() => setSel(addDays(sel, -7))}><Icon name="chev-left" size={16} /></button>
          {week.map((d) => {
            const m = lockedMin(d), ex = exByDay.get(d);
            return (
              <button key={d} role="tab" aria-selected={d === sel} className={"ws-day" + (d === sel ? " on" : "") + (d === today ? " today" : "") + (ex?.closed ? " closed" : "")}
                onClick={() => setSel(d)} title={ex?.closed ? `${NO_SCHOOL()}${ex.note ? `: ${ex.note}` : ""}` : L(`${dur(m)} with phones locked`, `Telefonlar ${dur(m)} kilidli`, `Телефоны заблокированы ${dur(m)}`)}>
                <span className="ws-name">{SHORT[dow(d)]}{d === today && <small>{TODAY()}</small>}</span>
                <span className="ws-num">{dayNum(d)}</span>
                <span className="ws-meter"><i style={{ width: `${(m / weekMax) * 100}%` }} /></span>
              </button>
            );
          })}
          <button className="ws-arrow" aria-label={L("Next week", "Növbəti həftə", "Следующая неделя")} onClick={() => setSel(addDays(sel, 7))}><Icon name="chev-right" size={16} /></button>
        </div>
        <span className="spacer" />
        {sel !== today && <button className="secondary" onClick={() => setSel(today)}>{TODAY()}</button>}
        <div className="seg" role="tablist" aria-label={L("View", "Görünüş", "Вид")}>
          <button role="tab" aria-selected={view === "timeline"} className={view === "timeline" ? "on" : ""} onClick={() => setView("timeline")}><Icon name="timeline" size={15} /> {L("Timeline", "Zaman xətti", "Шкала")}</button>
          <button role="tab" aria-selected={view === "agenda"} className={view === "agenda" ? "on" : ""} onClick={() => setView("agenda")}><Icon name="list" size={15} /> {L("Agenda", "Siyahı", "Список")}</button>
        </div>
      </div>

      <div className="sched-grid">
        <div className="card sched-main">
          {!data && !error && <p className="muted">{L("Loading…", "Yüklənir…", "Загрузка…")}</p>}
          {data && byGroup && data.classes.length === 0 && <div className="empty"><h3>{L(`No ${t.groups.toLowerCase()} yet`, `Hələ ${t.groups.toLowerCase()} yoxdur`, `Пока нет: ${t.groups.toLowerCase()}`)}</h3>
            <p>{L(<>Create them on the <Link to="../classes?view=manage">{t.groups} page</Link>, then add their lesson times here.</>, <>Onları <Link to="../classes?view=manage">{t.groups} səhifəsində</Link> yaradın, sonra dərs vaxtlarını burada əlavə edin.</>, <>Создайте их на <Link to="../classes?view=manage">странице «{t.groups}»</Link>, затем добавьте время занятий здесь.</>)}</p></div>}
          {data && !byGroup && data.blocks.length === 0 && <div className="notice" style={{ marginBottom: 14, alignItems: "center" }}>
            <span style={{ flex: 1 }}>{L(`No ${t.school.toLowerCase()} hours yet, so phones never lock. Click a day below to add hours, or start with the usual week.`, "Hələ dərs saatları yoxdur, ona görə telefonlar kilidlənmir. Saat əlavə etmək üçün aşağıda günə klikləyin və ya adi həftə ilə başlayın.", "Учебных часов пока нет, поэтому телефоны не блокируются. Нажмите на день ниже, чтобы добавить часы, или начните с обычной недели.")}</span>
            <button onClick={() => save(supabase.from("schedule_blocks").insert([1, 2, 3, 4, 5].map((d) => ({ org_id: org.id, weekday: d, start_time: "08:00", end_time: "15:00" }))))}>{L("Use Mon–Fri, 08:00–15:00", "B.e.–C., 08:00–15:00 istifadə et", "Пн–Пт, 08:00–15:00")}</button></div>}
          {byGroup && selEx && <div className={"notice " + (selEx.closed ? "warn" : "")} style={{ marginBottom: 14 }}>
            <Icon name="calendar" size={18} /><span style={{ flex: 1 }}>{dayMonth(sel)}: {selEx.closed ? L("no school, phones stay unlocked", "dərs yoxdur, telefonlar açıq qalır", "уроков нет, телефоны не блокируются")
              : L(`special hours ${fmt(toMin(selEx.start_time!))}–${fmt(toMin(selEx.end_time!))}, only lessons inside them lock phones`, `xüsusi saatlar ${fmt(toMin(selEx.start_time!))}–${fmt(toMin(selEx.end_time!))}, yalnız bu aralıqdakı dərslər telefonları kilidləyir`, `особые часы ${fmt(toMin(selEx.start_time!))}–${fmt(toMin(selEx.end_time!))}, блокируют только уроки внутри них`)}{selEx.note ? ` (${selEx.note})` : ""}.</span>
            <button className="link" onClick={() => setSheet({ type: "exception", ex: selEx })}>{L("Edit", "Redaktə", "Изменить")}</button></div>}

          {data && view === "timeline" && rows.length > 0 && (
            <Timeline rows={rows} rs={rs} re={re} pct={pct} span={span} today={today} now={clock.minutes} sel={sel} byGroup={byGroup}
              exByDay={exByDay} classById={classById} groupWord={t.groups}
              onSelect={(d) => setSel(d)} onOpen={(b) => setSheet({ type: "block", blk: b })}
              onAdd={(r, m) => setSheet({ type: "add", tab: "hours", weekday: r.weekday, start: m, classId: r.classId })}
              onException={(ex) => setSheet({ type: "exception", ex })}
              onBreak={joinBreak}
              onMove={(b, s, e, before) => moveBlock(b, s, e, before)} />
          )}
          {data && view === "agenda" && <Agenda week={week} blocks={blocks} byGroup={byGroup} exByDay={exByDay} classById={classById} today={today} sel={sel}
            onOpen={(b) => setSheet({ type: "block", blk: b })} onException={(ex) => setSheet({ type: "exception", ex })} />}
        </div>

        {/* Right column: the chosen day in numbers + closed and special days */}
        <div className="sched-side">
          <div className="card">
            <h2>{L(`${WEEKDAYS[dow(sel)]} in numbers`, `${WEEKDAYS[dow(sel)]}: rəqəmlər`, `${WEEKDAYS[dow(sel)]} в цифрах`)}</h2>
            <p className="muted small">{dayMonth(sel)}{sel === today ? ` · ${TODAY().toLowerCase()}` : ""}</p>
            <div className="num-tile big">
              <span className="lbl">{L("Phones locked", "Telefonlar kilidli", "Телефоны заблокированы")}</span>
              <span className="num"><CountUp value={dur(lockedMin(sel))} /></span>
              <span className="muted small">{selEx?.closed ? `${NO_SCHOOL()}${selEx.note ? `: ${selEx.note}` : ""}` : selIv.length ? `${fmt(selIv[0][0])}–${fmt(selIv[selIv.length - 1][1])}${selEx ? ` (${SPECIAL().toLowerCase()})` : ""}` : L("No lock hours", "Kilid saatı yoxdur", "Нет часов блокировки")}</span>
            </div>
            <div className="num-tiles">
              {byGroup ? <>
                <div className="num-tile"><span className="lbl">{L("Lessons", "Dərslər", "Уроки")}</span><span className="num"><CountUp value={selBlocks.length} /></span></div>
                <div className="num-tile"><span className="lbl">{L(`${t.groups} with lessons`, `Dərsi olan ${t.groups.toLowerCase()}`, `${t.groups} с уроками`)}</span><span className="num"><CountUp value={new Set(selBlocks.map((b) => b.classId)).size} /></span></div>
              </> : <>
                <div className="num-tile"><span className="lbl">{L("Lock blocks", "Kilid blokları", "Блоки блокировки")}</span><span className="num"><CountUp value={selEx ? selIv.length : selBlocks.length} /></span></div>
                <div className="num-tile"><span className="lbl">{L("Breaks", "Fasilələr", "Перемены")}</span><span className="num"><CountUp value={breaks} /></span></div>
              </>}
              <div className="num-tile"><span className="lbl">{L("Locks at", "Kilidlənir", "Блокируется в")}</span><span className="num">{selIv.length ? fmt(selIv[0][0]) : "–"}</span></div>
              <div className="num-tile"><span className="lbl">{L("Unlocks at", "Açılır", "Открывается в")}</span><span className="num">{selIv.length ? fmt(selIv[selIv.length - 1][1]) : "–"}</span></div>
            </div>
          </div>

          <div className="card">
            <div className="row"><div><h2>{L("Closed & special days", "Qeyri-iş və xüsusi günlər", "Выходные и особые дни")}</h2><p className="muted small">{L("Holidays, early release. One date each.", "Bayramlar, tez buraxılış. Hər biri bir tarix.", "Праздники, ранний уход. По одной дате.")}</p></div>
              <span className="spacer" /><button className="tb-round small-round" title={L("Add a day", "Gün əlavə et", "Добавить день")} aria-label={L("Add a closed or special day", "Qeyri-iş və ya xüsusi gün əlavə et", "Добавить выходной или особый день")} onClick={() => setSheet({ type: "add", tab: "day", date: sel })}><Icon name="plus" size={16} /></button></div>
            {data && upcoming.length === 0 && <p className="muted small" style={{ marginTop: 12 }}>{L("Nothing coming up.", "Qarşıda heç nə yoxdur.", "Ничего не запланировано.")}</p>}
            <div className="ex-list">
              {upcoming.slice(0, 8).map((x) => (
                <button key={x.id} className="ex-item" onClick={() => setSheet({ type: "exception", ex: x })}>
                  <span className="ex-date"><b>{dayNum(x.day)}</b><small>{MONTHS[d0(x.day).getUTCMonth()]}</small></span>
                  <span className="ex-text"><b>{x.closed ? NO_SCHOOL() : `${fmt(toMin(x.start_time!))}–${fmt(toMin(x.end_time!))}`}</b>
                    <small>{SHORT[dow(x.day)]}{x.note ? ` · ${x.note}` : ""}</small></span>
                  <Icon name="chev-right" size={16} />
                </button>
              ))}
            </div>
            {upcoming.length > 8 && <p className="muted small">{L(`And ${upcoming.length - 8} more later.`, `Sonra daha ${upcoming.length - 8}.`, `И ещё ${upcoming.length - 8} позже.`)}</p>}
            {pastCount > 0 && <p className="muted small" style={{ marginTop: 8 }}>{L(`${pastCount} past day${pastCount === 1 ? "" : "s"} not shown.`, `Keçmiş ${pastCount} gün göstərilmir.`, `Прошедших дней не показано: ${pastCount}.`)}</p>}
          </div>
        </div>
      </div>

      {sheet && <ScheduleSheet sheet={sheet} onClose={() => setSheet(null)} org={org} byGroup={byGroup} classes={data?.classes ?? []} blocks={blocks}
        groupWord={t.group} save={save} toast={toast} removeBlock={removeBlock} moveBlock={moveBlock} />}
    </div>
  );
}

// =====================================================================================================
// Timeline
// =====================================================================================================
interface TLProps {
  rows: Row[]; rs: number; re: number; span: number; pct: (m: number) => number; today: string; now: number; sel: string; byGroup: boolean;
  exByDay: Map<string, ScheduleException>; classById: Map<string, ClassRow>; groupWord: string;
  onSelect: (d: string) => void; onOpen: (b: Blk) => void; onAdd: (r: Row, m: number) => void; onException: (ex: ScheduleException) => void;
  onBreak: (a: Blk, b: Blk) => void; onMove: (b: Blk, s: number, e: number, before: { start: number; end: number }) => void;
}
interface Drag { id: string; mode: "move" | "start" | "end"; x0: number; mpp: number; s0: number; e0: number; s: number; e: number; moved: boolean }

function Timeline(p: TLProps) {
  const { rows, rs, re, pct, span, today, now, sel, byGroup } = p;
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const hours: number[] = []; for (let h = rs; h <= re; h += 60) hours.push(h);
  const showNow = rows.some((r) => r.date === today) && now >= rs && now <= re;
  // Weekly hours repeat, so only today's finished blocks are shown as done (earlier days keep the weekly look).
  const done = (date: string, end: number) => date === today && end <= now;

  function down(e: React.PointerEvent, b: Blk, mode: Drag["mode"]) {
    if (e.button !== 0) return;
    e.stopPropagation();
    const track = (e.currentTarget as HTMLElement).closest(".tl-track") as HTMLElement;
    const d: Drag = { id: b.id, mode, x0: e.clientX, mpp: span / track.getBoundingClientRect().width, s0: b.start, e0: b.end, s: b.start, e: b.end, moved: false };
    dragRef.current = d; setDrag(d);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function move(e: React.PointerEvent) {
    const d = dragRef.current; if (!d) return;
    const dm = Math.round(((e.clientX - d.x0) * d.mpp) / SNAP) * SNAP;
    let s = d.s0, en = d.e0;
    if (d.mode === "move") { const len = d.e0 - d.s0; s = Math.min(Math.max(rs, d.s0 + dm), re - len); en = s + len; }
    if (d.mode === "start") s = Math.min(Math.max(rs, d.s0 + dm), d.e0 - MIN_LEN);
    if (d.mode === "end") en = Math.max(Math.min(re, d.e0 + dm), d.s0 + MIN_LEN);
    const nd = { ...d, s, e: en, moved: d.moved || Math.abs(e.clientX - d.x0) > 3 };
    dragRef.current = nd; setDrag(nd);
  }
  function up(b: Blk) {
    const d = dragRef.current; dragRef.current = null; setDrag(null);
    if (!d) return;
    if (!d.moved) { p.onOpen(b); return; }
    if (d.s !== d.s0 || d.e !== d.e0) p.onMove(b, d.s, d.e, { start: d.s0, end: d.e0 });
  }
  function trackClick(e: React.MouseEvent, r: Row) {
    if ((e.target as HTMLElement).closest(".tl-bar, .tl-break, .tl-special, .tl-closed")) return;
    const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const m = Math.round((rs + ((e.clientX - box.left) / box.width) * span) / 15) * 15;
    p.onAdd(r, Math.min(Math.max(rs, m), re - 60));
  }
  const keyMove = (e: React.KeyboardEvent, b: Blk) => {
    // Keyboard: arrows move by 5 minutes (Shift: change the end time), Enter opens it.
    if (e.key === "Enter") { p.onOpen(b); return; }
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const dm = e.key === "ArrowLeft" ? -SNAP : SNAP;
    if (e.shiftKey) { const en = b.end + dm; if (en - b.start >= MIN_LEN && en <= re) p.onMove(b, b.start, en, { start: b.start, end: b.end }); }
    else if (b.start + dm >= rs && b.end + dm <= re) p.onMove(b, b.start + dm, b.end + dm, { start: b.start, end: b.end });
  };

  return (
    <div className="tl-wrap">
      <div className="tl" style={{ ["--cols" as string]: span / 60 }}>
        <div className="tl-head">
          <div className="tl-who muted small">{byGroup ? p.groupWord : L("Day", "Gün", "День")}</div>
          <div className="tl-scale">
            {hours.map((h) => <span key={h} style={{ left: `${pct(h)}%` }}>{fmt(h)}</span>)}
            {showNow && <span className="tl-now-pill" style={{ left: `${pct(now)}%` }}>{fmt(now)}</span>}
          </div>
        </div>
        {rows.map((r, ri) => {
          const ex = p.exByDay.get(r.date);
          const isSel = !byGroup && r.date === sel;
          const sorted = r.blocks;
          return (
            <div key={r.key} className={"tl-row" + (isSel ? " sel" : "") + (r.date === today && !byGroup ? " is-today" : "")}>
              {byGroup
                ? <div className="tl-who"><b>{r.label}</b><small>{r.sub}</small></div>
                : <button className="tl-who" onClick={() => p.onSelect(r.date)}><b>{r.label}<span className="tl-date">{dayMonth(r.date)}</span></b><small>{r.sub}</small></button>}
              <div className="tl-track" onClick={(e) => trackClick(e, r)} title={L("Click an empty spot to add", "Əlavə etmək üçün boş yerə klikləyin", "Нажмите на пустое место, чтобы добавить")}>
                {/* Closed day / outside special hours (group mode) */}
                {ex?.closed && <button className="tl-closed" onClick={() => p.onException(ex)}><Icon name="calendar" size={14} /> {NO_SCHOOL()}{ex.note ? ` · ${ex.note}` : ""}</button>}
                {ex && !ex.closed && byGroup && <>
                  <span className="tl-hatch" style={{ left: 0, width: `${Math.max(0, pct(toMin(ex.start_time!)))}%` }} />
                  <span className="tl-hatch" style={{ left: `${pct(toMin(ex.end_time!))}%`, right: 0 }} />
                </>}
                {/* Breaks between blocks (school mode, normal days) */}
                {!byGroup && !ex && sorted.slice(1).map((b, i) => {
                  const a = sorted[i], gap = b.start - a.end;
                  if (gap <= 0 || gap > MAX_BREAK || drag?.id === a.id || drag?.id === b.id) return null;
                  return <button key={`br-${b.id}`} className="tl-break" style={{ left: `${pct(a.end)}%`, width: `${pct(b.start) - pct(a.end)}%` }}
                    title={L(`Break ${fmt(a.end)}–${fmt(b.start)}: phones unlock. Click to remove the break.`, `Fasilə ${fmt(a.end)}–${fmt(b.start)}: telefonlar açılır. Fasiləni silmək üçün klikləyin.`, `Перемена ${fmt(a.end)}–${fmt(b.start)}: телефоны открываются. Нажмите, чтобы убрать перемену.`)}
                    onClick={() => p.onBreak(a, b)}>
                    <Icon name="coffee" size={13} /><span>{gap >= 30 ? BREAK() : ""}</span></button>;
                })}
                {/* Special hours replace the weekly hours (school mode) */}
                {ex && !ex.closed && !byGroup && <button className="tl-special" style={{ left: `${pct(toMin(ex.start_time!))}%`, width: `${pct(toMin(ex.end_time!)) - pct(toMin(ex.start_time!))}%` }}
                  onClick={() => p.onException(ex)} title={L("Special hours for this date only (replace the weekly hours)", "Yalnız bu tarix üçün xüsusi saatlar (həftəlik saatları əvəz edir)", "Особые часы только на эту дату (вместо обычных)")}>
                  <span className="tl-ico"><Icon name="calendar" size={13} /></span><span className="tl-txt"><b>{SPECIAL()}</b><small>{fmt(toMin(ex.start_time!))}–{fmt(toMin(ex.end_time!))}</small></span></button>}
                {sorted.map((b, bi) => {
                  const d = drag?.id === b.id ? drag : null;
                  const s = d ? d.s : b.start, e = d ? d.e : b.end;
                  const off = !!ex && (ex.closed || !byGroup || toMin(ex.end_time!) <= s || toMin(ex.start_time!) >= e);
                  const isDone = !off && done(r.date, e);
                  const c = b.classId ? p.classById.get(b.classId) : undefined;
                  const name = byGroup ? (c?.kind === "subject" && c.subject ? c.subject : LESSON()) : LOCKED();
                  return (
                    <div key={b.id} role="button" tabIndex={0}
                      className={"tl-bar" + (d ? " dragging" : "") + (off ? " off" : "") + (isDone ? " done" : "")}
                      style={{ left: `${pct(s)}%`, width: `${pct(e) - pct(s)}%`, ["--i" as string]: ri * 2 + bi }}
                      aria-label={L(`${name} ${fmt(s)} to ${fmt(e)}. Drag to move, Enter to edit.`, `${name} ${fmt(s)}–${fmt(e)}. Köçürmək üçün sürüşdürün, redaktə üçün Enter.`, `${name} ${fmt(s)}–${fmt(e)}. Перетащите, чтобы сдвинуть, Enter — изменить.`)}
                      onPointerDown={(ev) => down(ev, b, "move")} onPointerMove={move} onPointerUp={() => up(b)}
                      onPointerCancel={() => { dragRef.current = null; setDrag(null); }} onKeyDown={(ev) => keyMove(ev, b)}>
                      <span className="tl-grip l" onPointerDown={(ev) => down(ev, b, "start")} />
                      <span className="tl-ico"><Icon name={isDone ? "check" : off ? "unlock" : "lock"} size={13} /></span>
                      <span className="tl-txt"><b>{name}</b><small>{fmt(s)}–{fmt(e)}</small></span>
                      <span className="tl-grip r" onPointerDown={(ev) => down(ev, b, "end")} />
                      {d && <span className="tl-tip">{fmt(s)}–{fmt(e)}</span>}
                    </div>
                  );
                })}
                {r.date === today && now >= rs && now <= re && <span className="tl-now" style={{ left: `${pct(now)}%` }} />}
              </div>
            </div>
          );
        })}
      </div>
      <div className="tl-legend">
        <span><i className="lg-ink" />{byGroup ? L("Lesson (phones locked)", "Dərs (telefonlar kilidli)", "Урок (телефоны заблокированы)") : LOCKED()}</span>
        <span><i className="lg-done" />{L("Done", "Bitib", "Прошло")}</span>
        {!byGroup && <span><i className="lg-break" />{BREAK()}</span>}
        <span><i className="lg-special" />{byGroup ? L("Outside special hours", "Xüsusi saatlardan kənar", "Вне особых часов") : SPECIAL()}</span>
        <span><i className="lg-off" />{L("Not on this date", "Bu tarixdə yoxdur", "Не в эту дату")}</span>
        <span><i className="lg-now" />{L("Now", "İndi", "Сейчас")}</span>
      </div>
    </div>
  );
}

// =====================================================================================================
// Agenda
// =====================================================================================================
function Agenda({ week, blocks, byGroup, exByDay, classById, today, sel, onOpen, onException }: {
  week: string[]; blocks: Blk[]; byGroup: boolean; exByDay: Map<string, ScheduleException>; classById: Map<string, ClassRow>; today: string; sel: string;
  onOpen: (b: Blk) => void; onException: (ex: ScheduleException) => void;
}) {
  const days = week.filter((d) => blocks.some((b) => b.weekday === dow(d)) || exByDay.has(d) || (dow(d) >= 1 && dow(d) <= 5));
  return (
    <div className="agenda">
      {days.map((d) => {
        const ex = exByDay.get(d);
        const list = blocks.filter((b) => b.weekday === dow(d)).sort((a, b) => a.start - b.start || (classById.get(a.classId!)?.name ?? "").localeCompare(classById.get(b.classId!)?.name ?? ""));
        return (
          <section key={d} className={"ag-day" + (d === sel ? " sel" : "")}>
            <header><b>{WEEKDAYS[dow(d)]}</b><span className="muted">{dayMonth(d)}</span>{d === today && <span className="badge plain">{TODAY()}</span>}
              {ex && <button className={"badge " + (ex.closed ? "warn" : "plain")} onClick={() => onException(ex)}>
                {ex.closed ? NO_SCHOOL() : `${SPECIAL()} ${fmt(toMin(ex.start_time!))}–${fmt(toMin(ex.end_time!))}`}{ex.note ? ` · ${ex.note}` : ""}</button>}</header>
            {ex && !ex.closed && !byGroup && <button className="ag-item special" onClick={() => onException(ex)}>
              <span className="ag-time">{fmt(toMin(ex.start_time!))}–{fmt(toMin(ex.end_time!))}</span><span className="ag-what">{L("Special hours (this date only)", "Xüsusi saatlar (yalnız bu tarix)", "Особые часы (только эта дата)")}</span>
              <span className="muted small">{dur(toMin(ex.end_time!) - toMin(ex.start_time!))}</span></button>}
            {list.length === 0 && <p className="muted small">{byGroup ? L("No lessons.", "Dərs yoxdur.", "Уроков нет.") : L("No hours.", "Saat yoxdur.", "Часов нет.")}</p>}
            {list.map((b, i) => {
              const prev = list[i - 1], gap = !byGroup && prev ? b.start - prev.end : 0;
              return (
                <div key={b.id}>
                  {gap > 0 && gap <= MAX_BREAK && !ex && <div className="ag-break"><Icon name="coffee" size={14} /> {BREAK()} {fmt(prev.end)}–{fmt(b.start)}</div>}
                  <button className={"ag-item" + (ex && (ex.closed || !byGroup || toMin(ex.end_time!) <= b.start || toMin(ex.start_time!) >= b.end) ? " off" : "")} onClick={() => onOpen(b)}>
                    <span className="ag-time">{fmt(b.start)}–{fmt(b.end)}</span>
                    <span className="ag-what">{byGroup ? classById.get(b.classId!)?.name ?? LESSON() : LOCKED()}</span>
                    <span className="muted small">{dur(b.end - b.start)}</span>
                  </button>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}

// =====================================================================================================
// Side sheet: add / edit
// =====================================================================================================
type SaveFn = (op: PromiseLike<{ error: { message: string } | null }>) => Promise<boolean>;
function ScheduleSheet({ sheet, onClose, org, byGroup, classes, blocks, groupWord, save, toast, removeBlock, moveBlock }: {
  sheet: Sheet; onClose: () => void; org: ReturnType<typeof useOrg>; byGroup: boolean; classes: ClassRow[]; blocks: Blk[]; groupWord: string;
  save: SaveFn; toast: ReturnType<typeof useToast>; removeBlock: (b: Blk) => Promise<void>;
  moveBlock: (b: Blk, s: number, e: number, before: { start: number; end: number }) => Promise<void>;
}) {
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [onClose]);
  const [tab, setTab] = useState(sheet.type === "add" ? sheet.tab : "hours");
  const [err, setErr] = useState<string | null>(null);

  // add hours / lesson
  const a = sheet.type === "add" ? sheet : null;
  // A click on an empty spot (or "Add lesson" on a chosen day) passes that weekday; "Add hours" starts with Mon–Fri.
  const [days, setDays] = useState<number[]>(a?.weekday !== undefined ? [a.weekday] : [1, 2, 3, 4, 5]);
  const [start, setStart] = useState(a?.start !== undefined ? fmt(a.start) : byGroup ? "09:00" : "08:00");
  const [end, setEnd] = useState(a?.start !== undefined ? fmt(Math.min(a.start + 60, 24 * 60 - 1)) : byGroup ? "10:30" : "15:00");
  const [classId, setClassId] = useState(a?.classId ?? classes[0]?.id ?? "");
  // break
  const [bStart, setBStart] = useState("12:00"); const [bEnd, setBEnd] = useState("12:45");
  // closed / special day
  const ex0 = sheet.type === "exception" ? sheet.ex : null;
  const [day, setDay] = useState(ex0?.day ?? (a?.date ?? ""));
  const [closed, setClosed] = useState(ex0 ? ex0.closed : true);
  const [xs, setXs] = useState(ex0?.start_time ? ex0.start_time.slice(0, 5) : "08:00");
  const [xe, setXe] = useState(ex0?.end_time ? ex0.end_time.slice(0, 5) : "12:00");
  const [note, setNote] = useState(ex0?.note ?? "");
  // edit block
  const blk = sheet.type === "block" ? sheet.blk : null;
  const [es, setEs] = useState(blk ? fmt(blk.start) : ""); const [ee, setEe] = useState(blk ? fmt(blk.end) : "");

  const dayPicker = (v: number[], set: (x: number[]) => void) => (
    <div className="day-pick">{ORDER.map((d) => (
      <button type="button" key={d} className={v.includes(d) ? "on" : ""} aria-pressed={v.includes(d)}
        onClick={() => set(v.includes(d) ? v.filter((x) => x !== d) : [...v, d])}>{SHORT[d]}</button>))}</div>
  );

  async function addHours(e: React.FormEvent) {
    e.preventDefault(); setErr(null);
    const s = toMin(start), en = toMin(end);
    if (en <= s) return setErr(END_AFTER());
    if (!days.length) return setErr(L("Pick at least one day.", "Ən azı bir gün seçin.", "Выберите хотя бы один день."));
    if (byGroup && !classId) return setErr(L(`Pick a ${groupWord.toLowerCase()}.`, `${groupWord} seçin.`, `Выберите: ${groupWord.toLowerCase()}.`));
    const kind: Kind = byGroup ? "class" : "school";
    for (const d of days) {
      const clash = overlaps(blocks.filter((b) => b.kind === kind && b.weekday === d && (!byGroup || b.classId === classId)), s, en);
      if (clash) return setErr(L(`${WEEKDAYS[d]} already has ${fmt(clash.start)}–${fmt(clash.end)} there. Change the times or edit that block.`, `${WEEKDAYS[d]} günü artıq ${fmt(clash.start)}–${fmt(clash.end)} var. Vaxtı dəyişin və ya həmin bloku redaktə edin.`, `В ${WEEKDAYS[d].toLowerCase()} уже есть ${fmt(clash.start)}–${fmt(clash.end)}. Измените время или отредактируйте тот блок.`));
    }
    const rows = days.map((d) => ({ ...(byGroup ? { class_id: classId } : { org_id: org.id }), weekday: d, start_time: start, end_time: end }));
    const tblName = byGroup ? "class_schedule_blocks" : "schedule_blocks";
    const res = await supabase.from(tblName).insert(rows).select("id");
    if (res.error) return setErr(friendly(res.error.message));
    await save(Promise.resolve({ error: null }));
    const ids = (res.data ?? []).map((x: { id: string }) => x.id);
    onClose();
    toast({ text: L(`Added ${start}–${end} on ${days.length === 1 ? WEEKDAYS[days[0]] + "s" : `${days.length} days`}`, `Əlavə olundu: ${start}–${end}, ${days.length === 1 ? WEEKDAYS[days[0]] : `${days.length} gün`}`, `Добавлено ${start}–${end}: ${days.length === 1 ? WEEKDAYS[days[0]].toLowerCase() : `${days.length} дн.`}`), undo: async () => {
      if (await save(supabase.from(tblName).delete().in("id", ids))) toast({ text: REMOVED_AGAIN() });
    } });
  }

  async function addBreak(e: React.FormEvent) {
    e.preventDefault(); setErr(null);
    const s = toMin(bStart), en = toMin(bEnd);
    if (en <= s) return setErr(L("The break must end after it starts.", "Fasilə başladıqdan sonra bitməlidir.", "Перемена должна заканчиваться после начала."));
    const hit = blocks.filter((b) => b.kind === "school" && days.includes(b.weekday) && b.start < en && b.end > s);
    if (!hit.length) return setErr(L("No hours cover that time on the days you picked.", "Seçdiyiniz günlərdə bu vaxtı əhatə edən saat yoxdur.", "В выбранные дни нет часов на это время."));
    const parts = hit.flatMap((b) => [
      ...(b.start < s ? [{ org_id: org.id, weekday: b.weekday, start_time: fmt(b.start), end_time: bStart }] : []),
      ...(b.end > en ? [{ org_id: org.id, weekday: b.weekday, start_time: bEnd, end_time: fmt(b.end) }] : []),
    ]);
    const del = await supabase.from("schedule_blocks").delete().in("id", hit.map((b) => b.id));
    if (del.error) return setErr(del.error.message);
    let ids: string[] = [];
    if (parts.length) {
      const ins = await supabase.from("schedule_blocks").insert(parts).select("id");
      if (ins.error) { await supabase.from("schedule_blocks").insert(hit.map((b) => ({ org_id: org.id, weekday: b.weekday, start_time: fmt(b.start), end_time: fmt(b.end) }))); return setErr(ins.error.message); }
      ids = (ins.data ?? []).map((x: { id: string }) => x.id);
    }
    await save(Promise.resolve({ error: null }));
    onClose();
    toast({ text: L(`Break ${bStart}–${bEnd} added`, `Fasilə ${bStart}–${bEnd} əlavə olundu`, `Перемена ${bStart}–${bEnd} добавлена`), undo: async () => {
      if (ids.length) await supabase.from("schedule_blocks").delete().in("id", ids);
      if (await save(supabase.from("schedule_blocks").insert(hit.map((b) => ({ org_id: org.id, weekday: b.weekday, start_time: fmt(b.start), end_time: fmt(b.end) }))))) toast({ text: L("Break removed", "Fasilə silindi", "Перемена убрана") });
    } });
  }

  async function saveDay(e: React.FormEvent) {
    e.preventDefault(); setErr(null);
    if (!day) return setErr(L("Pick a date.", "Tarix seçin.", "Выберите дату."));
    if (!closed && toMin(xe) <= toMin(xs)) return setErr(END_AFTER());
    const row = { org_id: org.id, day, closed, start_time: closed ? null : xs, end_time: closed ? null : xe, note: note.trim() || null };
    // A different date than before: the old date is removed (it is a move).
    if (ex0 && ex0.day !== day) { const d = await supabase.from("schedule_exceptions").delete().eq("id", ex0.id); if (d.error) return setErr(d.error.message); }
    if (!(await save(supabase.from("schedule_exceptions").upsert(row, { onConflict: "org_id,day" })))) return;
    onClose();
    toast({ text: `${dayMonth(day)}: ${closed ? NO_SCHOOL().toLowerCase() : `${SPECIAL().toLowerCase()} ${xs}–${xe}`}`, undo: ex0 ? async () => {
      if (ex0.day !== day) await supabase.from("schedule_exceptions").delete().eq("org_id", org.id).eq("day", day);
      if (await save(supabase.from("schedule_exceptions").upsert({ org_id: org.id, day: ex0.day, closed: ex0.closed, start_time: ex0.start_time, end_time: ex0.end_time, note: ex0.note }, { onConflict: "org_id,day" }))) toast({ text: L("Changes undone", "Dəyişikliklər geri alındı", "Изменения отменены") });
    } : async () => {
      if (await save(supabase.from("schedule_exceptions").delete().eq("org_id", org.id).eq("day", day))) toast({ text: REMOVED_AGAIN() });
    } });
  }
  async function removeDay() {
    if (!ex0) return;
    if (!(await save(supabase.from("schedule_exceptions").delete().eq("id", ex0.id)))) return;
    onClose();
    toast({ text: L(`${dayMonth(ex0.day)} back to normal hours`, `${dayMonth(ex0.day)} adi saatlara qayıtdı`, `${dayMonth(ex0.day)}: снова обычные часы`), undo: async () => {
      if (await save(supabase.from("schedule_exceptions").upsert({ org_id: org.id, day: ex0.day, closed: ex0.closed, start_time: ex0.start_time, end_time: ex0.end_time, note: ex0.note }, { onConflict: "org_id,day" }))) toast({ text: L("Restored", "Bərpa olundu", "Восстановлено") });
    } });
  }
  async function saveBlock(e: React.FormEvent) {
    e.preventDefault(); if (!blk) return; setErr(null);
    const s = toMin(es), en = toMin(ee);
    if (en <= s) return setErr(END_AFTER());
    const clash = overlaps(blocks.filter((b) => b.kind === blk.kind && b.weekday === blk.weekday && b.classId === blk.classId), s, en, blk.id);
    if (clash) return setErr(L(`That would overlap ${fmt(clash.start)}–${fmt(clash.end)}.`, `Bu ${fmt(clash.start)}–${fmt(clash.end)} ilə üst-üstə düşərdi.`, `Это пересекается с ${fmt(clash.start)}–${fmt(clash.end)}.`));
    onClose();
    if (s !== blk.start || en !== blk.end) await moveBlock(blk, s, en, { start: blk.start, end: blk.end });
  }

  const cls = blk?.classId ? classes.find((c) => c.id === blk.classId) : undefined;
  const heading = sheet.type === "block" ? (byGroup ? `${cls?.name ?? LESSON()}, ${WEEKDAYS[blk!.weekday]}` : L(`${WEEKDAYS[blk!.weekday]} hours`, `${WEEKDAYS[blk!.weekday]}: saatlar`, `${WEEKDAYS[blk!.weekday]}: часы`))
    : sheet.type === "exception" ? `${WEEKDAYS[dow(ex0!.day)]} ${dayMonth(ex0!.day)}` : L(byGroup ? "Add to the schedule" : "Add to the timetable", "Cədvələ əlavə et", "Добавить в расписание");

  return (
    <>
      <div className="sheet-scrim" onClick={onClose} />
      <aside className="sheet" role="dialog" aria-modal="true" aria-label={heading}>
        <div className="sheet-head"><h2>{heading}</h2><button className="tb-round small-round" aria-label={L("Close", "Bağla", "Закрыть")} onClick={onClose}><Icon name="x" size={16} /></button></div>

        {sheet.type === "add" && <div className="seg sheet-tabs" role="tablist">
          <button role="tab" aria-selected={tab === "hours"} className={tab === "hours" ? "on" : ""} onClick={() => { setTab("hours"); setErr(null); }}>{byGroup ? LESSON() : L("Hours", "Saatlar", "Часы")}</button>
          {!byGroup && <button role="tab" aria-selected={tab === "break"} className={tab === "break" ? "on" : ""} onClick={() => { setTab("break"); setErr(null); }}>{BREAK()}</button>}
          <button role="tab" aria-selected={tab === "day"} className={tab === "day" ? "on" : ""} onClick={() => { setTab("day"); setErr(null); }}>{L("Closed / special day", "Qeyri-iş / xüsusi gün", "Выходной / особый день")}</button>
        </div>}

        {sheet.type === "block" && blk && <form className="stack" onSubmit={saveBlock}>
          <p className="muted small">{L(`This repeats every ${WEEKDAYS[blk.weekday]}${byGroup ? ` for ${cls?.name ?? "this group"}` : ""}. For one date only, add a closed or special day instead.`,
            `Bu hər ${WEEKDAYS[blk.weekday].toLowerCase()} təkrarlanır${byGroup ? ` (${cls?.name ?? "bu qrup"})` : ""}. Yalnız bir tarix üçün qeyri-iş və ya xüsusi gün əlavə edin.`,
            `Повторяется каждую неделю (${WEEKDAYS[blk.weekday].toLowerCase()})${byGroup ? ` для ${cls?.name ?? "этой группы"}` : ""}. Для одной даты добавьте выходной или особый день.`)}</p>
          <div className="row"><label style={{ flex: 1 }}>{STARTS()}<input type="time" value={es} onChange={(e) => setEs(e.target.value)} required /></label>
            <label style={{ flex: 1 }}>{ENDS()}<input type="time" value={ee} onChange={(e) => setEe(e.target.value)} required /></label></div>
          {err && <p className="error small">{err}</p>}
          <div className="row"><button>{SAVE()}</button><span className="spacer" />
            <button type="button" className="secondary danger-text" onClick={() => removeBlock(blk)}><Icon name="trash" size={15} /> {REMOVE()}</button></div>
        </form>}

        {sheet.type === "add" && tab === "hours" && <form className="stack" onSubmit={addHours}>
          {byGroup && <label>{groupWord}<select value={classId} onChange={(e) => setClassId(e.target.value)}>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}{c.subject ? ` · ${c.subject}` : ""}</option>)}</select></label>}
          <label>{DAYS()}{dayPicker(days, setDays)}</label>
          <div className="row"><label style={{ flex: 1 }}>{STARTS()}<input type="time" value={start} onChange={(e) => setStart(e.target.value)} required /></label>
            <label style={{ flex: 1 }}>{ENDS()}<input type="time" value={end} onChange={(e) => setEnd(e.target.value)} required /></label></div>
          <p className="muted small">{byGroup ? L("Phones of this group's students lock during the lesson, every week on the days you pick.", "Bu qrupun şagirdlərinin telefonları seçdiyiniz günlərdə hər həftə dərs zamanı kilidlənir.", "Телефоны учеников группы блокируются во время урока каждую неделю в выбранные дни.")
            : L("Phones lock during these hours every week on the days you pick.", "Telefonlar seçdiyiniz günlərdə hər həftə bu saatlarda kilidlənir.", "Телефоны блокируются в эти часы каждую неделю в выбранные дни.")}</p>
          {err && <p className="error small">{err}</p>}
          <div><button><Icon name="plus" size={15} /> {byGroup ? ADD_LESSON() : ADD_HOURS()}</button></div>
        </form>}

        {sheet.type === "add" && tab === "break" && <form className="stack" onSubmit={addBreak}>
          <p className="muted small">{L("Phones unlock during a break, then lock again. Adding a break splits the day's hours around it.", "Fasilədə telefonlar açılır, sonra yenidən kilidlənir. Fasilə günün saatlarını iki hissəyə bölür.", "На перемене телефоны открываются, потом снова блокируются. Перемена делит часы дня на две части.")}</p>
          <label>{DAYS()}{dayPicker(days, setDays)}</label>
          <div className="row"><label style={{ flex: 1 }}>{L("From", "Başlanğıc", "С")}<input type="time" value={bStart} onChange={(e) => setBStart(e.target.value)} required /></label>
            <label style={{ flex: 1 }}>{L("To", "Son", "До")}<input type="time" value={bEnd} onChange={(e) => setBEnd(e.target.value)} required /></label></div>
          {err && <p className="error small">{err}</p>}
          <div><button><Icon name="coffee" size={15} /> {L("Add break", "Fasilə əlavə et", "Добавить перемену")}</button></div>
        </form>}

        {((sheet.type === "add" && tab === "day") || sheet.type === "exception") && <form className="stack" onSubmit={saveDay}>
          <label>{L("Date", "Tarix", "Дата")}<input type="date" value={day} onChange={(e) => setDay(e.target.value)} required /></label>
          <div className="seg" role="radiogroup">
            <button type="button" role="radio" aria-checked={closed} className={closed ? "on" : ""} onClick={() => setClosed(true)}>{NO_SCHOOL()}</button>
            <button type="button" role="radio" aria-checked={!closed} className={!closed ? "on" : ""} onClick={() => setClosed(false)}>{L("Different hours", "Başqa saatlar", "Другие часы")}</button>
          </div>
          {!closed && <div className="row"><label style={{ flex: 1 }}>{STARTS()}<input type="time" value={xs} onChange={(e) => setXs(e.target.value)} required /></label>
            <label style={{ flex: 1 }}>{ENDS()}<input type="time" value={xe} onChange={(e) => setXe(e.target.value)} required /></label></div>}
          <p className="muted small">{closed ? L("Phones stay unlocked all day.", "Telefonlar bütün gün açıq qalır.", "Телефоны не блокируются весь день.")
            : byGroup ? L("Only lessons inside these hours lock phones on that day.", "O gün yalnız bu saatlardakı dərslər telefonları kilidləyir.", "В этот день телефоны блокируют только уроки внутри этих часов.")
            : L("Phones lock only during these hours on that day, instead of the weekly hours.", "O gün telefonlar həftəlik saatların yerinə yalnız bu saatlarda kilidlənir.", "В этот день телефоны блокируются только в эти часы вместо обычных.")}</p>
          <label>{L("Note", "Qeyd", "Заметка")}<input placeholder={L("e.g. Novruz holiday", "məs. Novruz bayramı", "напр. праздник Новруз")} value={note} onChange={(e) => setNote(e.target.value)} /></label>
          {err && <p className="error small">{err}</p>}
          <div className="row"><button>{ex0 ? SAVE() : L("Add day", "Gün əlavə et", "Добавить день")}</button><span className="spacer" />
            {ex0 && <button type="button" className="secondary danger-text" onClick={removeDay}><Icon name="trash" size={15} /> {REMOVE()}</button>}</div>
        </form>}
      </aside>
    </>
  );
}
