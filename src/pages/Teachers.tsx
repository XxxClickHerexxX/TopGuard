import { useState } from "react";
import { L } from "../site/i18n";
import { supabase, check } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { useOrg } from "./SchoolLayout";
import { PageHeader, Help } from "../components/Help";
import { Icon } from "../components/Icon";

interface TeacherRow { id: string | null; email: string; full_name: string | null; phone: string | null; status: "active" | "invited"; classes: string | null }

/** School admins add teachers. Teachers sign in on the website and get a smaller area: their classes and notices. */
export function Teachers() {
  const org = useOrg();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const [editing, setEditing] = useState<{ id: string; name: string; phone: string } | null>(null);
  const { data, error, reload } = useAsync(async () =>
    check(await supabase.rpc("org_teachers", { p_org: org.id })) as TeacherRow[], [org.id]);

  async function sendLink(addr: string) {
    const { error } = await supabase.auth.signInWithOtp({
      email: addr.trim().toLowerCase(), options: { shouldCreateUser: true, emailRedirectTo: window.location.origin } });
    return error?.message;
  }

  async function invite(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg({});
    const { data: result, error } = await supabase.rpc("invite_teacher", { p_org: org.id, p_email: email, p_full_name: name || null, p_phone: phone || null });
    if (error) { setBusy(false); return setMsg({ error: error.message }); }
    const mailErr = await sendLink(email);
    setBusy(false);
    const who = name || email;
    setMsg(mailErr
      ? { error: L(`${who} was ${result === "promoted" ? "made a teacher" : "added"}, but the sign-in email could not be sent: ${mailErr}`, `${who} ${result === "promoted" ? "müəllim edildi" : "əlavə olundu"}, amma giriş məktubu göndərilmədi: ${mailErr}`, `${who} ${result === "promoted" ? "теперь учитель" : "добавлен"}, но письмо для входа не отправилось: ${mailErr}`) }
      : { ok: result === "promoted"
          ? L(`${who} already had an account and is now a teacher. A sign-in code was emailed to them.`, `${who} artıq hesabı var idi və indi müəllimdir. Ona giriş kodu göndərildi.`, `У ${who} уже был аккаунт, теперь это учитель. Код для входа отправлен на почту.`)
          : L(`${who} is added. A sign-in code was emailed to ${email.trim().toLowerCase()}; they become a teacher when they sign in on the website.`, `${who} əlavə olundu. Giriş kodu ${email.trim().toLowerCase()} ünvanına göndərildi; saytda daxil olanda müəllim olacaq.`, `${who} добавлен. Код для входа отправлен на ${email.trim().toLowerCase()}; после входа на сайте он станет учителем.`) });
    setEmail(""); setName(""); setPhone(""); reload();
  }

  async function save() {
    if (!editing) return;
    const { error } = await supabase.rpc("update_teacher", { p_profile: editing.id, p_full_name: editing.name, p_phone: editing.phone });
    if (error) return setMsg({ error: error.message });
    setEditing(null); setMsg({ ok: L("Saved.", "Yadda saxlanıldı.", "Сохранено.") }); reload();
  }

  async function remove(t: TeacherRow) {
    const who = t.full_name || t.email;
    if (t.status === "invited") {
      if (!confirm(L(`Cancel the invitation for ${who}?`, `${who} üçün dəvət ləğv edilsin?`, `Отменить приглашение для ${who}?`))) return;
      const { error } = await supabase.rpc("cancel_teacher_invite", { p_org: org.id, p_email: t.email });
      if (error) return setMsg({ error: error.message });
    } else {
      if (!confirm(L(`Remove ${who} as a teacher? Their classes keep their students but will have no teacher until you assign one. Notices they posted stay.`, `${who} müəllimlikdən çıxarılsın? Sinifləri şagirdlərini saxlayır, amma yeni müəllim təyin edilənə qədər müəllimsiz qalır. Yazdığı bildirişlər qalır.`, `Убрать ${who} из учителей? Ученики в классах останутся, но без учителя, пока вы не назначите нового. Уведомления останутся.`))) return;
      const { error } = await supabase.rpc("remove_teacher", { p_profile: t.id });
      if (error) return setMsg({ error: error.message });
    }
    setMsg({ ok: L(`${who} removed.`, `${who} çıxarıldı.`, `${who} удалён.`) }); reload();
  }

  async function resend(addr: string) {
    const err = await sendLink(addr);
    setMsg(err ? { error: L(`Could not send to ${addr}: ${err}`, `${addr} ünvanına göndərilmədi: ${err}`, `Не удалось отправить на ${addr}: ${err}`) } : { ok: L(`Sign-in code emailed to ${addr}.`, `Giriş kodu ${addr} ünvanına göndərildi.`, `Код для входа отправлен на ${addr}.`) });
  }

  return (
    <div>
      <PageHeader title={L("Teachers", "Müəllimlər", "Учителя")} subtitle={L("Add your teachers. They log in on the website to post notices to their own classes.", "Müəllimlərinizi əlavə edin. Onlar öz siniflərinə bildiriş yazmaq üçün sayta daxil olur.", "Добавьте учителей. Они входят на сайт, чтобы писать уведомления своим классам.")} />
      <form className="card stack" onSubmit={invite}>
        <h2>{L("Add a teacher", "Müəllim əlavə et", "Добавить учителя")}</h2>
        <div className="grid3">
          <label>{L("Full name", "Ad soyad", "Имя и фамилия")}<input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder={L("e.g. Ms Hill", "məs. Aynur Əliyeva", "напр. Анна Иванова")} /></label>
          <label>{L("School email", "Məktəb e-poçtu", "Школьная почта")}<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={org.email_domain ? `name@${org.email_domain}` : "name@example.com"} /></label>
          <label><span className="label-line">{L("Phone", "Telefon", "Телефон")} <Help>{L("Shown to students in their class in the app's quick dial, if this teacher is their class leader.", "Bu müəllim sinif rəhbəridirsə, sinfin şagirdləri nömrəni tətbiqin sürətli zəngində görür.", "Если учитель — классный руководитель, ученики класса видят номер в быстром наборе.")}</Help></span>
            <input value={phone} maxLength={30} onChange={(e) => setPhone(e.target.value)} placeholder="+1 555 0100" /></label>
        </div>
        <div className="row"><button disabled={busy || !email.trim()}><Icon name="plus" size={16} /> {busy ? L("Adding…", "Əlavə olunur…", "Добавляем…") : L("Add teacher", "Müəllim əlavə et", "Добавить учителя")}</button></div>
        {msg.ok && <div className="notice good">{msg.ok}</div>}
        {msg.error && <div className="notice warn">{msg.error}</div>}
      </form>

      {error && <p className="error">{error}</p>}
      <table>
        <thead><tr><th>{L("Teacher", "Müəllim", "Учитель")}</th><th>{L("Phone", "Telefon", "Телефон")}</th><th>{L("Classes", "Siniflər", "Классы")}</th><th>{L("Status", "Status", "Статус")}</th><th /></tr></thead>
        <tbody>
          {data?.length === 0 && <tr><td colSpan={5} className="muted">{L("No teachers yet.", "Hələ müəllim yoxdur.", "Учителей пока нет.")}</td></tr>}
          {data?.map((t) => editing && editing.id === t.id ? (
            <tr key={t.email}>
              <td><input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /><div className="muted small">{t.email}</div></td>
              <td><input value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></td>
              <td className="small">{t.classes ?? "—"}</td><td />
              <td className="right"><button className="link" onClick={save}>{L("Save", "Saxla", "Сохранить")}</button> <button className="link" onClick={() => setEditing(null)}>{L("Cancel", "Ləğv et", "Отмена")}</button></td>
            </tr>
          ) : (
            <tr key={t.email}>
              <td><strong>{t.full_name || t.email}</strong>{t.full_name && <div className="muted small">{t.email}</div>}</td>
              <td className="small">{t.phone || <span className="muted">—</span>}</td>
              <td className="small">{t.classes || <span className="muted">{L("None yet", "Hələ yoxdur", "Пока нет")}</span>}</td>
              <td>{t.status === "active" ? <span className="badge ok">{L("Active", "Aktiv", "Активен")}</span> : <span className="badge warn">{L("Invited", "Dəvət olunub", "Приглашён")}</span>}</td>
              <td className="right">
                {t.status === "active" && t.id && <button className="link" onClick={() => setEditing({ id: t.id!, name: t.full_name ?? "", phone: t.phone ?? "" })}>{L("Edit", "Redaktə", "Изменить")}</button>}
                <button className="link" onClick={() => resend(t.email)}>{L("Email sign-in code", "Giriş kodunu göndər", "Отправить код для входа")}</button>
                <button className="link danger" onClick={() => remove(t)}>{t.status === "invited" ? L("Cancel", "Ləğv et", "Отмена") : L("Remove", "Çıxar", "Убрать")}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">{L("Assign class leaders and subject teachers on the Classes page.", "Sinif rəhbərlərini və fənn müəllimlərini Siniflər səhifəsində təyin edin.", "Классных руководителей и учителей-предметников назначайте на странице «Классы».")}</p>
    </div>
  );
}
