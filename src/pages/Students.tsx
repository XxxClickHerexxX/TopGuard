import { supabase, check } from "../lib/supabase";
import { L, locale } from "../site/i18n";
import { useAsync } from "../lib/useAsync";
import { ago } from "../lib/format";
import { useOrg } from "./SchoolLayout";
import type { Device, IssueType } from "../lib/types";
import { VIOLATION_LABEL, terms } from "../lib/types";
import { useAuth, isSchoolAdmin } from "../lib/auth";
import { PageHeader, Help } from "../components/Help";
import { useState } from "react";
import { syncPhones } from "../lib/phones";
import { useSearchParams } from "react-router-dom";
import { ImportStudents } from "../components/ImportStudents";

type Cell = { text: string; tone: "ok" | "bad" | "warn" | "" };

export function Students() {
  const org = useOrg();
  const { profile } = useAuth();
  const isAdmin = isSchoolAdmin(profile?.role);   // the deputy director sees students but doesn't change phones or remove anyone
  const t = terms(org.edu_type);
  const [q, setQ] = useState("");
  const [params] = useSearchParams();
  const [addMode, setAddMode] = useState<"paste" | "list">(params.get("import") ? "list" : "paste");
  const [inviteText, setInviteText] = useState("");
  const [inviteClass, setInviteClass] = useState("");
  const [inviting, setInviting] = useState(false);
  const [inviteMsg, setInviteMsg] = useState<{ ok?: string; error?: string; skipped?: { email: string; reason: string }[] }>({});
  const [note, setNote] = useState("");
  const [showRemoved, setShowRemoved] = useState(false);
  const [appsFor, setAppsFor] = useState<{ id: string; name: string; text: string } | null>(null);
  const [appsMsg, setAppsMsg] = useState<string | null>(null);
  const { data, error, loading, reload } = useAsync(async () => {
    const students = check(await supabase.from("profiles").select("id,email,full_name,extra_allowed_apps").eq("org_id", org.id).eq("role", "student")
      .is("removed_at", null).order("email")) as { id: string; email: string; full_name: string | null; extra_allowed_apps: string[] | null }[];
    const removed = check(await supabase.from("profiles").select("id,email,full_name,removed_at").eq("org_id", org.id).eq("role", "student")
      .not("removed_at", "is", null).order("removed_at", { ascending: false })) as { id: string; email: string; full_name: string | null; removed_at: string }[];
    const classes = check(await supabase.from("classes").select("id,name,kind").eq("org_id", org.id).order("name")) as { id: string; name: string; kind: "homeroom" | "subject" }[];
    const members = classes.length ? check(await supabase.from("class_members").select("class_id,student_id").in("class_id", classes.map((c) => c.id))) as
      { class_id: string; student_id: string }[] : [];
    // Students invited by email who haven't signed in yet (admins only; the deputy doesn't manage invitations).
    const invites = isAdmin ? check(await supabase.rpc("pending_student_invites", { p_org: org.id })) as
      { email: string; class_id: string | null; class_name: string | null; created_at: string }[] : [];
    const devices = check(await supabase.from("devices").select("*").eq("org_id", org.id).in("status", ["approved", "pending"])) as Device[];
    const issues = check(await supabase.from("open_issues").select("student_id,type,deadline_at").eq("org_id", org.id).is("resolved_at", null).is("violation_id", null)) as
      { student_id: string; type: IssueType; deadline_at: string }[];
    const [check0] = check(await supabase.from("daily_checks").select("id,check_date,closed_at").eq("org_id", org.id).order("check_date", { ascending: false }).limit(1)) as
      { id: string; check_date: string; closed_at: string | null }[];
    const results = check0 ? check(await supabase.from("daily_check_results").select("device_id,confirmed_at").eq("check_id", check0.id)) as
      { device_id: string; confirmed_at: string | null }[] : [];
    // Parents linked from the family app (migration 051). Older servers don't have it yet: show nothing.
    const fl = await supabase.rpc("org_family_links", { p_org: org.id });
    const parents = (fl.error ? {} : fl.data ?? {}) as Record<string, { link: string; name: string; relation: string | null; phone: string | null }[]>;
    return { students, removed, classes, members, devices, issues, lastCheck: check0 ?? null, results, invites, parents };
  }, [org.id, isAdmin], 30_000);

  /** Invite students by email (one per line, or separated by commas/spaces), optionally straight into a class or group. */
  async function inviteStudents(e: React.FormEvent) {
    e.preventDefault();
    const emails = inviteText.split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean);
    if (!emails.length) return;
    setInviting(true); setInviteMsg({});
    const { data: r, error } = await supabase.rpc("invite_students", { p_org: org.id, p_emails: emails, p_class: inviteClass || null });
    if (error) { setInviting(false); return setInviteMsg({ error: error.message }); }
    const res = r as { invited: number; added: number; skipped: { email: string; reason: string }[] };
    // No email is sent from here: a class of 30-500 would hit the sign-in email limits. Students open the
    // TopGuard Edu app and sign in with the invited address; the app emails them their own code.
    setInviting(false);
    const parts = [res.invited ? L(`${res.invited} invited`, `${res.invited} dəvət olundu`, `приглашено: ${res.invited}`) : "",
      res.added ? L(`${res.added} already had an account and ${res.added === 1 ? "was" : "were"} added now`, `${res.added} nəfərin artıq hesabı var idi və indi əlavə olundu`, `${res.added} уже имели аккаунт и добавлены сейчас`) : ""].filter(Boolean);
    setInviteMsg({
      ok: parts.length ? parts.join(", ") + L(". Tell them to open the TopGuard Edu app and sign in with that email address.", ". Onlara TopGuard Edu tətbiqini açıb həmin e-poçtla daxil olmağı deyin.", ". Попросите их открыть TopGuard Edu и войти с этим адресом.") : undefined,
      skipped: res.skipped,
    });
    setInviteText(""); reload();
  }
  async function cancelInvite(email: string) {
    const { error } = await supabase.rpc("cancel_student_invite", { p_org: org.id, p_email: email });
    if (error) alert(error.message); else reload();
  }

  // The school places each student in their homeroom; students no longer choose it in the app.
  const [placing, setPlacing] = useState<string | null>(null);
  const homerooms = (data?.classes ?? []).filter((c) => c.kind === "homeroom");
  async function placeStudent(studentId: string, classId: string) {
    setPlacing(studentId);
    const ids = homerooms.map((c) => c.id);
    const del = ids.length ? await supabase.from("class_members").delete().eq("student_id", studentId).in("class_id", ids) : { error: null };
    const ins = !del.error && classId ? await supabase.from("class_members").insert({ class_id: classId, student_id: studentId, added_by: "admin" }) : { error: null };
    setPlacing(null);
    const err = del.error ?? ins.error;
    if (err) alert(err.message); else { reload(); syncPhones(org.id, "settings"); }
  }

  // Apps allowed for one student only, e.g. a glucose monitor or hearing-aid app.
  async function saveExtraApps() {
    if (!appsFor) return;
    const apps = appsFor.text.split(",").map((x) => x.trim()).filter(Boolean);
    const { error } = await supabase.rpc("set_student_extra_apps", { p_student: appsFor.id, p_apps: apps });
    if (error) return setAppsMsg(error.message);
    setAppsMsg(apps.length ? L(`${appsFor.name} can now also pick: ${apps.join(", ")}. They update their picked apps in the app (Settings › Allowed apps).`, `${appsFor.name} indi bunları da seçə bilər: ${apps.join(", ")}. Seçimi tətbiqdə yeniləyir (Ayarlar › İcazəli tətbiqlər).`, `${appsFor.name} теперь может выбрать ещё: ${apps.join(", ")}. Выбор обновляется в приложении (Настройки › Разрешённые приложения).`)
      : L(`${appsFor.name} now has only the school's allowed apps.`, `${appsFor.name} üçün indi yalnız məktəbin icazəli tətbiqləri var.`, `У ${appsFor.name} теперь только разрешённые школой приложения.`));
    setAppsFor(null); reload();
  }

  async function unbind(d: Device, who: string) {
    if (!confirm(L(`Unbind ${who}'s phone? They will need to register a phone and get approved again.`, `${who}: telefon ayrılsın? Telefonu yenidən qeydiyyatdan keçirib təsdiq almalı olacaq.`, `Отвязать телефон ${who}? Нужно будет снова зарегистрировать телефон и получить одобрение.`))) return;
    const { error } = await supabase.rpc("revoke_device", { p_device_id: d.id });
    if (error) alert(error.message); else { reload(); syncPhones(org.id, "device"); }
  }

  async function removeStudents(ids: string[] | null, label: string) {
    const all = ids === null;
    const warning = all
      ? L(`Remove ALL ${data?.students.length ?? 0} students from ${org.name}?\n\nTheir phones are unbound and unlocked, and they leave their classes. Their violation history is kept, and you can restore anyone from the "Removed students" list.\n\nType REMOVE to confirm.`,
        `${org.name} məktəbindən BÜTÜN ${data?.students.length ?? 0} şagird çıxarılsın?\n\nTelefonları ayrılır və kilidi açılır, siniflərindən çıxırlar. Pozuntu tarixçəsi saxlanılır, «Çıxarılmış şagirdlər» siyahısından istənilən şagirdi bərpa edə bilərsiniz.\n\nTəsdiq üçün REMOVE yazın.`,
        `Удалить ВСЕХ учеников (${data?.students.length ?? 0}) из ${org.name}?\n\nИх телефоны будут отвязаны и разблокированы, они выйдут из классов. История нарушений сохранится, любого можно восстановить из списка «Удалённые ученики».\n\nВведите REMOVE для подтверждения.`)
      : L(`Remove ${label} from ${org.name}?\n\nTheir phone is unbound and unlocked and they leave their classes. Their account and history are kept: they can sign in again and come back (their phone needs your approval again), or you can restore them.\n\nTo erase the account completely, use Delete instead.`,
          `${label} ${org.name} məktəbindən çıxarılsın?\n\nTelefonu ayrılır və kilidi açılır, siniflərindən çıxır. Hesabı və tarixçəsi saxlanılır: yenidən daxil olub geri qayıda bilər (telefonu yenidən təsdiqinizi tələb edir), ya da siz bərpa edə bilərsiniz.\n\nHesabı tamamilə silmək üçün «Sil» seçin.`,
          `Исключить ${label} из ${org.name}?\n\nТелефон будет отвязан и разблокирован, ученик выйдет из классов. Аккаунт и история сохранятся: ученик может снова войти и вернуться (телефон нужно будет снова одобрить), или вы можете восстановить его.\n\nЧтобы стереть аккаунт полностью, выберите «Удалить навсегда».`);
    if (all) { if (prompt(warning)?.trim().toUpperCase() !== "REMOVE") return; }
    else if (!confirm(warning)) return;
    const { data: n, error } = await supabase.rpc("remove_students", { p_org: org.id, p_students: ids });
    if (error) return alert(error.message);
    setNote(L(`${n} student${n === 1 ? "" : "s"} removed. You can restore them below.`, `${n} şagird çıxarıldı. Aşağıda bərpa edə bilərsiniz.`, `Удалено учеников: ${n}. Восстановить можно ниже.`));
    reload(); syncPhones(org.id, "device");
  }
  async function deleteStudents(ids: string[], label: string) {
    const warning = L(`Delete ${label} for good?\n\nThis erases their TopGuard account: email, name, phone, attendance, violations and class places. Their chat messages stay, shown as "Deleted account". This can't be undone.\n\nType DELETE to confirm.`,
      `${label} həmişəlik silinsin?\n\nBu, TopGuard hesabını silir: e-poçt, ad, telefon, davamiyyət, pozuntular və siniflər. Söhbət mesajları «Silinmiş hesab» kimi qalır. Bunu geri qaytarmaq olmaz.\n\nTəsdiq üçün DELETE yazın.`,
      `Удалить ${label} навсегда?\n\nАккаунт TopGuard будет стёрт: почта, имя, телефон, посещаемость, нарушения и классы. Сообщения в чатах останутся с подписью «Удалённый аккаунт». Отменить нельзя.\n\nВведите DELETE для подтверждения.`);
    if (prompt(warning)?.trim().toUpperCase() !== "DELETE") return;
    const { data: res, error } = await supabase.rpc("delete_students", { p_org: org.id, p_students: ids });
    if (error) return alert(/delete_students|could not find the function/i.test(error.message)
      ? L("Deleting needs one server update first (migration 054).", "Silmək üçün əvvəlcə bir server yeniləməsi lazımdır (miqrasiya 054).", "Для удаления нужно одно обновление сервера (миграция 054).") : error.message);
    const r = res as { deleted: number; kept: { name: string; reason: string }[] };
    setNote(L(`${r.deleted} deleted for good.`, `${r.deleted} həmişəlik silindi.`, `Удалено навсегда: ${r.deleted}.`)
      + (r.kept.length ? " " + r.kept.map((k) => `${k.name}: ${k.reason}`).join(" ") : ""));
    reload(); syncPhones(org.id, "device");
  }
  async function restore(id: string, who: string) {
    const { error } = await supabase.rpc("restore_student", { p_profile: id });
    if (error) return alert(error.message);
    setNote(L(`${who} restored. They need to register their phone again and get it approved.`, `${who} bərpa olundu. Telefonu yenidən qeydiyyatdan keçirib təsdiq almalıdır.`, `${who} восстановлен. Нужно снова зарегистрировать телефон и получить одобрение.`));
    reload();
  }

  if (loading && !data) return <p className="muted">{L("Loading…", "Yüklənir…", "Загрузка…")}</p>;
  const rows = (data?.students ?? []).filter((s) => !q || (s.full_name ?? "").toLowerCase().includes(q.toLowerCase()) || s.email.includes(q.toLowerCase())).map((s) => {
    const approved = data!.devices.find((d) => d.student_id === s.id && d.status === "approved");
    const pending = data!.devices.find((d) => d.student_id === s.id && d.status === "pending");
    const result = approved ? data!.results.find((r) => r.device_id === approved.id) : undefined;
    const issues = data!.issues.filter((i) => i.student_id === s.id);
    const installed: Cell = !approved || !data!.lastCheck || !result ? { text: "—", tone: "" }
      : result.confirmed_at ? { text: `OK ${data!.lastCheck.check_date}`, tone: "ok" }
      : data!.lastCheck.closed_at ? { text: L("Not confirmed", "Təsdiqlənməyib", "Не подтверждено"), tone: "bad" } : { text: L("Waiting…", "Gözləyir…", "Ожидание…"), tone: "warn" };
    // The homeroom if they have one; otherwise every group they're in (course centers and universities in group mode).
    const mine = data!.classes.filter((c) => data!.members.some((x) => x.student_id === s.id && x.class_id === c.id));
    const home = mine.find((c) => c.kind === "homeroom");
    const homeroom = home ? home.name : mine.length ? mine.map((c) => c.name).join(", ") : undefined;
    return { s, approved, pending, installed, issues, homeroom, homeId: home?.id ?? "" };
  });
  const onCampus = rows.filter((r) => r.approved?.on_campus).length;
  const registered = rows.filter((r) => r.approved).length;
  const alerts = rows.filter((r) => r.issues.length).length;

  return (
    <div>
      <PageHeader title={t.students} subtitle={org.email_domain ? L("Everyone who signed in with a school email, and how their phone is doing right now.", "Məktəb e-poçtu ilə daxil olan hər kəs və telefonlarının indiki vəziyyəti.", "Все, кто вошёл со школьной почтой, и что сейчас с их телефонами.") : L("Everyone you invited, and how their phone is doing right now.", "Dəvət etdiyiniz hər kəs və telefonlarının indiki vəziyyəti.", "Все, кого вы пригласили, и что сейчас с их телефонами.")}
        action={<div className="row"><input placeholder={L("Search name or email", "Ad və ya e-poçt axtar", "Поиск по имени или почте")} value={q} onChange={(e) => setQ(e.target.value)} /><button className="secondary" onClick={reload}>{L("Refresh", "Yenilə", "Обновить")}</button>
          {isAdmin && (data?.students.length ?? 0) > 0 && <button className="danger" onClick={() => removeStudents(null, "all")}>{L("Remove all students", "Bütün şagirdləri çıxar", "Удалить всех учеников")}</button>}</div>} />
      {note && <div className="notice good" style={{ marginBottom: 16 }}>{note}</div>}
      <div className="stats">
        <div className="stat"><span className="lbl">{t.students}</span><span className="num">{rows.length}</span></div>
        <div className="stat"><span className="lbl">{L("Phones approved", "Təsdiqlənmiş telefonlar", "Одобрено телефонов")}</span><span className="num">{registered}</span></div>
        <div className="stat good"><span className="lbl">{L("At school now", "İndi məktəbdə", "Сейчас в школе")}</span><span className="num">{onCampus}</span></div>
        <div className={`stat ${alerts ? "bad" : ""}`}><span className="lbl">{L("15-minute alerts", "15 dəqiqəlik xəbərdarlıqlar", "15-минутные тревоги")} <Help>{L("A student left school or turned off Screen Time. If they fix it within 15 minutes, nothing happens. Otherwise it becomes a violation and they are emailed.", "Şagird məktəbi tərk edib və ya Ekran vaxtını söndürüb. 15 dəqiqə ərzində düzəltsə, heç nə olmur. Əks halda pozuntu yazılır və ona e-poçt gedir.", "Ученик ушёл из школы или выключил Экранное время. Если он исправит это за 15 минут, ничего не произойдёт. Иначе фиксируется нарушение и ему приходит письмо.")}</Help></span><span className="num">{alerts}</span></div>
      </div>
      {error && <p className="error">{error}</p>}
      {isAdmin && (
        <form className="card stack" style={{ marginBottom: 16 }} onSubmit={inviteStudents} id="add-students">
          <div className="row wrap">
            <h2>{L("Add students", "Şagird əlavə et", "Добавить учеников")}</h2>
            <span className="spacer" />
            <div className="seg" role="tablist">
              <button type="button" role="tab" aria-selected={addMode === "paste"} className={addMode === "paste" ? "on" : ""} onClick={() => setAddMode("paste")}>{L("Paste emails", "E-poçtları yapışdır", "Вставить адреса")}</button>
              <button type="button" role="tab" aria-selected={addMode === "list"} className={addMode === "list" ? "on" : ""} onClick={() => setAddMode("list")}>{L("Import a list (CSV)", "Siyahı yüklə (CSV)", "Загрузить список (CSV)")}</button>
            </div>
          </div>
          {addMode === "list" ? <ImportStudents orgId={org.id} usesClasses={org.uses_classes !== false} classes={data?.classes ?? []} onDone={reload} /> : <>
          <p className="muted small">{org.email_domain
            ? L(`Students with an @${org.email_domain} email join by themselves. Invite here anyone with another address, or to put students straight into a ${t.one}.`, `@${org.email_domain} e-poçtu olan şagirdlər özləri qoşulur. Başqa ünvanı olanları və ya şagirdləri birbaşa ${t.one}ə yerləşdirmək üçün burada dəvət edin.`, `Ученики с почтой @${org.email_domain} присоединяются сами. Здесь приглашайте тех, у кого другой адрес, или чтобы сразу добавить в ${t.one}.`)
            : L(`Paste their email addresses (one per line, up to 500). They join ${org.name} when they sign in to the TopGuard Edu app with that address.`, `E-poçt ünvanlarını yapışdırın (hər sətirdə bir, 500-ə qədər). TopGuard Edu tətbiqinə həmin ünvanla daxil olanda ${org.name}-a qoşulurlar.`, `Вставьте адреса (по одному в строке, до 500). Они присоединятся к ${org.name}, когда войдут в TopGuard Edu с этим адресом.`)}</p>
          <textarea rows={3} value={inviteText} onChange={(e) => setInviteText(e.target.value)} placeholder={"aysel@gmail.com\nmurad@mail.ru"} />
          <div className="row">
            {org.uses_classes !== false && <label className="row" style={{ gap: 8 }}>{t.group}
              <select value={inviteClass} onChange={(e) => setInviteClass(e.target.value)} style={{ width: "auto" }}>
                <option value="">{org.schedule_by_group ? L("Choose later", "Sonra seç", "Выбрать позже") : L("Choose later", "Sonra seç", "Выбрать позже")}</option>
                {data?.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select></label>}
            <span className="spacer" />
            <button disabled={inviting || !inviteText.trim()}>{inviting ? L("Inviting…", "Dəvət olunur…", "Приглашаем…") : L("Invite", "Dəvət et", "Пригласить")}</button>
          </div>
          {inviteMsg.ok && <div className="notice good">{inviteMsg.ok}</div>}
          {inviteMsg.error && <div className="notice warn">{inviteMsg.error}</div>}
          {(inviteMsg.skipped?.length ?? 0) > 0 && <div className="notice warn">{L("Not invited:", "Dəvət olunmayanlar:", "Не приглашены:")}<ul style={{ margin: "4px 0 0 18px" }}>
            {inviteMsg.skipped!.map((k) => <li key={k.email}><b>{k.email}</b>: {k.reason}</li>)}</ul></div>}
          </>}
          {(data?.invites.length ?? 0) > 0 && (
            <details><summary className="small">{L("Waiting to sign in", "Daxil olmağı gözləyir", "Ждут входа")} ({data!.invites.length})</summary>
              <table style={{ marginTop: 8 }}><tbody>{data!.invites.map((i) => (
                <tr key={i.email}><td>{i.email}</td><td className="small">{i.class_name ?? <span className="muted">{L(`No ${t.one}`, `${t.one} yoxdur`, `Нет: ${t.one}`)}</span>}</td>
                  <td className="small">{ago(i.created_at)}</td>
                  <td className="right"><button type="button" className="link danger" onClick={() => cancelInvite(i.email)}>{L("Cancel", "Ləğv et", "Отмена")}</button></td></tr>))}
              </tbody></table></details>
          )}
        </form>
      )}
      {rows.length === 0 ? <div className="card"><p>{L("No students yet.", "Hələ şagird yoxdur.", "Учеников пока нет.")} {org.email_domain
        ? L(`Students appear here after they sign in to the app with an @${org.email_domain} email.`, `Şagirdlər tətbiqə @${org.email_domain} e-poçtu ilə daxil olandan sonra burada görünür.`, `Ученики появятся здесь после входа в приложение с почтой @${org.email_domain}.`)
        : L("Students appear here after you invite them and they sign in to the app.", "Şagirdlər siz dəvət etdikdən və tətbiqə daxil olduqdan sonra burada görünür.", "Ученики появятся здесь после приглашения и входа в приложение.")}</p></div> : (
        <table>
          <thead><tr><th>{t.student}</th>{org.uses_classes !== false && <th>{org.schedule_by_group ? t.groups : t.group}</th>}<th>{L("Status", "Status", "Статус")}</th><th>{L("At school", "Məktəbdə", "В школе")}</th><th>{L("Daily check", "Gündəlik yoxlama", "Проверка")}</th><th>{L("Always Allowed", "Həmişə icazəli", "Всегда разреш.")}</th><th>{L("Last seen", "Son görünmə", "Был в сети")}</th><th /></tr></thead>
          <tbody>
            {rows.map(({ s, approved, pending, installed, issues, homeroom, homeId }) => {
              const name = s.full_name || s.email;
              const t = (iso: string) => new Date(iso).toLocaleTimeString(locale(), { timeZone: org.timezone, hour: "numeric", minute: "2-digit" });
              let status: { text: string; tone: string; detail?: string };
              if (!approved && pending) status = { text: L("Needs approval", "Təsdiq lazımdır", "Нужно одобрение"), tone: "warn", detail: L("Waiting for you to approve this phone", "Bu telefonun təsdiqini gözləyir", "Ждёт, пока вы одобрите телефон") };
              else if (!approved) status = { text: L("Not set up", "Qurulmayıb", "Не настроен"), tone: "", detail: L("Hasn't set up the app yet", "Tətbiqi hələ qurmayıb", "Ещё не настроил приложение") };
              else if (issues.length) status = { text: issues[0].type === "left_campus" ? L("Left school", "Məktəbi tərk edib", "Ушёл из школы") : VIOLATION_LABEL[issues[0].type], tone: "bad",
                detail: L(`Becomes a violation at ${t(issues[0].deadline_at)} unless fixed`, `Düzəlməsə, ${t(issues[0].deadline_at)}-da pozuntu olacaq`, `Станет нарушением в ${t(issues[0].deadline_at)}, если не исправить`) };
              else if (approved.screen_time_authorized === false) status = { text: L("Screen Time off", "Ekran vaxtı sönülü", "Экранное время выкл."), tone: "bad", detail: L("Ask the student to turn it back on", "Şagirddən onu yenidən açmasını xahiş edin", "Попросите ученика включить его снова") };
              else if (approved.notifications_authorized === false) status = { text: L("Notifications off", "Bildirişlər sönülü", "Уведомления выкл."), tone: "warn", detail: L("Daily check will fail", "Gündəlik yoxlama alınmayacaq", "Ежедневная проверка не пройдёт") };
              else if (approved.setup_check_status === "failed") status = { text: L("Setup check failed", "Quraşdırma yoxlaması alınmadı", "Проверка настройки не пройдена"), tone: "warn", detail: L("Picked apps that aren't allowed", "İcazəsiz tətbiqlər seçib", "Выбраны неразрешённые приложения") };
              else status = { text: L("All good", "Hər şey qaydasındadır", "Всё хорошо"), tone: "ok", detail: approved.lock_active ? L("Apps are locked", "Tətbiqlər kilidlidir", "Приложения заблокированы") : L("Apps unlocked", "Tətbiqlər açıqdır", "Приложения открыты") };
              return (
                <tr key={s.id}>
                  <td><strong>{name}</strong>{s.full_name && <div className="muted small">{s.email}</div>}
                    {(data!.parents[s.id]?.length ?? 0) > 0 && <div className="small" style={{ marginTop: 4 }}>
                      <span className="muted">{L("Family: ", "Ailə: ", "Семья: ")}</span>
                      {data!.parents[s.id].map((p, i) => <span key={p.link + i}>{i > 0 && ", "}{p.name}{p.relation && ` (${p.relation})`}
                        {p.phone && <> · <a href={`tel:${p.phone.replace(/[^+\d]/g, "")}`}>{p.phone}</a></>}</span>)}</div>}
                    {(s.extra_allowed_apps?.length ?? 0) > 0 && <div className="small" style={{ marginTop: 4 }}>{s.extra_allowed_apps!.map((a) =>
                      <span key={a} className="badge plain" title={L("Allowed for this student only", "Yalnız bu şagird üçün icazəli", "Разрешено только этому ученику")} style={{ marginRight: 4 }}>★ {a}</span>)}</div>}</td>
                  {org.uses_classes !== false && <td>{isAdmin && !org.schedule_by_group && homerooms.length > 0
                    ? <select className="cls-pick" value={homeId} disabled={placing === s.id} aria-label={L(`Class for ${name}`, `${name}: sinif`, `Класс: ${name}`)}
                        onChange={(e) => placeStudent(s.id, e.target.value)}>
                        <option value="">{L("— Choose —", "— Seçin —", "— Выбрать —")}</option>
                        {homerooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    : homeroom ? <span className="badge plain">{homeroom}</span> : <span className="muted small">{org.schedule_by_group ? L("None yet", "Hələ yoxdur", "Пока нет") : L("Not placed", "Təyin olunmayıb", "Не назначен")}</span>}</td>}
                  <td><span className={`badge ${status.tone}`}>{status.text}</span>{status.detail && <div className="muted small" style={{ marginTop: 4 }}>{status.detail}</div>}</td>
                  <td>{approved ? <span className={`badge ${approved.on_campus ? "ok" : ""}`}>{approved.on_campus ? L("On campus", "Məktəbdə", "В школе") : L("Away", "Kənarda", "Не в школе")}</span> : <span className="muted">—</span>}</td>
                  <td>{approved ? <span className={`badge ${installed.tone}`}>{installed.text === "—" ? L("No check yet", "Hələ yoxlama yoxdur", "Ещё нет") : installed.text}</span> : <span className="muted">—</span>}</td>
                  <td>{!approved ? <span className="muted">—</span>
                    : !approved.always_allowed_checked_at ? <span className="badge">{L("Never checked", "Heç yoxlanmayıb", "Не проверено")}</span>
                    : approved.always_allowed_ok === false ? <span className="badge bad" title={(approved.always_allowed_extra ?? []).join(", ")}>{L("Extra:", "Əlavə:", "Лишние:")} {(approved.always_allowed_extra ?? []).slice(0, 2).join(", ") || L("apps", "tətbiqlər", "приложения")}</span>
                    : <span className="badge ok">OK · {ago(approved.always_allowed_checked_at)}</span>}</td>
                  <td className="small">{approved ? ago(approved.last_seen_at) : "—"}
                    {approved && approved.battery_level != null && (approved.battery_level <= 20 || approved.low_power) &&
                      <div className="muted small">{L("Battery", "Batareya", "Батарея")} {approved.battery_level}%{approved.low_power ? L(" · Low Power", " · Enerjiyə qənaət", " · Энергосбережение") : ""}</div>}</td>
                  <td className="right nowrap">{isAdmin && <>
                    <button className="link" onClick={() => { setAppsMsg(null); setAppsFor({ id: s.id, name, text: (s.extra_allowed_apps ?? []).join(", ") }); }}>{L("Extra apps", "Əlavə tətbiqlər", "Доп. прил.")}</button>
                    {approved && <button className="link" onClick={() => unbind(approved, name)}>{L("Unbind phone", "Telefonu ayır", "Отвязать")}</button>}
                    <button className="link" onClick={() => removeStudents([s.id], name)} title={L("They can sign in again and come back", "Yenidən daxil olub qayıda bilər", "Сможет снова войти и вернуться")}>{L("Remove", "Çıxar", "Исключить")}</button>
                    <button className="link danger" onClick={() => deleteStudents([s.id], name)} title={L("Erase their account for good", "Hesabı həmişəlik sil", "Стереть аккаунт навсегда")}>{L("Delete", "Sil", "Удалить навсегда")}</button></>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <p className="muted small">{L("Updates every 30 seconds.", "Hər 30 saniyədən bir yenilənir.", "Обновляется каждые 30 секунд.")}</p>
      {appsMsg && <div className="notice good" style={{ marginTop: 12 }}>{appsMsg}</div>}
      {appsFor && (
        <div className="card stack" style={{ marginTop: 12 }}>
          <h2>{L(`Extra apps for ${appsFor.name}`, `${appsFor.name} üçün əlavə tətbiqlər`, `Доп. приложения для ${appsFor.name}`)}</h2>
          <p className="muted">{L("Apps this student may use during school on top of the school's list, for example a glucose monitor or hearing-aid app. Write the names exactly as on the iPhone, separated by commas.",
            "Bu şagirdin məktəb siyahısından əlavə dərs zamanı istifadə edə biləcəyi tətbiqlər, məsələn qlükoza monitoru və ya eşitmə cihazı tətbiqi. Adları iPhone-dakı kimi, vergüllə ayıraraq yazın.",
            "Приложения, которыми ученик может пользоваться на уроках сверх школьного списка, например глюкометр или приложение слухового аппарата. Пишите названия как на iPhone, через запятую.")}</p>
          <input autoFocus value={appsFor.text} onChange={(e) => setAppsFor({ ...appsFor, text: e.target.value })} placeholder={L("e.g. Dexcom G7, Seeing AI", "məs. Dexcom G7, Seeing AI", "напр. Dexcom G7, Seeing AI")} />
          <div className="row"><button onClick={saveExtraApps}>{L("Save", "Saxla", "Сохранить")}</button><button className="secondary" onClick={() => setAppsFor(null)}>{L("Cancel", "Ləğv et", "Отмена")}</button></div>
        </div>
      )}
      {(data?.removed.length ?? 0) > 0 && (
        <div className="card stack" style={{ marginTop: 16 }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <h2>{L("Removed students", "Çıxarılmış şagirdlər", "Удалённые ученики")} ({data!.removed.length})</h2>
            <button className="secondary" onClick={() => setShowRemoved(!showRemoved)}>{showRemoved ? L("Hide", "Gizlət", "Скрыть") : L("Show", "Göstər", "Показать")}</button>
          </div>
          <p className="muted small">{L("Removed students keep their account and history. They can sign in again and come back (their phone needs your approval again), or you can restore them. Delete erases the account for good.", "Çıxarılmış şagirdlərin hesabı və tarixçəsi saxlanılır. Yenidən daxil olub qayıda bilərlər (telefon yenidən təsdiq tələb edir), ya da siz bərpa edə bilərsiniz. «Sil» hesabı həmişəlik silir.", "У исключённых учеников сохраняются аккаунт и история. Они могут снова войти и вернуться (телефон нужно снова одобрить), или вы можете их восстановить. «Удалить навсегда» стирает аккаунт.")}</p>
          {showRemoved && <table><thead><tr><th>{t.student}</th><th>{L("Removed", "Çıxarılıb", "Удалён")}</th><th /></tr></thead><tbody>
            {data!.removed.map((r) => <tr key={r.id}><td><strong>{r.full_name || r.email}</strong>{r.full_name && <div className="muted small">{r.email}</div>}</td>
              <td className="small">{ago(r.removed_at)}</td>
              <td className="right nowrap">{isAdmin && <>
                <button className="link" onClick={() => restore(r.id, r.full_name || r.email)}>{L("Restore", "Bərpa et", "Восстановить")}</button>
                <button className="link danger" onClick={() => deleteStudents([r.id], r.full_name || r.email)}>{L("Delete", "Sil", "Удалить навсегда")}</button></>}</td></tr>)}
          </tbody></table>}
        </div>
      )}
    </div>
  );
}
