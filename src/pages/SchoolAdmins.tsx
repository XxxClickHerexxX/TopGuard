import { useState } from "react";
import { L, tri } from "../site/i18n";
import { supabase, check } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { when } from "../lib/format";

type ManagerRole = "principal" | "admin";
const ROLE_LABEL = tri<ManagerRole>({ principal: ["Principal", "Direktor", "Директор"], admin: ["IT admin", "İT admin", "IT-администратор"] });

/** Platform owner: who administers this school; invite or remove admins. */
export function SchoolAdmins({ orgId }: { orgId: string }) {
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<ManagerRole>("principal");
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const { data, reload } = useAsync(async () => {
    const admins = check(await supabase.from("profiles").select("id,email,full_name,role,created_at").eq("org_id", orgId).in("role", ["principal", "admin"]).order("role", { ascending: false }).order("email")) as
      { id: string; email: string; full_name: string | null; role: ManagerRole; created_at: string }[];
    // Only the principal / IT admin invitations: the school's own staff and student invitations are managed in the panel.
    const invites = check(await supabase.from("invitations").select("email,role,created_at").eq("org_id", orgId).in("role", ["principal", "admin"]).is("accepted_at", null).order("email")) as
      { email: string; role: ManagerRole; created_at: string }[];
    return { admins, invites };
  }, [orgId]);

  async function invite(e: React.FormEvent) {
    e.preventDefault(); setMsg({});
    const { data: result, error } = await supabase.rpc("invite_school_admin", { p_org: orgId, p_email: email, p_full_name: fullName || null, p_role: role });
    if (error) return setMsg({ error: error.message });
    const sent = await sendInviteEmail(email);
    const as = ROLE_LABEL[role];
    setMsg(sent.error ? { error: L(`${email} is ${result === "promoted" ? `now ${as}` : "invited"}, but the email could not be sent: ${sent.error}`,
        `${email} ${result === "promoted" ? `indi ${as}` : "dəvət olundu"}, amma e-poçt göndərilmədi: ${sent.error}`,
        `${email} ${result === "promoted" ? `теперь ${as}` : "приглашён"}, но письмо не отправилось: ${sent.error}`) } : { ok:
      result === "promoted"
        ? L(`${email} already had an account and is now ${as} of this school. A sign-in link was emailed to them.`, `${email} artıq hesabı var idi və indi bu məktəbin ${as}dir. Ona giriş linki göndərildi.`, `У ${email} уже был аккаунт, теперь это ${as} школы. Ссылка для входа отправлена на почту.`)
        : L(`${email} is invited and a sign-in link was emailed to them. They become ${as} when they sign in.`, `${email} dəvət olundu və ona giriş linki göndərildi. Daxil olanda ${as} olacaq.`, `${email} приглашён, ссылка для входа отправлена. После входа он станет: ${as}.`) });
    setEmail(""); setFullName(""); reload();
  }
  /** Emails a sign-in link to the address (does not affect your own session). */
  async function sendInviteEmail(addr: string): Promise<{ error?: string }> {
    const { error } = await supabase.auth.signInWithOtp({
      email: addr.trim().toLowerCase(), options: { shouldCreateUser: true, emailRedirectTo: window.location.origin } });
    return error ? { error: error.message } : {};
  }
  async function resend(addr: string) {
    const r = await sendInviteEmail(addr);
    setMsg(r.error ? { error: L(`Could not send to ${addr}: ${r.error}`, `${addr} ünvanına göndərilmədi: ${r.error}`, `Не удалось отправить на ${addr}: ${r.error}`) } : { ok: L(`Sign-in link emailed to ${addr}.`, `Giriş linki ${addr} ünvanına göndərildi.`, `Ссылка для входа отправлена на ${addr}.`) });
  }
  async function remove(id: string, who: string) {
    if (!confirm(L(`Remove ${who} from this school's leadership? They lose access to the panel.`, `${who} məktəb rəhbərliyindən çıxarılsın? Panelə girişi itəcək.`, `Убрать ${who} из руководства школы? Доступ к панели будет закрыт.`))) return;
    const { error } = await supabase.rpc("remove_school_admin", { p_profile: id });
    if (error) setMsg({ error: error.message }); else reload();
  }
  async function cancelInvite(addr: string) {
    const { error } = await supabase.from("invitations").delete().eq("org_id", orgId).eq("email", addr);
    if (error) setMsg({ error: error.message }); else reload();
  }

  return (
    <div className="card stack" style={{ marginTop: 16 }}>
      <h3>{L("Principal and IT admins", "Direktor və İT adminlər", "Директор и IT-администраторы")}</h3>
      <p className="muted">{L("They can only see and manage this school. The principal then adds deputies, teachers and other staff on the Staff page.", "Onlar yalnız bu məktəbi görür və idarə edir. Sonra direktor Heyət səhifəsində müavinləri, müəllimləri və digər əməkdaşları əlavə edir.", "Они видят и управляют только этой школой. Затем директор добавляет заместителей, учителей и других сотрудников на странице «Сотрудники».")}</p>
      <table>
        <thead><tr><th>{L("Person", "Şəxs", "Человек")}</th><th>{L("Role", "Rol", "Роль")}</th><th>{L("Status", "Status", "Статус")}</th><th /></tr></thead>
        <tbody>
          {data?.admins.map((a) => (
            <tr key={a.id}><td>{a.full_name ? `${a.full_name} (${a.email})` : a.email}</td><td>{ROLE_LABEL[a.role]}</td><td><span className="badge ok">{L("Active", "Aktiv", "Активен")}</span></td>
              <td className="right"><button className="link" onClick={() => resend(a.email)}>{L("Email sign-in link", "Giriş linkini göndər", "Отправить ссылку для входа")}</button>{" "}
                <button className="link danger" onClick={() => remove(a.id, a.email)}>{L("Remove", "Çıxar", "Убрать")}</button></td></tr>
          ))}
          {data?.invites.map((i) => (
            <tr key={i.email}><td>{i.email}</td><td>{ROLE_LABEL[i.role]}</td><td><span className="badge">{L("Invited", "Dəvət olunub", "Приглашён")} {when(i.created_at)}</span></td>
              <td className="right"><button className="link" onClick={() => resend(i.email)}>{L("Resend email", "Yenidən göndər", "Отправить снова")}</button>{" "}
                <button className="link danger" onClick={() => cancelInvite(i.email)}>{L("Cancel invite", "Dəvəti ləğv et", "Отменить приглашение")}</button></td></tr>
          ))}
          {data && !data.admins.length && !data.invites.length && <tr><td colSpan={4} className="muted">{L("No principal or IT admin yet.", "Hələ direktor və ya İT admin yoxdur.", "Директора или IT-администратора пока нет.")}</td></tr>}
        </tbody>
      </table>
      <form className="row" onSubmit={invite}>
        <input type="email" required placeholder="admin@school.edu" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder={L("Full name (optional)", "Ad soyad (istəyə bağlı)", "Имя и фамилия (необязательно)")} value={fullName} onChange={(e) => setFullName(e.target.value)} />
        <select value={role} onChange={(e) => setRole(e.target.value as ManagerRole)} style={{ width: "auto" }}>
          <option value="principal">{ROLE_LABEL.principal}</option><option value="admin">{ROLE_LABEL.admin}</option>
        </select>
        <button>{L("Invite", "Dəvət et", "Пригласить")}</button>
      </form>
      {msg.ok && <p className="ok">{msg.ok}</p>}
      {msg.error && <p className="error">{msg.error}</p>}
    </div>
  );
}
