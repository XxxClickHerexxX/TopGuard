import { useState } from "react";
import { L } from "../site/i18n";
import { supabase, check } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { when } from "../lib/format";
import { useOrg } from "./SchoolLayout";
import { VIOLATION_LABEL, VIOLATION_STATUS_LABEL, type IssueType, type Violation, type ViolationStatus } from "../lib/types";
import { PageHeader } from "../components/Help";
import { Icon } from "../components/Icon";
import { FilterChips, LiveDot } from "../components/Live";

type Row = Violation & { student: { email: string; full_name: string | null; parent_name: string | null; parent_phone: string | null } | null };

const ICON: Record<IssueType, string> = { left_campus: "map", screen_time_off: "shield", daily_check_failed: "alert" };

/** Violations with a simple follow-up: Open → Parent notified → Resolved, plus a school note. */
export function Violations() {
  const org = useOrg();
  const [status, setStatus] = useState<ViolationStatus | "all">("open");
  const [type, setType] = useState<IssueType | "">("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error2, setError2] = useState<string | null>(null);

  const { data, error, reload } = useAsync(async () => {
    let q = supabase.from("violations")
      .select("*,student:profiles!violations_student_id_fkey(email,full_name,parent_name,parent_phone)")
      .eq("org_id", org.id).order("recorded_at", { ascending: false }).limit(300);
    if (type) q = q.eq("type", type);
    return check(await q) as unknown as Row[];
  }, [org.id, type], 20_000);

  const st = (v: Row): ViolationStatus => v.status ?? "open";
  const rows = (data ?? []).filter((v) => status === "all" || st(v) === status);
  const count = (s: ViolationStatus) => (data ?? []).filter((v) => st(v) === s).length;

  async function move(v: Row, next: ViolationStatus) {
    setBusy(v.id); setError2(null);
    const { error } = await supabase.rpc("set_violation_status", { p_violation: v.id, p_status: next, p_note: notes[v.id] ?? null });
    setBusy(null);
    if (error) setError2(error.message); else { setNotes({ ...notes, [v.id]: "" }); reload(); }
  }

  return (
    <div>
      <PageHeader title={L("Violations", "Pozuntular", "Нарушения")} subtitle={L("When a phone leaves the zone or stops locking during school hours. Each one is emailed to the student; follow up and close it here.", "Telefon dərs saatlarında zonanı tərk edəndə və ya kilidlənməyi dayandıranda. Hər biri şagirdə e-poçtla göndərilir; burada izləyin və bağlayın.", "Когда телефон во время уроков покидает зону или перестаёт блокироваться. Каждое письмом уходит ученику; разберите и закройте его здесь.")}
        action={<LiveDot />} />
      <div className="toolbar">
        <FilterChips<ViolationStatus | "all"> value={status} onChange={setStatus} options={[
          { value: "open", label: VIOLATION_STATUS_LABEL.open, count: count("open"), tone: "bad" },
          { value: "parent_notified", label: VIOLATION_STATUS_LABEL.parent_notified, count: count("parent_notified"), tone: "warn" },
          { value: "resolved", label: VIOLATION_STATUS_LABEL.resolved, count: count("resolved") },
          { value: "all", label: L("All", "Hamısı", "Все"), count: data?.length ?? 0 },
        ]} />
        <span className="spacer" />
        <select value={type} onChange={(e) => setType(e.target.value as IssueType | "")} aria-label={L("Type", "Növ", "Тип")}>
          <option value="">{L("All types", "Bütün növlər", "Все типы")}</option>
          {(Object.keys(VIOLATION_LABEL) as IssueType[]).map((t) => <option key={t} value={t}>{VIOLATION_LABEL[t]}</option>)}
        </select>
      </div>
      {(error || error2) && <p className="error">{error || error2}</p>}

      {data && rows.length === 0 ? (
        <div className="card empty"><h3>{status === "open" ? L("Nothing open", "Açıq pozuntu yoxdur", "Открытых нет") : L("Nothing here", "Burada heç nə yoxdur", "Здесь пусто")}</h3>
          <p>{status === "open" ? L("Every violation has been followed up.", "Bütün pozuntular izlənilib.", "Все нарушения разобраны.") : L("No violations match this filter.", "Bu filtrə uyğun pozuntu yoxdur.", "Нет нарушений по этому фильтру.")}</p></div>
      ) : (
        <div className="card">
          {rows.map((v) => {
            const s = st(v);
            const name = v.student?.full_name || v.student?.email || L("Student", "Şagird", "Ученик");
            return (
              <div key={v.id} className="v-card">
                <span className={`v-icon ${s}`}><Icon name={ICON[v.type]} /></span>
                <div style={{ flex: 1, minWidth: 0 }} className="stack">
                  <div className="row wrap">
                    <b>{name}</b>
                    {v.student_note && s !== "resolved" && <span className="badge warn">{L("Disputed", "Etiraz edilib", "Оспорено")}</span>}
                    <span className={`badge ${s === "open" ? "bad" : s === "parent_notified" ? "warn" : "ok"}`}>{VIOLATION_STATUS_LABEL[s]}</span>
                    <span className="spacer" />
                    <span className="muted small">{when(v.occurred_at, org.timezone)}</span>
                  </div>
                  <div style={{ marginTop: -8 }}>
                    <span>{VIOLATION_LABEL[v.type]}</span>
                    <span className="muted small"> · {L("student emailed:", "şagirdə e-poçt:", "письмо ученику:")} {v.email_sent_at ? L("yes", "bəli", "да") : L("pending", "gözləyir", "ожидает")}
                      {v.parent_notified_at ? L(` · parent notified ${when(v.parent_notified_at, org.timezone)}`, ` · valideynə bildirilib ${when(v.parent_notified_at, org.timezone)}`, ` · родитель уведомлён ${when(v.parent_notified_at, org.timezone)}`) : ""}
                      {v.resolved_at ? L(` · resolved ${when(v.resolved_at, org.timezone)}`, ` · həll olunub ${when(v.resolved_at, org.timezone)}`, ` · решено ${when(v.resolved_at, org.timezone)}`) : ""}</span>
                  </div>
                  {v.student?.parent_phone && s === "open" && (
                    <div className="muted small">{L("Parent:", "Valideyn:", "Родитель:")} {v.student.parent_name ?? "—"} · <a href={`tel:${v.student.parent_phone.replace(/[^+\d]/g, "")}`}>{v.student.parent_phone}</a></div>
                  )}
                  {v.student_note && (
                    <div className="notice warn small"><b>{L(`${name.split(" ")[0]} says this is a mistake`, `${name.split(" ")[0]} bunun səhv olduğunu deyir`, `${name.split(" ")[0]} считает, что это ошибка`)}</b>{v.disputed_at ? ` (${when(v.disputed_at, org.timezone)})` : ""}: “{v.student_note}”</div>
                  )}
                  {v.review_note && <div className="small"><b>{L("Note:", "Qeyd:", "Заметка:")}</b> {v.review_note}</div>}
                  <div className="row wrap">
                    {s !== "resolved" && <input placeholder={L("Add a note, e.g. had permission (optional)", "Qeyd əlavə edin, məs. icazəsi var idi (istəyə bağlı)", "Добавьте заметку, напр. было разрешение (необязательно)")} value={notes[v.id] ?? ""}
                      onChange={(e) => setNotes({ ...notes, [v.id]: e.target.value })} style={{ flex: 1, minWidth: 200 }} />}
                    {s === "open" && <button className="secondary" disabled={busy === v.id} onClick={() => move(v, "parent_notified")}>{VIOLATION_STATUS_LABEL.parent_notified}</button>}
                    {s !== "resolved" && <button disabled={busy === v.id} onClick={() => move(v, "resolved")}>{L("Resolve", "Həll et", "Решить")}</button>}
                    {s !== "open" && <button className="ghost" disabled={busy === v.id} onClick={() => move(v, "open")}>{L("Reopen", "Yenidən aç", "Открыть снова")}</button>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
