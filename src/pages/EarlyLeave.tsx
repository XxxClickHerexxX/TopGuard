import { useState } from "react";
import { L, locale, tri } from "../site/i18n";
import { supabase, check } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { useOrg } from "./SchoolLayout";
import { PageHeader } from "../components/Help";
import { useAuth } from "../lib/auth";

interface Pass {
  id: string; code: string; status: "pending" | "approved" | "declined" | "expired" | "cancelled"; reason: string | null;
  created_at: string; expires_at: string; decided_at: string | null; decided_by_name: string | null; decision_note: string | null;
  valid_until: string | null;
  student?: { id: string; name: string; email?: string; classes: string | null; parent_name?: string | null; parent_phone?: string | null;
              on_campus?: boolean | null; device_model?: string | null };
}

const STATUS_TEXT = tri<Pass["status"]>({
  pending: ["Waiting", "Gözləyir", "Ожидает"], approved: ["Approved", "Təsdiqlənib", "Одобрено"], declined: ["Declined", "Rədd edilib", "Отклонено"],
  expired: ["Expired", "Vaxtı bitib", "Истёк"], cancelled: ["Cancelled", "Ləğv edilib", "Отменён"],
});
const STATUS_TONE: Record<Pass["status"], string> = { pending: "warn", approved: "ok", declined: "bad", expired: "", cancelled: "" };
const STATUS = new Proxy({} as Record<Pass["status"], { text: string; tone: string }>, {
  get: (_, k) => ({ text: STATUS_TEXT[k as Pass["status"]], tone: STATUS_TONE[k as Pass["status"]] }),
});

/** Gate: the student shows a 6-character code on their phone; staff type it, check the student, approve or decline. */
export function EarlyLeave() {
  const org = useOrg();
  const { profile } = useAuth();
  const [code, setCode] = useState("");
  const [found, setFound] = useState<Pass | null>(null);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const [busy, setBusy] = useState(false);
  const { data, error, reload } = useAsync(async () =>
    check(await supabase.rpc("staff_early_leaves", { p_org: org.id })) as Pass[], [org.id], 10_000);

  const t = (iso: string | null) => iso ? new Date(iso).toLocaleTimeString(locale(), { timeZone: org.timezone, hour: "numeric", minute: "2-digit" }) : "—";

  async function lookup(raw: string) {
    setMsg({}); setFound(null);
    const { data, error } = await supabase.rpc("early_leave_lookup", { p_code: raw });
    if (error) return setMsg({ error: error.message });
    setFound(data as Pass); setNote("");
  }
  function onCode(v: string) {
    const clean = v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    setCode(clean);
    if (clean.length === 6) lookup(clean); else { setFound(null); setMsg({}); }
  }
  async function decide(approve: boolean) {
    if (!found) return;
    setBusy(true);
    const { data, error } = await supabase.rpc("early_leave_decide", { p_pass: found.id, p_approve: approve, p_note: note || null });
    setBusy(false);
    if (error) return setMsg({ error: error.message });
    const who = found.student?.name ?? L("The student", "Şagird", "Ученик");
    setMsg({ ok: approve ? L(`${who} can leave. Their apps open and leaving the zone won't count as a violation today.`, `${who} çıxa bilər. Tətbiqləri açılır və bu gün zonanı tərk etmək pozuntu sayılmayacaq.`, `${who} может уйти. Приложения откроются, и уход из зоны сегодня не будет нарушением.`)
      : L(`${who}'s request was declined.`, `${who}: sorğu rədd edildi.`, `${who}: запрос отклонён.`) });
    setFound({ ...found, ...(data as Pass) }); setCode(""); reload();
  }

  return (
    <div>
      <PageHeader title={L("Early leave", "Erkən çıxış", "Ранний уход")} subtitle={profile?.role === "teacher"
        ? L("Students in your homeroom show a code on their phone. Type it here to approve.", "Sinfinizin şagirdləri telefonda kod göstərir. Təsdiqləmək üçün onu bura yazın.", "Ученики вашего класса показывают код на телефоне. Введите его здесь, чтобы одобрить.")
        : L("The student shows a 6-character code on their phone. Type it, check it's them, then approve.", "Şagird telefonunda 6 simvollu kod göstərir. Onu yazın, şagirdin özü olduğunu yoxlayın və təsdiqləyin.", "Ученик показывает 6-значный код на телефоне. Введите его, убедитесь, что это он, и одобрите.")} />
      <div className="card stack">
        <label>{L("Code on the student's phone", "Şagirdin telefonundakı kod", "Код на телефоне ученика")}
          <input className="code-input" value={code} onChange={(e) => onCode(e.target.value)} placeholder="ABC123" autoFocus
            autoComplete="off" spellCheck={false} maxLength={8} />
        </label>
        {msg.error && <div className="notice warn">{msg.error}</div>}
        {msg.ok && <div className="notice good">{msg.ok}</div>}
        {found && found.student && (
          <div className="gate-result">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div>
                <h2 style={{ margin: 0 }}>{found.student.name}</h2>
                <div className="muted small">{[found.student.classes, found.student.device_model].filter(Boolean).join(" · ")}</div>
              </div>
              <span className={`badge ${STATUS[found.status].tone}`}>{STATUS[found.status].text}</span>
            </div>
            {found.reason && <p style={{ margin: 0 }}>“{found.reason}”</p>}
            <div className="muted small">{L("Asked at", "Soruşulub:", "Запрос в")} {t(found.created_at)} · {found.student.on_campus ? L("in the school zone", "məktəb zonasında", "в зоне школы") : L("outside the school zone", "məktəb zonasından kənarda", "вне зоны школы")}</div>
            {found.student.parent_phone && <div className="small">{L("Parent", "Valideyn", "Родитель")}{found.student.parent_name ? ` (${found.student.parent_name})` : ""}:{" "}
              <a href={`tel:${found.student.parent_phone.replace(/[^+\d]/g, "")}`}>{found.student.parent_phone}</a></div>}
            {found.status === "pending" ? <>
              <label>{L("Note (optional)", "Qeyd (istəyə bağlı)", "Заметка (необязательно)")}<input value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} placeholder={L("e.g. picked up by mother", "məs. anası apardı", "напр. забрала мама")} /></label>
              <div className="row">
                <button disabled={busy} onClick={() => decide(true)}>{L("Approve", "Təsdiqlə", "Одобрить")}</button>
                <button className="secondary" disabled={busy} onClick={() => decide(false)}>{L("Decline", "Rədd et", "Отклонить")}</button>
              </div>
              <p className="muted small" style={{ margin: 0 }}>{L("Approving opens the student's apps and stops violations for leaving until the end of today's lessons.", "Təsdiq şagirdin tətbiqlərini açır və bugünkü dərslərin sonuna qədər çıxışa görə pozuntu yazılmır.", "Одобрение открывает приложения ученика, и до конца сегодняшних уроков уход не считается нарушением.")}</p>
            </> : found.status === "approved"
              ? <p className="muted small" style={{ margin: 0 }}>{L(`Approved by ${found.decided_by_name ?? "staff"} at ${t(found.decided_at)}, valid until ${t(found.valid_until)}.`, `${found.decided_by_name ?? "Əməkdaş"} ${t(found.decided_at)}-da təsdiqləyib, ${t(found.valid_until)}-dək keçərlidir.`, `Одобрил(а) ${found.decided_by_name ?? "сотрудник"} в ${t(found.decided_at)}, действует до ${t(found.valid_until)}.`)}</p>
              : found.status === "declined" ? <p className="muted small" style={{ margin: 0 }}>{L(`Declined by ${found.decided_by_name ?? "staff"} at ${t(found.decided_at)}.`, `${found.decided_by_name ?? "Əməkdaş"} ${t(found.decided_at)}-da rədd edib.`, `Отклонил(а) ${found.decided_by_name ?? "сотрудник"} в ${t(found.decided_at)}.`)}</p>
              : <p className="muted small" style={{ margin: 0 }}>{L("This code can't be used. Ask the student to make a new one.", "Bu kod istifadə oluna bilməz. Şagirddən yenisini yaratmasını xahiş edin.", "Этот код нельзя использовать. Попросите ученика создать новый.")}</p>}
          </div>
        )}
      </div>

      <h2 style={{ marginTop: 24 }}>{L("Today", "Bu gün", "Сегодня")}</h2>
      {error && <p className="error">{error}</p>}
      <table>
        <thead><tr><th>{L("Student", "Şagird", "Ученик")}</th><th>{L("Code", "Kod", "Код")}</th><th>{L("Reason", "Səbəb", "Причина")}</th><th>{L("Status", "Status", "Статус")}</th><th>{L("Decided", "Qərar", "Решение")}</th></tr></thead>
        <tbody>
          {data?.length === 0 && <tr><td colSpan={5} className="muted">{L("No early-leave codes today.", "Bu gün erkən çıxış kodu yoxdur.", "Сегодня кодов раннего ухода нет.")}</td></tr>}
          {data?.map((p) => (
            <tr key={p.id}>
              <td><strong>{p.student?.name}</strong>{p.student?.classes && <div className="muted small">{p.student.classes}</div>}</td>
              <td className="mono">{p.code}<div className="muted small">{t(p.created_at)}</div></td>
              <td className="small">{p.reason ?? <span className="muted">—</span>}</td>
              <td><span className={`badge ${STATUS[p.status].tone}`}>{STATUS[p.status].text}</span></td>
              <td className="small">{p.decided_at ? <>{p.decided_by_name ?? L("Staff", "Əməkdaş", "Сотрудник")} · {t(p.decided_at)}
                {p.status === "approved" && <div className="muted small">{L("Until", "Bitir:", "До")} {t(p.valid_until)}</div>}
                {p.decision_note && <div className="muted small">{p.decision_note}</div>}</>
                : p.status === "pending" ? <button className="link" onClick={() => { setCode(p.code); lookup(p.code); window.scrollTo(0, 0); }}>{L("Open", "Aç", "Открыть")}</button> : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">{L("Updates every 10 seconds. Codes expire 15 minutes after the student makes them.", "Hər 10 saniyədən bir yenilənir. Kodlar yaradıldıqdan 15 dəqiqə sonra keçərsiz olur.", "Обновляется каждые 10 секунд. Коды действуют 15 минут после создания.")}</p>
    </div>
  );
}
