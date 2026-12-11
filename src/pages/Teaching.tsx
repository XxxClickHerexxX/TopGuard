import { useEffect, useState } from "react";
import { L } from "../site/i18n";
import { Link } from "react-router-dom";
import { supabase, check } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { useAuth } from "../lib/auth";
import { useOrg } from "./SchoolLayout";
import { PageHeader, Help } from "../components/Help";
import { Icon } from "../components/Icon";
import { terms } from "../lib/types";
import { isHere, type StaffStudent } from "../lib/attendance";

interface MyClass { id: string; name: string; kind: "homeroom" | "subject"; subject: string | null; students: number }
interface RosterRow { student_id: string; full_name: string | null; email: string; added_by: string }

/** Teacher home: the classes they lead or teach, who is in them, and their own phone number. */
export function Teaching() {
  const org = useOrg();
  const { profile, reload: reloadProfile } = useAuth();
  const [open, setOpen] = useState<string | null>(null);
  const [roster, setRoster] = useState<RosterRow[] | null>(null);
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const t = terms(org.edu_type);
  const { data, error } = useAsync(async () => check(await supabase.rpc("my_teaching")) as MyClass[], [org.id], 30_000);
  // Today at a glance for this teacher's own students (the server returns only students they teach).
  const today = useAsync(async () => check(await supabase.rpc("staff_students", { p_org: org.id, p_class: null })) as StaffStudent[], [org.id], 30_000);

  useEffect(() => { setPhone(profile?.phone ?? ""); }, [profile?.phone]);

  async function toggle(c: MyClass) {
    if (open === c.id) { setOpen(null); return; }
    setOpen(c.id); setRoster(null);
    const { data: rows, error } = await supabase.rpc("class_roster", { p_class: c.id });
    if (error) setMsg({ error: error.message }); else setRoster(rows as RosterRow[]);
  }

  async function savePhone(e: React.FormEvent) {
    e.preventDefault(); setMsg({});
    const { error } = await supabase.rpc("set_my_phone", { p_phone: phone });
    if (error) return setMsg({ error: error.message });
    setMsg({ ok: L("Phone number saved.", "Telefon nömrəsi saxlanıldı.", "Номер телефона сохранён.") }); reloadProfile();
  }

  const students = today.data ?? [];
  const nLeft = students.filter((r) => r.early_leave?.status === "approved").length;
  const nHere = students.filter((r) => isHere(r, org.timezone)).length;
  const nOutside = students.filter((r) => r.in_school_hours && r.device?.status === "approved" && r.device.on_campus === false
    && r.early_leave?.status !== "approved" && !r.mark).length;
  const nAppOff = students.filter((r) => r.device?.screen_time_authorized === false).length;

  const homerooms = data?.filter((c) => c.kind === "homeroom") ?? [];
  const subjects = data?.filter((c) => c.kind === "subject") ?? [];

  const list = (items: MyClass[]) => (
    <div className="grid2">
      {items.map((c) => (
        <div key={c.id} className="class-card">
          <div className="row"><h3>{c.name}</h3>{c.subject && <span className="badge plain">{c.subject}</span>}<span className="spacer" />
            <span className="badge plain">{L(`${c.students} student${c.students === 1 ? "" : "s"}`, `${c.students} şagird`, `Учеников: ${c.students}`)}</span></div>
          <div className="row">
            <button className="secondary" onClick={() => toggle(c)}>{open === c.id ? L("Hide students", "Şagirdləri gizlət", "Скрыть учеников") : t.students}</button>
            <Link className="button secondary" to={`/s/${org.id}/attendance?class=${encodeURIComponent(c.name)}`}><Icon name="check" size={16} /> {L("Attendance", "Davamiyyət", "Посещаемость")}</Link>
            <Link className="button" to={`/s/${org.id}/notices?class=${c.id}`}><Icon name="bell" size={16} /> {L("Post a notice", "Bildiriş yaz", "Написать уведомление")}</Link>
          </div>
          {open === c.id && (roster === null ? <p className="muted small">{L("Loading…", "Yüklənir…", "Загрузка…")}</p> : roster.length === 0 ? <p className="muted small">{L("No students yet.", "Hələ şagird yoxdur.", "Учеников пока нет.")}</p> :
            <div className="stack" style={{ gap: 6 }}>{roster.map((r) => (
              <div key={r.student_id} className="row small" style={{ borderTop: "1px solid var(--line)", paddingTop: 6 }}>
                <span style={{ flex: 1 }}><b>{r.full_name || r.email}</b>{r.full_name && <span className="muted"> · {r.email}</span>}</span>
                {r.added_by === "student" && <span className="badge warn">{L("Not confirmed by school yet", "Məktəb hələ təsdiqləməyib", "Школа ещё не подтвердила")}</span>}
              </div>))}</div>)}
        </div>
      ))}
    </div>
  );

  return (
    <div>
      <PageHeader title={L(`Hello${profile?.full_name ? `, ${profile.full_name}` : ""}`, `Salam${profile?.full_name ? `, ${profile.full_name}` : ""}`, `Здравствуйте${profile?.full_name ? `, ${profile.full_name}` : ""}`)}
        subtitle={L(`Your ${t.groups.toLowerCase()} at ${org.name}.`, `${org.name}: ${t.groups.toLowerCase()}nız.`.replace("lərnız", "ləriniz"), `Ваши ${t.groups.toLowerCase()} в ${org.name}.`)} />
      {error && <p className="error">{error}</p>}
      {students.length > 0 && (
        <div className="stats">
          <Link to={`/s/${org.id}/attendance`} className="stat good" style={{ color: "inherit", textDecoration: "none" }}>
            <span className="lbl">{L("Here today", "Bu gün burada", "Сегодня здесь")}</span><span className="num">{nHere}</span><small className="muted">{L(`of ${students.length}`, `${students.length} nəfərdən`, `из ${students.length}`)}</small></Link>
          <Link to={`/s/${org.id}/attendance`} className={`stat ${nOutside ? "bad" : ""}`} style={{ color: "inherit", textDecoration: "none" }}>
            <span className="lbl">{L("Outside the zone", "Zonadan kənarda", "Вне зоны")}</span><span className="num">{nOutside}</span></Link>
          <Link to={`/s/${org.id}/attendance`} className={`stat ${nAppOff ? "bad" : ""}`} style={{ color: "inherit", textDecoration: "none" }}>
            <span className="lbl">{L("App off", "Tətbiq sönülü", "Приложение выкл.")}</span><span className="num">{nAppOff}</span></Link>
          <Link to={`/s/${org.id}/early-leave`} className="stat" style={{ color: "inherit", textDecoration: "none" }}>
            <span className="lbl">{L("Left early", "Erkən çıxıb", "Ушли раньше")}</span><span className="num">{nLeft}</span></Link>
        </div>
      )}
      {msg.error && <div className="notice warn" style={{ marginBottom: 16 }}>{msg.error}</div>}
      {data && data.length === 0 && <div className="card"><p>{L(`You don't lead or teach any ${t.groups.toLowerCase()} yet. Your ${t.school.toLowerCase()}'s principal or IT admin assigns them on the ${t.groups} page.`,
        `Hələ heç bir ${t.one} sizə verilməyib. Direktor və ya İT admin onları «${t.groups}» səhifəsində təyin edir.`,
        `Вам пока не назначены ${t.groups.toLowerCase()}. Директор или IT-администратор назначает их на странице «${t.groups}».`)}</p></div>}
      {homerooms.length > 0 && <><h2>{org.edu_type === "university" ? L("Tutor of", "Tyutoru olduğunuz", "Вы тьютор") : L("Class leader of", "Rəhbəri olduğunuz sinif", "Вы классный руководитель")}</h2>{list(homerooms)}</>}
      {subjects.length > 0 && <><h2 style={{ marginTop: 24 }}>{org.edu_type === "course_center" ? L("Your groups", "Qruplarınız", "Ваши группы") : L("Subject classes", "Fənn qrupları", "Предметные группы")}</h2>{list(subjects)}</>}

      <form className="card stack" style={{ marginTop: 24 }} onSubmit={savePhone}>
        <h2>{L("Your phone number", "Telefon nömrəniz", "Ваш номер телефона")} <Help>{L("Students in the homeroom you lead see this number in the app's quick dial, so they can call their class leader.", "Rəhbəri olduğunuz sinfin şagirdləri bu nömrəni tətbiqin sürətli zəngində görür və sinif rəhbərinə zəng edə bilir.", "Ученики вашего класса видят этот номер в быстром наборе и могут позвонить классному руководителю.")}</Help></h2>
        <div className="row"><input value={phone} maxLength={30} onChange={(e) => setPhone(e.target.value)} placeholder="+994 50 000 00 00" />
          <button>{L("Save", "Saxla", "Сохранить")}</button></div>
        {msg.ok && <div className="notice good">{msg.ok}</div>}
      </form>
    </div>
  );
}
