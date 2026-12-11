import { useState } from "react";
import { L } from "../site/i18n";
import { supabase, check } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { useOrg } from "./SchoolLayout";
import { useAuth } from "../lib/auth";
import { PageHeader, Help } from "../components/Help";
import { Icon } from "../components/Icon";
import { STAFF_ROLES, MANAGER_ROLES, STAFF_ROLE_DETAIL, staffRoleName, type StaffRole } from "../lib/types";

interface Member { id: string | null; email: string; full_name: string | null; phone: string | null; role: StaffRole; status: "active" | "invited"; classes: string | null }

/** Principal / IT admin: everyone who works at the school, with a role each. They sign in on the website or in TopGuard Admin. */
export function Staff() {
  const org = useOrg();
  const { profile } = useAuth();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<StaffRole>("teacher");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const { data, error, reload } = useAsync(async () =>
    check(await supabase.rpc("org_staff", { p_org: org.id })) as Member[], [org.id]);
  const roleName = (r: StaffRole) => staffRoleName(r, org.edu_type) ?? r;
  // Only the principal (or the platform owner) adds, changes or removes the principal and IT admins.
  // An IT admin may add the first principal when the school has none yet. The server enforces the same rules.
  const isPrincipal = profile?.role === "principal" || profile?.role === "platform_owner";
  const hasPrincipal = (data ?? []).some((m) => m.role === "principal" && m.status === "active");
  const canGive = (r: StaffRole) => isPrincipal || !MANAGER_ROLES.includes(r) || (r === "principal" && !hasPrincipal);
  const canEdit = (m: Member) => isPrincipal || !MANAGER_ROLES.includes(m.role);
  const choices = STAFF_ROLES.filter(canGive);

  async function sendCode(addr: string) {
    const { error } = await supabase.auth.signInWithOtp({
      email: addr.trim().toLowerCase(), options: { shouldCreateUser: true, emailRedirectTo: window.location.origin } });
    return error?.message;
  }

  async function invite(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg({});
    const { data: result, error } = await supabase.rpc("invite_staff",
      { p_org: org.id, p_email: email, p_role: role, p_full_name: name || null, p_phone: phone || null });
    if (error) { setBusy(false); return setMsg({ error: error.message }); }
    const mailErr = await sendCode(email);
    setBusy(false);
    const who = name || email.trim().toLowerCase();
    const as = roleName(role);
    setMsg(mailErr
      ? { error: L(`${who} was added as ${as}, but the sign-in email could not be sent: ${mailErr}`, `${who} əlavə olundu (${as}), amma giriş məktubu göndərilmədi: ${mailErr}`, `${who} добавлен (${as}), но письмо для входа не отправилось: ${mailErr}`) }
      : { ok: result === "updated"
          ? L(`${who} already had an account and is now ${as}. A sign-in code was emailed to them.`, `${who} artıq hesabı var idi, indi: ${as}. Ona giriş kodu göndərildi.`, `У ${who} уже был аккаунт, теперь роль: ${as}. Код для входа отправлен.`)
          : L(`${who} is added as ${as}. A sign-in code was emailed; the role applies when they first sign in.`, `${who} əlavə olundu (${as}). Giriş kodu göndərildi; rol ilk girişdə tətbiq olunur.`, `${who} добавлен (${as}). Код для входа отправлен; роль начнёт действовать при первом входе.`) });
    setEmail(""); setName(""); setPhone(""); reload();
  }

  async function changeRole(m: Member, r: StaffRole) {
    if (!m.id || r === m.role) return;
    if (!confirm(L(`Make ${m.full_name || m.email} ${roleName(r)}?`, `${m.full_name || m.email} üçün rol: ${roleName(r)}?`, `Назначить ${m.full_name || m.email}: ${roleName(r)}?`) + `\n\n${STAFF_ROLE_DETAIL[r]}`)) return reload();
    const { error } = await supabase.rpc("set_staff_role", { p_profile: m.id, p_role: r });
    if (error) setMsg({ error: error.message }); else setMsg({ ok: L(`${m.full_name || m.email} is now ${roleName(r)}.`, `${m.full_name || m.email} indi: ${roleName(r)}.`, `${m.full_name || m.email} теперь: ${roleName(r)}.`) });
    reload();
  }

  async function remove(m: Member) {
    const who = m.full_name || m.email;
    if (m.status === "invited") {
      if (!confirm(L(`Cancel the invitation for ${who}?`, `${who} üçün dəvət ləğv edilsin?`, `Отменить приглашение для ${who}?`))) return;
      const { error } = await supabase.rpc("cancel_staff_invite", { p_org: org.id, p_email: m.email });
      if (error) return setMsg({ error: error.message });
    } else {
      if (!confirm(L(`Remove ${who} from ${org.name}? They lose access to the panel and TopGuard Admin. Classes they lead keep their students but have no teacher until you assign one.`,
        `${who} ${org.name} heyətindən çıxarılsın? Panelə və TopGuard Admin-ə girişi itəcək. Rəhbərlik etdiyi siniflər şagirdlərini saxlayır, amma yeni müəllim təyin edilənə qədər müəllimsiz qalır.`,
        `Убрать ${who} из ${org.name}? Доступ к панели и TopGuard Admin будет закрыт. Ученики в его классах останутся, но без учителя, пока вы не назначите нового.`))) return;
      const { error } = await supabase.rpc("remove_staff", { p_profile: m.id });
      if (error) return setMsg({ error: error.message });
    }
    setMsg({ ok: L(`${who} removed.`, `${who} çıxarıldı.`, `${who} удалён.`) }); reload();
  }

  async function resend(addr: string) {
    const err = await sendCode(addr);
    setMsg(err ? { error: L(`Could not send to ${addr}: ${err}`, `${addr} ünvanına göndərilmədi: ${err}`, `Не удалось отправить на ${addr}: ${err}`) } : { ok: L(`Sign-in code emailed to ${addr}.`, `Giriş kodu ${addr} ünvanına göndərildi.`, `Код для входа отправлен на ${addr}.`) });
  }

  return (
    <div>
      <PageHeader title={L("Staff", "Heyət", "Сотрудники")} subtitle={L("Everyone who works at the school. Each role sees only what it needs, here and in the TopGuard Admin app.", "Məktəbdə işləyən hər kəs. Hər rol burada və TopGuard Admin tətbiqində yalnız ona lazım olanı görür.", "Все, кто работает в школе. Каждая роль видит только нужное ей, здесь и в приложении TopGuard Admin.")} />
      <form className="card stack" onSubmit={invite}>
        <h2>{L("Add staff", "Əməkdaş əlavə et", "Добавить сотрудника")}</h2>
        <div className="grid3">
          <label>{L("Full name", "Ad soyad", "Имя и фамилия")}<input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder={L("e.g. Ms Hill", "məs. Aynur Əliyeva", "напр. Анна Иванова")} /></label>
          <label>{L("Email", "E-poçt", "Почта")}<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={org.email_domain ? `name@${org.email_domain}` : "name@example.com"} /></label>
          <label><span className="label-line">{L("Phone", "Telefon", "Телефон")} <Help>{L("Optional. For homeroom teachers it's shown to their students in the app's quick dial.", "İstəyə bağlı. Sinif rəhbərlərinin nömrəsi şagirdlərə tətbiqin sürətli zəngində göstərilir.", "Необязательно. Номер классного руководителя виден его ученикам в быстром наборе.")}</Help></span>
            <input value={phone} maxLength={30} onChange={(e) => setPhone(e.target.value)} placeholder="+994 50 000 00 00" /></label>
        </div>
        <div className="role-picker">
          {choices.map((r) => (
            <button type="button" key={r} className={"role-card" + (role === r ? " on" : "")} onClick={() => setRole(r)}>
              <b>{roleName(r)}</b><span>{STAFF_ROLE_DETAIL[r]}</span>
            </button>
          ))}
        </div>
        <div className="row"><button disabled={busy || !email.trim()}><Icon name="plus" size={16} /> {busy ? L("Adding…", "Əlavə olunur…", "Добавляем…") : L(`Add ${roleName(role)}`, `Əlavə et: ${roleName(role)}`, `Добавить: ${roleName(role)}`)}</button></div>
        {msg.ok && <div className="notice good">{msg.ok}</div>}
        {msg.error && <div className="notice warn">{msg.error}</div>}
      </form>

      {error && <p className="error">{error}</p>}
      <table>
        <thead><tr><th>{L("Name", "Ad", "Имя")}</th><th>{L("Role", "Rol", "Роль")}</th><th>{L("Classes", "Siniflər", "Классы")}</th><th>{L("Status", "Status", "Статус")}</th><th /></tr></thead>
        <tbody>
          {data?.length === 0 && <tr><td colSpan={5} className="muted">{L("No staff yet.", "Hələ əməkdaş yoxdur.", "Сотрудников пока нет.")}</td></tr>}
          {data?.map((m) => {
            const me = m.id === profile?.id;
            return (
              <tr key={m.email}>
                <td><strong>{m.full_name || m.email}</strong>{m.full_name && <div className="muted small">{m.email}</div>}
                  {m.phone && <div className="muted small">{m.phone}</div>}</td>
                <td>{m.status === "active" && !me && canEdit(m)
                  ? <select value={m.role} onChange={(e) => changeRole(m, e.target.value as StaffRole)}>
                      {choices.map((r) => <option key={r} value={r}>{roleName(r)}</option>)}</select>
                  : <span className="badge plain">{roleName(m.role)}</span>}</td>
                <td className="small">{m.classes || <span className="muted">—</span>}</td>
                <td>{me ? <span className="badge ok">{L("You", "Siz", "Вы")}</span> : m.status === "active" ? <span className="badge ok">{L("Active", "Aktiv", "Активен")}</span> : <span className="badge warn">{L("Invited", "Dəvət olunub", "Приглашён")}</span>}</td>
                <td className="right nowrap">
                  {!me && <button className="link" onClick={() => resend(m.email)}>{L("Email sign-in code", "Giriş kodunu göndər", "Отправить код для входа")}</button>}
                  {!me && canEdit(m) && <button className="link danger" onClick={() => remove(m)}>{m.status === "invited" ? L("Cancel", "Ləğv et", "Отмена") : L("Remove", "Çıxar", "Убрать")}</button>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="muted small">{L("Assign homeroom and subject teachers on the Classes page. Staff sign in with their email; there are no passwords.", "Sinif rəhbərlərini və fənn müəllimlərini Siniflər səhifəsində təyin edin. Əməkdaşlar e-poçtla daxil olur, parol yoxdur.", "Классных руководителей и предметников назначайте на странице «Классы». Сотрудники входят по почте, без паролей.")}
        {!isPrincipal && L(" Only the principal can add, change or remove the principal and IT admins.", " Direktoru və İT adminləri yalnız direktor əlavə edə, dəyişə və ya silə bilər.", " Только директор может добавлять, менять или удалять директора и IT-администраторов.")}</p>
    </div>
  );
}
