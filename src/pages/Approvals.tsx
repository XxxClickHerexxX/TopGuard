import { useState } from "react";
import { L } from "../site/i18n";
import { supabase, check } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { when } from "../lib/format";
import { useOrg } from "./SchoolLayout";
import { PageHeader } from "../components/Help";
import { syncPhones } from "../lib/phones";
import { initialsOf } from "../lib/live";
import { Avatar } from "../components/Live";

interface LeaveRequest { id: string; student_name: string | null; student_email: string; device_model: string | null; reason: string | null; status: string; created_at: string }

/** Students asking to leave the school with their phone (migration 031). Approving releases the phone. */
function LeavingRequests({ orgId, timezone }: { orgId: string; timezone: string }) {
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const { data, reload } = useAsync(async () => {
    const { data, error } = await supabase.rpc("school_leave_requests_list", { p_org: orgId });
    if (error) throw error;
    return (data ?? []) as LeaveRequest[];
  }, [orgId], 15_000);
  const pending = (data ?? []).filter((r) => r.status === "pending");
  if (!data || pending.length === 0) return null;

  async function decide(r: LeaveRequest, approve: boolean) {
    setMsg({});
    const { error } = await supabase.rpc("decide_leave_school", { p_request_id: r.id, p_approve: approve, p_note: null });
    if (error) return setMsg({ error: error.message });
    const name = r.student_name || r.student_email;
    setMsg({ ok: approve ? L(`${name}'s phone is released. TopGuard no longer locks it for the school.`, `${name}: telefon azad edildi. TopGuard onu artıq məktəb üçün kilidləmir.`, `Телефон ${name} освобождён. TopGuard больше не блокирует его для школы.`)
      : L(`${name} stays with the school.`, `${name} məktəbdə qalır.`, `${name} остаётся в школе.`) });
    reload(); syncPhones(orgId, "device");
  }

  return (
    <div className="card">
      <h2>{L("Asking to leave", "Ayrılmaq istəyir", "Просят отключить")} · {pending.length}</h2>
      <p className="muted small">{L("A student can only leave with their phone when you approve it here. They can't ask during school hours.", "Şagird telefonu ilə yalnız siz burada təsdiqlədikdə ayrıla bilər. Dərs saatlarında soruşa bilməz.", "Ученик может отключить телефон от школы, только если вы одобрите это здесь. Во время уроков просить нельзя.")}</p>
      {msg.ok && <p className="ok">{msg.ok}</p>}
      {msg.error && <p className="error">{msg.error}</p>}
      {pending.map((r) => {
        const name = r.student_name || r.student_email;
        return (
          <div key={r.id} className="approve-card">
            <Avatar initials={initialsOf(name)} tone="warn" />
            <div style={{ flex: 1, minWidth: 180 }}><b>{name}</b>
              <div className="muted small">{[r.device_model ?? "iPhone", L(`asked ${when(r.created_at, timezone)}`, `soruşub: ${when(r.created_at, timezone)}`, `запрос: ${when(r.created_at, timezone)}`)].join(" · ")}</div>
              {r.reason && <div className="small">“{r.reason}”</div>}</div>
            <button className="secondary" onClick={() => decide(r, false)}>{L("Keep", "Saxla", "Оставить")}</button>
            <button onClick={() => decide(r, true)}>{L("Release phone", "Telefonu azad et", "Освободить телефон")}</button>
          </div>
        );
      })}
    </div>
  );
}

interface Pending { id: string; model: string | null; created_at: string; student: { email: string; full_name: string | null } | null }

export function Approvals() {
  const org = useOrg();
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const { data, error, reload } = useAsync(async () =>
    check(await supabase.from("devices").select("id,model,created_at,student:profiles!devices_student_id_fkey(email,full_name)")
      .eq("org_id", org.id).eq("status", "pending").order("created_at")) as unknown as Pending[], [org.id], 15_000);

  async function approve(p: Pending) {
    setMsg({});
    const { error } = await supabase.rpc("approve_device", { p_device_id: p.id, p_code: (codes[p.id] ?? "").trim() });
    if (error) return setMsg({ error: error.message });
    const who = p.student?.full_name || p.student?.email;
    setMsg({ ok: L(`${who}'s phone is approved and bound to their account.`, `${who}: telefon təsdiqləndi və hesabına bağlandı.`, `Телефон ${who} одобрен и привязан к аккаунту.`) });
    reload(); syncPhones(org.id, "device");
  }

  const ready = (data ?? []).filter((p) => (codes[p.id] ?? "").length === 6);
  async function approveReady() {
    setMsg({});
    const done: string[] = []; const failed: string[] = [];
    for (const p of ready) {
      const { error } = await supabase.rpc("approve_device", { p_device_id: p.id, p_code: codes[p.id] });
      (error ? failed : done).push(p.student?.full_name || p.student?.email || L("a student", "bir şagird", "ученик"));
    }
    setMsg(failed.length ? { error: L(`Approved ${done.length}. Wrong code for: ${failed.join(", ")}.`, `${done.length} təsdiqləndi. Kod səhvdir: ${failed.join(", ")}.`, `Одобрено: ${done.length}. Неверный код: ${failed.join(", ")}.`) }
      : { ok: L(`Approved ${done.length} phone${done.length === 1 ? "" : "s"}.`, `${done.length} telefon təsdiqləndi.`, `Одобрено телефонов: ${done.length}.`) });
    reload(); syncPhones(org.id, "device");
  }

  return (
    <div>
      <PageHeader title={L("Approve phones", "Telefonları təsdiqlə", "Одобрение телефонов")} subtitle={L("Each student brings their phone to you once.", "Hər şagird telefonunu sizə bir dəfə gətirir.", "Каждый ученик один раз приносит вам телефон.")} action={<button className="secondary" onClick={reload}>{L("Refresh", "Yenilə", "Обновить")}</button>} />
      <div className="steps3">
        <div><span className="step-n">1</span><p>{L(<>The student opens TopGuard. It shows <b>"Logged in, needs confirmation"</b> and a 6-digit code.</>, <>Şagird TopGuard-ı açır. Orada <b>«Daxil olub, təsdiq lazımdır»</b> yazısı və 6 rəqəmli kod görünür.</>, <>Ученик открывает TopGuard. Там написано <b>«Вход выполнен, нужно подтверждение»</b> и показан 6-значный код.</>)}</p></div>
        <div><span className="step-n">2</span><p>{L(<>Check it's really them, type the code next to their name and press <b>Approve</b>.</>, <>Şagirdin özü olduğunu yoxlayın, kodu adının yanına yazın və <b>Təsdiqlə</b> düyməsini basın.</>, <>Убедитесь, что это он, введите код рядом с именем и нажмите <b>Одобрить</b>.</>)}</p></div>
        <div><span className="step-n">3</span><p>{L("The phone stays linked to the student until you unbind it on the Students page.", "Telefon siz onu Şagirdlər səhifəsində ayırana qədər şagirdə bağlı qalır.", "Телефон остаётся привязан к ученику, пока вы не отвяжете его на странице учеников.")}</p></div>
      </div>
      <LeavingRequests orgId={org.id} timezone={org.timezone} />
      {error && <p className="error">{error}</p>}
      {msg.ok && <p className="ok">{msg.ok}</p>}
      {msg.error && <p className="error">{msg.error}</p>}
      {data?.length === 0 ? <div className="card empty"><h3>{L("No phones waiting", "Gözləyən telefon yoxdur", "Телефонов в ожидании нет")}</h3><p>{L("When a student signs in on a new phone, it shows up here.", "Şagird yeni telefonda daxil olanda burada görünəcək.", "Когда ученик войдёт на новом телефоне, он появится здесь.")}</p></div> : data && (
        <div className="card">
          <div className="row wrap" style={{ marginBottom: 6 }}>
            <h2>{L("Waiting", "Gözləyir", "Ожидают")} · {data.length}</h2><span className="spacer" />
            <button disabled={ready.length === 0} onClick={approveReady}>{L(`Approve all with codes (${ready.length})`, `Kodu yazılanların hamısını təsdiqlə (${ready.length})`, `Одобрить все с кодами (${ready.length})`)}</button>
          </div>
          <p className="muted small">{L("Each phone still needs its own 6-digit code, so nobody can approve a phone that isn't in front of you.", "Hər telefona öz 6 rəqəmli kodu lazımdır, ona görə qarşınızda olmayan telefonu heç kim təsdiqləyə bilməz.", "Каждому телефону нужен свой 6-значный код, поэтому одобрить телефон, которого нет перед вами, нельзя.")}</p>
          {data.map((p) => {
            const name = p.student?.full_name || p.student?.email || L("Student", "Şagird", "Ученик");
            return (
              <div key={p.id} className="approve-card">
                <Avatar initials={initialsOf(name)} tone="warn" />
                <div style={{ flex: 1, minWidth: 180 }}><b>{name}</b>
                  <div className="muted small">{[p.student?.full_name ? p.student.email : null, p.model ?? "iPhone", L(`requested ${when(p.created_at, org.timezone)}`, `sorğu: ${when(p.created_at, org.timezone)}`, `запрос: ${when(p.created_at, org.timezone)}`)].filter(Boolean).join(" · ")}</div></div>
                <input className="code-input" inputMode="numeric" maxLength={6} placeholder="000000" aria-label={L(`Code on ${name}'s phone`, `${name}: telefondakı kod`, `Код на телефоне: ${name}`)}
                  value={codes[p.id] ?? ""} onChange={(e) => setCodes({ ...codes, [p.id]: e.target.value.replace(/\D/g, "") })} />
                <button disabled={(codes[p.id] ?? "").length !== 6} onClick={() => approve(p)}>{L("Approve", "Təsdiqlə", "Одобрить")}</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
