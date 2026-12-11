import { supabase, check } from "./supabase";
import { ago } from "./format";
import { L, locale, tri } from "../site/i18n";
import type { Device, IssueType, Organization } from "./types";

/**
 * Live picture of a school: every student with one plain-language status, built from the phones' heartbeats,
 * open 15-minute alerts, classes and today's school hours. Used by Today and the live class view.
 */

export type LiveState = "locked" | "in_zone" | "outside" | "app_off" | "absent" | "offline" | "waiting" | "no_phone";
export type Tone = "ok" | "warn" | "bad" | "";

export const STATE_LABEL = tri<LiveState>({
  locked: ["Locked in zone", "Zonada kilidli", "Заблокирован в зоне"],
  in_zone: ["In zone", "Zonada", "В зоне"],
  outside: ["Outside zone", "Zonadan kənarda", "Вне зоны"],
  app_off: ["App off", "Tətbiq sönülü", "Приложение выкл."],
  absent: ["Not seen today", "Bu gün görünməyib", "Сегодня не появлялся"],
  offline: ["No signal", "Siqnal yoxdur", "Нет сигнала"],
  waiting: ["Phone waiting", "Telefon gözləyir", "Телефон ждёт"],
  no_phone: ["Not set up", "Qurulmayıb", "Не настроен"],
});

export interface LiveStudent {
  id: string;
  name: string;
  email: string;
  initials: string;
  homeroomId: string | null;
  homeroom: string | null;
  classIds: string[];
  device: Device | null;
  state: LiveState;
  tone: Tone;
  detail: string;
  issue: { type: IssueType; deadline_at: string } | null;
  needsAttention: boolean;
}

export interface LiveClass {
  id: string; name: string; kind: "homeroom" | "subject"; subject: string | null; leader: string | null;
  students: number; inZone: number; locked: number; attention: number;
}

export interface LiveSchool {
  students: LiveStudent[];
  classes: LiveClass[];
  inHours: boolean;
  todayRanges: string[];
  waiting: number;
}

/** Local weekday (0 = Sunday), minutes after midnight and YYYY-MM-DD in the school's time zone. */
export function schoolClock(tz: string, at = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, weekday: "short", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(at);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { weekday, minutes: Number(get("hour")) * 60 + Number(get("minute")), date: `${get("year")}-${get("month")}-${get("day")}` };
}

/** During school hours a phone that hasn't checked in for this long is shown as "No signal", not "Locked". */
export const STALE_MINUTES = 10;

const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
export const initialsOf = (name: string) =>
  name.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "?";

export async function loadLive(org: Organization): Promise<LiveSchool> {
  const clock = schoolClock(org.timezone);
  const [studentsRes, devicesRes, issuesRes, classesRes, blocksRes, exRes] = await Promise.all([
    supabase.from("profiles").select("id,email,full_name").eq("org_id", org.id).eq("role", "student").is("removed_at", null).order("full_name"),
    supabase.from("devices").select("*").eq("org_id", org.id).in("status", ["approved", "pending"]),
    supabase.from("open_issues").select("student_id,type,deadline_at").eq("org_id", org.id).is("resolved_at", null).is("violation_id", null),
    supabase.from("classes").select("id,name,kind,subject,teacher:profiles!classes_teacher_id_fkey(full_name,email)").eq("org_id", org.id).order("name"),
    supabase.from("schedule_blocks").select("weekday,start_time,end_time").eq("org_id", org.id).eq("weekday", clock.weekday).order("start_time"),
    supabase.from("schedule_exceptions").select("day,closed,start_time,end_time").eq("org_id", org.id).eq("day", clock.date),
  ]);
  const students = check(studentsRes) as { id: string; email: string; full_name: string | null }[];
  const devices = check(devicesRes) as Device[];
  const issues = check(issuesRes) as { student_id: string; type: IssueType; deadline_at: string }[];
  const classes = check(classesRes) as unknown as { id: string; name: string; kind: "homeroom" | "subject"; subject: string | null;
    teacher: { full_name: string | null; email: string } | null }[];
  const blocks = check(blocksRes) as { start_time: string; end_time: string }[];
  const exception = (check(exRes) as { closed: boolean; start_time: string | null; end_time: string | null }[])[0];
  const members = classes.length
    ? check(await supabase.from("class_members").select("class_id,student_id").in("class_id", classes.map((c) => c.id))) as { class_id: string; student_id: string }[]
    : [];

  // Today's hours (a special day replaces the weekly hours).
  let ranges: [number, number][] = blocks.map((b) => [toMin(b.start_time), toMin(b.end_time)]);
  if (exception) ranges = exception.closed || !exception.start_time || !exception.end_time ? [] : [[toMin(exception.start_time), toMin(exception.end_time)]];
  const inHours = ranges.some(([a, b]) => clock.minutes >= a && clock.minutes < b);
  const fmt = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  const todayRanges = ranges.map(([a, b]) => `${fmt(a)}–${fmt(b)}`);

  const homerooms = new Map(classes.filter((c) => c.kind === "homeroom").map((c) => [c.id, c.name]));

  const live: LiveStudent[] = students.map((s) => {
    const name = s.full_name?.trim() || s.email;
    const approved = devices.find((d) => d.student_id === s.id && d.status === "approved") ?? null;
    const pending = devices.find((d) => d.student_id === s.id && d.status === "pending") ?? null;
    const issue = issues.find((i) => i.student_id === s.id) ?? null;
    const mine = members.filter((m) => m.student_id === s.id).map((m) => m.class_id);
    const homeroomId = mine.find((id) => homerooms.has(id)) ?? null;

    let state: LiveState, tone: Tone, detail: string;
    const seenToday = approved?.last_seen_at ? schoolClock(org.timezone, new Date(approved.last_seen_at)).date === clock.date : false;
    const minutesSince = approved?.last_seen_at ? (Date.now() - new Date(approved.last_seen_at).getTime()) / 60000 : Infinity;

    if (!approved) {
      [state, tone, detail] = pending ? ["waiting", "warn", L("Waiting for you to approve the phone", "Telefonun təsdiqini gözləyir", "Ждёт, пока вы одобрите телефон")] : ["no_phone", "", L("Hasn't set up the app yet", "Tətbiqi hələ qurmayıb", "Ещё не настроил приложение")];
    } else if (issue?.type === "left_campus" || (inHours && approved.on_campus === false)) {
      state = "outside"; tone = inHours ? "bad" : "";
      const ends = issue ? new Date(issue.deadline_at).toLocaleTimeString(locale(), { timeZone: org.timezone, hour: "2-digit", minute: "2-digit" }) : "";
      detail = issue ? L(`Left the zone · alert ends ${ends}`, `Zonanı tərk edib · xəbərdarlıq ${ends}-da bitir`, `Покинул зону · тревога до ${ends}`)
        : L(`Last seen ${ago(approved.last_seen_at)}`, `Son görünmə: ${ago(approved.last_seen_at)}`, `Был в сети ${ago(approved.last_seen_at)}`);
    } else if (approved.screen_time_authorized === false || issue?.type === "screen_time_off") {
      [state, tone, detail] = ["app_off", "bad", L(`Screen Time turned off · ${ago(approved.last_seen_at)}`, `Ekran vaxtı söndürülüb · ${ago(approved.last_seen_at)}`, `Экранное время выключено · ${ago(approved.last_seen_at)}`)];
    } else if (!seenToday) {
      [state, tone, detail] = ["absent", inHours ? "warn" : "", approved.last_seen_at ? L(`Last seen ${ago(approved.last_seen_at)}`, `Son görünmə: ${ago(approved.last_seen_at)}`, `Был в сети ${ago(approved.last_seen_at)}`) : L("Never connected", "Heç qoşulmayıb", "Ни разу не подключался")];
    } else if (minutesSince > (inHours ? STALE_MINUTES : 30)) {
      // No check-in for a while: the phone may be off or offline, or Screen Time / the app was turned off.
      // Its last reported lock state can't be trusted any more, so it is never counted as "Locked".
      // If the last check-in showed a nearly empty battery, the phone most likely just died: say so, and don't sound the alarm.
      const lowBattery = approved.battery_level != null && approved.battery_level <= 10;
      [state, tone, detail] = lowBattery
        ? ["offline", inHours ? "warn" : "", L(`No check-in for ${Math.round(minutesSince)} min · battery was ${approved.battery_level}%, phone probably died`, `${Math.round(minutesSince)} dəq siqnal yoxdur · batareya ${approved.battery_level}% idi, telefon yəqin sönüb`, `Нет связи ${Math.round(minutesSince)} мин · батарея была ${approved.battery_level}%, телефон, скорее всего, сел`)]
        : ["offline", inHours ? "bad" : "", L(`No check-in for ${Math.round(minutesSince)} min · phone off, offline or app turned off`, `${Math.round(minutesSince)} dəq siqnal yoxdur · telefon sönülü, oflayn və ya tətbiq söndürülüb`, `Нет связи ${Math.round(minutesSince)} мин · телефон выключен, офлайн или приложение отключено`)];
    } else if (approved.on_campus) {
      [state, tone, detail] = approved.lock_active ? ["locked", "ok", L(`Seen ${ago(approved.last_seen_at)}`, `Görünüb: ${ago(approved.last_seen_at)}`, `Был ${ago(approved.last_seen_at)}`)] : ["in_zone", "ok", inHours ? L("In zone, apps not locked yet", "Zonada, tətbiqlər hələ kilidlənməyib", "В зоне, приложения ещё не заблокированы") : L("In the school zone", "Məktəb zonasında", "В зоне школы")];
    } else {
      [state, tone, detail] = ["outside", "", L(`Away · seen ${ago(approved.last_seen_at)}`, `Kənarda · görünüb: ${ago(approved.last_seen_at)}`, `Не в школе · был ${ago(approved.last_seen_at)}`)];
    }
    const needsAttention = tone === "bad" || (inHours && (state === "absent" || state === "offline"));
    return { id: s.id, name, email: s.email, initials: initialsOf(name), homeroomId, homeroom: homeroomId ? homerooms.get(homeroomId)! : null,
      classIds: mine, device: approved, state, tone, detail, issue: issue ? { type: issue.type, deadline_at: issue.deadline_at } : null, needsAttention };
  });

  const liveClasses: LiveClass[] = classes.map((c) => {
    const inClass = live.filter((s) => s.classIds.includes(c.id));
    return {
      id: c.id, name: c.name, kind: c.kind, subject: c.subject, leader: c.teacher?.full_name || c.teacher?.email || null,
      students: inClass.length,
      inZone: inClass.filter((s) => s.state === "locked" || s.state === "in_zone").length,
      locked: inClass.filter((s) => s.state === "locked").length,
      attention: inClass.filter((s) => s.needsAttention).length,
    };
  });

  return { students: live, classes: liveClasses, inHours, todayRanges, waiting: devices.filter((d) => d.status === "pending").length };
}
