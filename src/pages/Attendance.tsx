import { useMemo, useState } from "react";
import { L, locale } from "../site/i18n";
import { useSearchParams } from "react-router-dom";
import { supabase, check } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { ago } from "../lib/format";
import { useOrg } from "./SchoolLayout";
import { PageHeader, Help } from "../components/Help";
import { terms } from "../lib/types";
import { STATE_LABEL } from "../lib/live";
import { dayIn, isHere, seenToday as seen, type StaffStudent } from "../lib/attendance";

type Row = StaffStudent;
type Mark = "present" | "late" | "absent" | "excused";
const marks = (): { key: Mark; label: string }[] => [
  { key: "present", label: L("Present", "Var", "Есть") }, { key: "late", label: L("Late", "Gecikib", "Опоздал") },
  { key: "absent", label: L("Absent", "Yoxdur", "Нет") }, { key: "excused", label: L("Excused", "Üzrlü", "Уважительная") },
];

/** Today's attendance: automatic from the phone in the school zone, with hand marks on top. Every staff role can use it. */
export function Attendance() {
  const org = useOrg();
  const t = terms(org.edu_type);
  const [params] = useSearchParams();
  const ALL = L("All", "Hamısı", "Все");
  const [cls, setCls] = useState(params.get("class") ?? ALL);   // the teacher home links here with ?class=<name>
  const [filter, setFilter] = useState<"all" | "here" | "missing" | "marked">("all");
  const [q, setQ] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const { data, error, reload } = useAsync(async () =>
    check(await supabase.rpc("staff_students", { p_org: org.id, p_class: null })) as Row[], [org.id], 15_000);

  const tzDay = (d: Date) => dayIn(org.timezone, d);
  const today = tzDay(new Date());
  const seenToday = (r: Row) => seen(r, org.timezone);
  const here = (r: Row) => isHere(r, org.timezone);

  const classes = useMemo(() => [ALL, ...Array.from(new Set((data ?? []).flatMap((r) => (r.classes ?? "").split(", ").filter(Boolean)))).sort()], [data]);
  const rows = (data ?? []).filter((r) =>
    (cls === ALL || (r.classes ?? "").split(", ").includes(cls)) &&
    (!q || r.name.toLowerCase().includes(q.toLowerCase()) || r.email.includes(q.toLowerCase())) &&
    (filter === "all" || (filter === "here" && here(r)) || (filter === "missing" && !here(r) && r.early_leave?.status !== "approved") || (filter === "marked" && !!r.mark)));
  const all = data ?? [];
  const nHere = all.filter(here).length;
  const nLeft = all.filter((r) => r.early_leave?.status === "approved").length;
  const nAA = all.filter((r) => r.device?.always_allowed_checked_at && tzDay(new Date(r.device.always_allowed_checked_at)) === today).length;

  async function mark(r: Row, status: Mark | "clear") {
    setErr(null);
    const { error } = await supabase.rpc("attendance_mark", { p_student: r.id, p_status: status, p_note: null });
    if (error) setErr(error.message); else reload();
  }

  function phone(r: Row) {
    const d = r.device;
    if (r.early_leave?.status === "approved") return <span className="badge plain">{L("Left early", "Erkən çıxıb", "Ушёл раньше")}</span>;
    if (!d) return <span className="muted small">{L("No phone", "Telefon yoxdur", "Нет телефона")}</span>;
    if (d.status === "pending") return <span className="badge warn">{STATE_LABEL.waiting}</span>;
    if (d.screen_time_authorized === false) return <span className="badge bad">{STATE_LABEL.app_off}</span>;
    if (!seenToday(r)) return <span className="badge">{STATE_LABEL.absent}</span>;
    if (d.on_campus) return <span className="badge ok">{d.lock_active ? STATE_LABEL.locked : STATE_LABEL.in_zone}</span>;
    return <span className={`badge ${r.in_school_hours ? "bad" : ""}`}>{r.in_school_hours ? STATE_LABEL.outside : L("Away", "Kənarda", "Не в школе")}</span>;
  }
  function alwaysAllowed(r: Row) {
    const d = r.device;
    if (!d || d.status !== "approved") return <span className="muted">—</span>;
    if (!d.always_allowed_checked_at) return <span className="badge">{L("Never checked", "Heç yoxlanmayıb", "Не проверено")}</span>;
    const isToday = tzDay(new Date(d.always_allowed_checked_at)) === today;
    if (d.always_allowed_ok === false) return <span className="badge bad" title={(d.always_allowed_extra ?? []).join(", ")}>{L("Extra apps", "Əlavə tətbiqlər", "Лишние приложения")}</span>;
    return isToday ? <span className="badge ok">{L("OK today", "Bu gün qaydasında", "Сегодня в порядке")}</span> : <span className="badge warn">{L("Last", "Son:", "Последняя:")} {ago(d.always_allowed_checked_at)}</span>;
  }

  return (
    <div>
      <PageHeader title={L("Attendance", "Davamiyyət", "Посещаемость")} subtitle={L(`Automatic from each student's phone in the ${t.school.toLowerCase()} zone. Mark by hand when a phone is missing or wrong.`,
        `${t.school} zonasındakı hər şagirdin telefonuna görə avtomatik. Telefon yoxdursa və ya səhv göstərirsə, əl ilə qeyd edin.`,
        `Автоматически по телефону каждого ученика в зоне. Отмечайте вручную, если телефона нет или он показывает неверно.`)}
        action={<div className="row"><input placeholder={L("Search name or email", "Ad və ya e-poçt axtar", "Поиск по имени или почте")} value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="secondary" onClick={reload}>{L("Refresh", "Yenilə", "Обновить")}</button></div>} />
      <div className="stats">
        <div className="stat good"><span className="lbl">{L("Here", "Burada", "Здесь")}</span><span className="num">{nHere}</span><small className="muted">{L(`of ${all.length}`, `${all.length} nəfərdən`, `из ${all.length}`)}</small></div>
        <div className="stat"><span className="lbl">{L("Not here", "Burada deyil", "Нет на месте")}</span><span className="num">{all.length - nHere - nLeft}</span></div>
        <div className="stat"><span className="lbl">{L("Left early", "Erkən çıxıb", "Ушли раньше")}</span><span className="num">{nLeft}</span></div>
        <div className="stat"><span className="lbl">{L("Always Allowed checked", "«Həmişə icazəli» yoxlanıb", "«Разрешённые всегда» проверены")} <Help>{L("Students check Screen Time › Always Allowed every school day from a screenshot. Only Phone may be there.", "Şagirdlər hər dərs günü Ekran vaxtı › Həmişə icazəli siyahısını ekran şəkli ilə yoxlayır. Orada yalnız Telefon ola bilər.", "Каждый учебный день ученики проверяют Экранное время › Разрешённые всегда по скриншоту. Там может быть только Телефон.")}</Help></span>
          <span className="num">{nAA}</span><small className="muted">{L("today", "bu gün", "сегодня")}</small></div>
      </div>
      <div className="row" style={{ marginBottom: 12, flexWrap: "wrap" }}>
        {(classes.length > 2 || cls !== ALL) && <select value={cls} onChange={(e) => setCls(e.target.value)}>{classes.map((c) => <option key={c}>{c}</option>)}</select>}
        <div className="seg">
          {([["all", L("Everyone", "Hamı", "Все")], ["here", L("Here", "Burada", "Здесь")], ["missing", L("Not here", "Burada deyil", "Нет на месте")], ["marked", L("Marked by hand", "Əl ilə qeyd", "Отмечены вручную")]] as const).map(([k, l]) =>
            <button key={k} className={filter === k ? "on" : ""} onClick={() => setFilter(k)}>{l}</button>)}
        </div>
      </div>
      {(error || err) && <p className="error">{error || err}</p>}
      <table>
        <thead><tr><th>{t.student}</th>{org.uses_classes !== false && <th>{org.schedule_by_group ? t.groups : t.group}</th>}<th>{L("Phone", "Telefon", "Телефон")}</th><th>{L("Always Allowed", "Həmişə icazəli", "Всегда разреш.")}</th><th>{L("Today", "Bu gün", "Сегодня")}</th></tr></thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={5} className="muted">{data ? L("Nobody matches.", "Uyğun gələn yoxdur.", "Никого не найдено.") : L("Loading…", "Yüklənir…", "Загрузка…")}</td></tr>}
          {rows.map((r) => (
            <tr key={r.id}>
              <td><strong>{r.name}</strong><div className="muted small">{r.device?.last_seen_at ? L(`Last check-in ${ago(r.device.last_seen_at)}`, `Son siqnal: ${ago(r.device.last_seen_at)}`, `Последняя связь: ${ago(r.device.last_seen_at)}`) : r.email}</div></td>
              {org.uses_classes !== false && <td className="small">{r.classes ?? <span className="muted">—</span>}</td>}
              <td>{phone(r)}</td>
              <td>{alwaysAllowed(r)}</td>
              <td>
                <div className="seg small-seg">
                  {marks().map((m) => <button key={m.key} className={r.mark?.status === m.key ? "on" : ""}
                    onClick={() => mark(r, r.mark?.status === m.key ? "clear" : m.key)}>{m.label}</button>)}
                </div>
                {r.mark && <div className="muted small" style={{ marginTop: 4 }}>{L("By", "Qeyd edən:", "Отметил:")} {r.mark.marked_by ?? L("staff", "əməkdaş", "сотрудник")} · {new Date(r.mark.marked_at)
                  .toLocaleTimeString(locale(), { timeZone: org.timezone, hour: "numeric", minute: "2-digit" })}</div>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">{L("Updates every 15 seconds. Click a mark again to clear it and go back to the phone's automatic check.", "Hər 15 saniyədən bir yenilənir. Qeydi silib telefonun avtomatik yoxlamasına qayıtmaq üçün ona yenidən klikləyin.", "Обновляется каждые 15 секунд. Нажмите на отметку ещё раз, чтобы снять её и вернуться к автоматической проверке.")}</p>
    </div>
  );
}
