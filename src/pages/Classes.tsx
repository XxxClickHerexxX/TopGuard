import { useState } from "react";
import { L } from "../site/i18n";
import { useSearchParams } from "react-router-dom";
import { LiveClasses } from "./LiveClasses";
import { supabase, check } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { useOrg } from "./SchoolLayout";
import { Help } from "../components/Help";
import { Icon } from "../components/Icon";
import { useAuth, isSchoolAdmin } from "../lib/auth";
import { syncPhones } from "../lib/phones";
import { terms, WEEKDAYS, type ClassRow, type ClassScheduleBlock } from "../lib/types";

interface Person { id: string; full_name: string | null; email: string }
interface Member { class_id: string; student_id: string; added_by: "student" | "admin" }

const label = (p?: Person) => (p ? p.full_name || p.email : "");

/**
 * Classes: homerooms (11A, 11B…) each with a class leader, plus subject classes with a teacher.
 * Students pick their classes in the app; the school checks and confirms them here.
 */
export function Classes() {
  const org = useOrg();
  const t = terms(org.edu_type);
  const { profile } = useAuth();
  const noClasses = org.uses_classes === false;
  const canManage = isSchoolAdmin(profile?.role) && !noClasses;   // the deputy director gets the live view only; no classes = nothing to manage
  const [params, setParams] = useSearchParams();
  const view = canManage && params.get("view") === "manage" ? "manage" : "live";
  const switchTo = (v: "live" | "manage") => setParams(v === "live" ? { view: "live" } : { view: "manage" }, { replace: true });
  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{noClasses ? L("Live", "Canlı", "Сейчас") : t.groups}</h1>
          <p className="subtitle">{noClasses ? L("Every student's phone, right now. This place has no classes: everyone follows the same hours.", "Hər şagirdin telefonu, indi. Burada sinif yoxdur: hamı eyni saatlarla.", "Телефон каждого ученика прямо сейчас. Классов нет: у всех одинаковые часы.") : view === "live" ? L(`Every student's phone, ${t.one} by ${t.one}, right now.`, `Hər şagirdin telefonu, ${t.one}-${t.one}, indi.`, `Телефон каждого ученика по группам, прямо сейчас.`)
            : org.schedule_by_group ? L(`Each ${t.one} with its teacher, students and lesson times. Phones lock only during each student's own lessons.`, `Hər ${t.one} öz müəllimi, şagirdləri və dərs vaxtları ilə. Telefonlar yalnız şagirdin öz dərsləri zamanı kilidlənir.`, `Каждая группа с учителем, учениками и временем занятий. Телефоны блокируются только во время уроков самого ученика.`)
            : L("Homerooms with their class leader, and subject classes with their teacher. You put each student in their class; it shows in their app.", "Sinif rəhbəri olan siniflər və müəllimi olan fənn qrupları. Hər şagirdi sinfinə siz yerləşdirirsiniz; bu, onun tətbiqində görünür.", "Классы с классными руководителями и предметные группы с учителями. Вы назначаете каждому ученику класс, и он видит его в приложении.")}</p>
        </div>
        {canManage && <div className="seg" role="tablist">
          <button role="tab" aria-selected={view === "live"} className={view === "live" ? "on" : ""} onClick={() => switchTo("live")}>{L("Live", "Canlı", "Сейчас")}</button>
          <button role="tab" aria-selected={view === "manage"} className={view === "manage" ? "on" : ""} onClick={() => switchTo("manage")}>{L(`Manage ${t.groups.toLowerCase()}`, "İdarə et", "Управление")}</button>
        </div>}
      </div>
      {view === "live" ? <LiveClasses /> : <ManageClasses />}
    </div>
  );
}

/** Group mode: the lesson times of one class or group. Phones of its students lock only inside these times. */
function LessonTimes({ c }: { c: ClassRow }) {
  const [day, setDay] = useState(1);
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("10:30");
  const [err, setErr] = useState<string | null>(null);
  const { data, reload } = useAsync(async () =>
    check(await supabase.from("class_schedule_blocks").select("id,class_id,weekday,start_time,end_time").eq("class_id", c.id)
      .order("weekday").order("start_time")) as ClassScheduleBlock[], [c.id]);
  async function add(e: React.FormEvent) {
    e.preventDefault(); setErr(null);
    if (end <= start) return setErr(L("The end time must be after the start time.", "Bitmə vaxtı başlama vaxtından sonra olmalıdır.", "Время окончания должно быть позже начала."));
    const { error } = await supabase.from("class_schedule_blocks").insert({ class_id: c.id, weekday: day, start_time: start, end_time: end });
    if (error) return setErr(error.message.includes("duplicate") ? L("A lesson already starts at that time on that day.", "Həmin gün bu vaxtda artıq dərs başlayır.", "В этот день в это время уже есть урок.") : error.message);
    reload(); syncPhones(c.org_id, "schedule");
  }
  async function remove(b: ClassScheduleBlock) {
    const { error } = await supabase.from("class_schedule_blocks").delete().eq("id", b.id);
    if (error) setErr(error.message); else { reload(); syncPhones(c.org_id, "schedule"); }
  }
  const hm = (x: string) => x.slice(0, 5);
  return (
    <div className="stack" style={{ gap: 6 }}>
      {data?.length === 0 && <p className="muted small">{L(`No lesson times yet, so these students' phones never lock for this ${c.kind === "homeroom" ? "class" : "group"}.`, `Hələ dərs vaxtı yoxdur, ona görə bu şagirdlərin telefonları bu ${c.kind === "homeroom" ? "sinif" : "qrup"} üçün kilidlənmir.`, `Времени занятий пока нет, поэтому телефоны этих учеников для этой группы не блокируются.`)}</p>}
      {data?.map((b) => (
        <div key={b.id} className="row small" style={{ borderTop: "1px solid var(--line)", paddingTop: 6 }}>
          <span style={{ flex: 1 }}><b>{WEEKDAYS[b.weekday]}</b> {hm(b.start_time)}–{hm(b.end_time)}</span>
          <button type="button" className="link danger" onClick={() => remove(b)}>{L("Remove", "Çıxar", "Убрать")}</button>
        </div>
      ))}
      <form className="row small" onSubmit={add} style={{ flexWrap: "wrap" }}>
        <select value={day} onChange={(e) => setDay(Number(e.target.value))} style={{ width: "auto" }}>
          {WEEKDAYS.map((w, i) => <option key={w} value={i}>{w}</option>)}</select>
        <input type="time" value={start} onChange={(e) => setStart(e.target.value)} style={{ width: "auto" }} required />
        <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} style={{ width: "auto" }} required />
        <button className="secondary"><Icon name="plus" size={14} /> {L("Add lesson", "Dərs əlavə et", "Добавить урок")}</button>
      </form>
      {err && <p className="error small">{err}</p>}
    </div>
  );
}

function ManageClasses() {
  const org = useOrg();
  const t = terms(org.edu_type);
  const byGroup = org.schedule_by_group;
  const isCenter = org.edu_type === "course_center";
  const [times, setTimes] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const [homeroomNames, setHomeroomNames] = useState("11A, 11B, 11C, 11D");
  const [subject, setSubject] = useState({ name: "", subject: "", teacher: "" });
  const [open, setOpen] = useState<string | null>(null);
  const { data, error, reload } = useAsync(async () => {
    const classes = check(await supabase.from("classes").select("id,org_id,name,kind,subject,teacher_id").eq("org_id", org.id).order("name")) as ClassRow[];
    const teachers = check(await supabase.from("profiles").select("id,full_name,email").eq("org_id", org.id).eq("role", "teacher").order("full_name")) as Person[];
    const students = check(await supabase.from("profiles").select("id,full_name,email").eq("org_id", org.id).eq("role", "student")
      .is("removed_at", null).order("email")) as Person[];
    const members = classes.length ? check(await supabase.from("class_members").select("class_id,student_id,added_by")
      .in("class_id", classes.map((c) => c.id))) as Member[] : [];
    return { classes, teachers, students, members };
  }, [org.id], 30_000);

  const fail = (m: string) => setMsg({ error: m });
  const NOT_ASSIGNED = L("— Not assigned —", "— Təyin olunmayıb —", "— Не назначен —");

  async function addHomerooms(e: React.FormEvent) {
    e.preventDefault(); setMsg({});
    const existing = new Set((data?.classes ?? []).map((c) => c.name.toLowerCase()));
    const names = [...new Set(homeroomNames.split(/[,\n]/).map((n) => n.trim()).filter(Boolean))];
    const fresh = names.filter((n) => !existing.has(n.toLowerCase()));
    if (!fresh.length) return fail(names.length ? L("Those classes already exist.", "Bu siniflər artıq var.", "Такие классы уже есть.") : L("Type at least one class name, e.g. 11A.", "Ən azı bir sinif adı yazın, məs. 11A.", "Введите хотя бы одно название, напр. 11А."));
    const { error } = await supabase.from("classes").insert(fresh.map((name) => ({ org_id: org.id, name, kind: "homeroom" })));
    if (error) return fail(error.message);
    setMsg({ ok: L(`Added ${fresh.join(", ")}. Now choose a class leader for each.`, `Əlavə olundu: ${fresh.join(", ")}. İndi hər biri üçün sinif rəhbəri seçin.`, `Добавлено: ${fresh.join(", ")}. Теперь выберите классного руководителя для каждого.`) }); reload();
  }

  async function addSubject(e: React.FormEvent) {
    e.preventDefault(); setMsg({});
    const { error } = await supabase.from("classes").insert({
      org_id: org.id, name: subject.name.trim(), kind: "subject", subject: subject.subject.trim() || null, teacher_id: subject.teacher || null });
    if (error) return fail(error.message.includes("duplicate") ? L("A class with that name already exists.", "Bu adda sinif artıq var.", "Класс с таким названием уже есть.") : error.message);
    setMsg({ ok: L(`Added ${subject.name.trim()}.`, `Əlavə olundu: ${subject.name.trim()}.`, `Добавлено: ${subject.name.trim()}.`) }); setSubject({ name: "", subject: "", teacher: "" }); reload();
  }

  async function setTeacher(c: ClassRow, teacherId: string) {
    const { error } = await supabase.from("classes").update({ teacher_id: teacherId || null }).eq("id", c.id);
    if (error) fail(error.message); else reload();
  }

  async function deleteClass(c: ClassRow) {
    if (!confirm(L(`Delete ${c.name}? Students leave this class and its notices are deleted.`, `${c.name} silinsin? Şagirdlər bu sinifdən çıxır və bildirişləri silinir.`, `Удалить ${c.name}? Ученики выйдут из класса, его уведомления удалятся.`))) return;
    const { error } = await supabase.from("classes").delete().eq("id", c.id);
    if (error) fail(error.message); else { setMsg({ ok: L(`${c.name} deleted.`, `${c.name} silindi.`, `${c.name} удалён.`) }); reload(); }
  }

  async function addStudent(c: ClassRow, studentId: string) {
    if (!studentId) return;
    if (c.kind === "homeroom") {
      // One homeroom per student: take them out of any other homeroom first.
      const others = (data?.classes ?? []).filter((x) => x.kind === "homeroom" && x.id !== c.id).map((x) => x.id);
      if (others.length) {
        const { error } = await supabase.from("class_members").delete().eq("student_id", studentId).in("class_id", others);
        if (error) return fail(error.message);
      }
    }
    const { error } = await supabase.from("class_members").upsert({ class_id: c.id, student_id: studentId, added_by: "admin" });
    if (error) fail(error.message); else reload();
  }

  async function confirmMember(m: Member) {
    const { error } = await supabase.from("class_members").update({ added_by: "admin" }).eq("class_id", m.class_id).eq("student_id", m.student_id);
    if (error) fail(error.message); else reload();
  }

  async function confirmAll(c: ClassRow) {
    const { error } = await supabase.from("class_members").update({ added_by: "admin" }).eq("class_id", c.id).eq("added_by", "student");
    if (error) fail(error.message); else reload();
  }

  async function removeMember(m: Member, who: string, cls: string) {
    if (!confirm(L(`Take ${who} out of ${cls}?`, `${who} ${cls} sinfindən çıxarılsın?`, `Убрать ${who} из ${cls}?`))) return;
    const { error } = await supabase.from("class_members").delete().eq("class_id", m.class_id).eq("student_id", m.student_id);
    if (error) fail(error.message); else reload();
  }

  const teacherById = (id: string | null) => data?.teachers.find((t) => t.id === id);
  const studentById = (id: string) => data?.students.find((s) => s.id === id);
  const homerooms = data?.classes.filter((c) => c.kind === "homeroom") ?? [];
  const subjects = data?.classes.filter((c) => c.kind === "subject") ?? [];
  const toCheck = (data?.members ?? []).filter((m) => m.added_by === "student" && studentById(m.student_id)).length;
  const noGroup = (data?.students ?? []).filter((s) => !data!.members.some((m) => m.student_id === s.id)).length;
  const noHomeroom = (data?.students ?? []).filter((s) =>
    !data!.members.some((m) => m.student_id === s.id && homerooms.some((h) => h.id === m.class_id))).length;

  function card(c: ClassRow) {
    const members = (data?.members ?? []).filter((m) => m.class_id === c.id && studentById(m.student_id));
    const pending = members.filter((m) => m.added_by === "student").length;
    const notIn = (data?.students ?? []).filter((s) => !members.some((m) => m.student_id === s.id));
    const isOpen = open === c.id;
    return (
      <div key={c.id} className="class-card">
        <div className="row">
          <h3>{c.name}</h3>
          {c.subject && <span className="badge plain">{c.subject}</span>}
          <span className="spacer" />
          <span className="badge plain">{L(`${members.length} student${members.length === 1 ? "" : "s"}`, `${members.length} şagird`, `Учеников: ${members.length}`)}</span>
          {pending > 0 && <span className="badge warn">{L(`${pending} to check`, `${pending} yoxlanmalı`, `проверить: ${pending}`)}</span>}
        </div>
        <label className="small">{c.kind === "homeroom" ? L("Class leader", "Sinif rəhbəri", "Классный руководитель") : L("Teacher", "Müəllim", "Учитель")}
          <select value={c.teacher_id ?? ""} onChange={(e) => setTeacher(c, e.target.value)}>
            <option value="">{NOT_ASSIGNED}</option>
            {data?.teachers.map((t) => <option key={t.id} value={t.id}>{label(t)}</option>)}
          </select>
        </label>
        <div className="row">
          <button className="secondary" onClick={() => setOpen(isOpen ? null : c.id)}>{isOpen ? L("Hide students", "Şagirdləri gizlət", "Скрыть учеников") : t.students}</button>
          {byGroup && <button className="secondary" onClick={() => setTimes(times === c.id ? null : c.id)}>{times === c.id ? L("Hide lesson times", "Dərs vaxtlarını gizlət", "Скрыть время занятий") : L("Lesson times", "Dərs vaxtları", "Время занятий")}</button>}
          <span className="spacer" />
          <button className="link danger" onClick={() => deleteClass(c)}><Icon name="trash" size={14} /> {L("Delete", "Sil", "Удалить")}</button>
        </div>
        {byGroup && times === c.id && <LessonTimes c={c} />}
        {isOpen && (
          <div className="stack" style={{ gap: 8 }}>
            {members.length === 0 && <p className="muted small">{byGroup ? L("No students yet. Add them here, or choose this group when you invite students.", "Hələ şagird yoxdur. Onları burada əlavə edin və ya şagirdləri dəvət edəndə bu qrupu seçin.", "Учеников пока нет. Добавьте их здесь или выберите эту группу при приглашении.")
              : L("No students yet. Add them here, or pick the class on the Students page.", "Hələ şagird yoxdur. Onları burada və ya Şagirdlər səhifəsində əlavə edin.", "Учеников пока нет. Добавьте их здесь или на странице «Ученики».")}</p>}
            {pending > 1 && <button className="link" style={{ alignSelf: "flex-start" }} onClick={() => confirmAll(c)}>{L(`Confirm all ${pending}`, `Hamısını təsdiqlə (${pending})`, `Подтвердить все (${pending})`)}</button>}
            {members.map((m) => {
              const s = studentById(m.student_id)!;
              return (
                <div key={m.student_id} className="row small" style={{ borderTop: "1px solid var(--line)", paddingTop: 8 }}>
                  <span style={{ flex: 1 }}><b>{label(s)}</b>{s.full_name && <span className="muted"> · {s.email}</span>}</span>
                  {m.added_by === "student"
                    ? <><span className="badge warn">{L("Picked by student", "Şagird seçib", "Выбрано учеником")}</span><button className="link" onClick={() => confirmMember(m)}>{L("Confirm", "Təsdiqlə", "Подтвердить")}</button></>
                    : <span className="badge ok">{L("Confirmed", "Təsdiqlənib", "Подтверждено")}</span>}
                  <button className="link danger" onClick={() => removeMember(m, label(s), c.name)}>{L("Remove", "Çıxar", "Убрать")}</button>
                </div>
              );
            })}
            {notIn.length > 0 && (
              <select value="" onChange={(e) => addStudent(c, e.target.value)}>
                <option value="">{L(`+ Add a student to ${c.name}…`, `+ ${c.name} sinfinə şagird əlavə et…`, `+ Добавить ученика в ${c.name}…`)}</option>
                {notIn.map((s) => <option key={s.id} value={s.id}>{label(s)}</option>)}
              </select>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      {msg.ok && <div className="notice good" style={{ marginBottom: 16 }}>{msg.ok}</div>}
      {msg.error && <div className="notice warn" style={{ marginBottom: 16 }}>{msg.error}</div>}
      {error && <p className="error">{error}</p>}

      <div className="stats">
        {!isCenter && <div className="stat"><span className="lbl">{org.edu_type === "university" ? t.groups : L("Homerooms", "Siniflər", "Классы")}</span><span className="num">{homerooms.length}</span></div>}
        <div className="stat"><span className="lbl">{isCenter ? t.groups : L("Subject classes", "Fənn qrupları", "Предметные группы")}</span><span className="num">{subjects.length}</span></div>
        <div className={`stat ${toCheck ? "bad" : ""}`}><span className="lbl">{L("To check", "Yoxlanmalı", "Проверить")} <Help>{L("Classes a student picked in the app that the school hasn't confirmed yet. Open a class and press Confirm, or Remove if it's wrong.", "Şagirdin tətbiqdə seçdiyi, məktəbin hələ təsdiqləmədiyi siniflər. Sinfi açıb Təsdiqlə və ya səhvdirsə Çıxar düyməsini basın.", "Классы, которые ученик выбрал в приложении, а школа ещё не подтвердила. Откройте класс и нажмите «Подтвердить» или «Убрать», если ошибка.")}</Help></span><span className="num">{toCheck}</span></div>
        <div className="stat"><span className="lbl">{isCenter ? L("Students without a group", "Qrupsuz tələbələr", "Студенты без группы") : L("Students without a homeroom", "Sinifsiz şagirdlər", "Ученики без класса")}</span><span className="num">{isCenter ? noGroup : noHomeroom}</span></div>
      </div>

      <div className="grid2">
        {!isCenter && <form className="card stack" onSubmit={addHomerooms}>
          <h2>{L("Add homerooms", "Sinif əlavə et", "Добавить классы")}</h2>
          <label>{L("Class names, separated by commas", "Sinif adları, vergüllə ayrılmış", "Названия классов через запятую")}<input value={homeroomNames} onChange={(e) => setHomeroomNames(e.target.value)} /></label>
          <p className="muted small">{L("Each homeroom has one class leader. A student belongs to one homeroom; their class leader appears in their app's quick dial.", "Hər sinfin bir sinif rəhbəri var. Şagird bir sinfə aiddir; sinif rəhbəri tətbiqin sürətli zəngində görünür.", "У каждого класса один классный руководитель. Ученик состоит в одном классе; руководитель виден в быстром наборе.")}</p>
          <div><button><Icon name="plus" size={16} /> {L("Add homerooms", "Sinif əlavə et", "Добавить классы")}</button></div>
        </form>}
        <form className="card stack" onSubmit={addSubject}>
          <h2>{isCenter ? L("Add a group", "Qrup əlavə et", "Добавить группу") : L("Add a subject class", "Fənn qrupu əlavə et", "Добавить предметную группу")}</h2>
          <div className="grid3">
            <label>{isCenter ? L("Group name", "Qrupun adı", "Название группы") : L("Class name", "Sinfin adı", "Название")}<input required maxLength={60} value={subject.name} onChange={(e) => setSubject({ ...subject, name: e.target.value })} placeholder={isCenter ? L("e.g. IELTS A (evening)", "məs. IELTS A (axşam)", "напр. IELTS A (вечер)") : L("e.g. 11 Physics", "məs. 11 Fizika", "напр. 11 Физика")} /></label>
            <label>{isCenter ? L("Course", "Kurs", "Курс") : L("Subject", "Fənn", "Предмет")}<input maxLength={60} value={subject.subject} onChange={(e) => setSubject({ ...subject, subject: e.target.value })} placeholder={isCenter ? L("e.g. IELTS", "məs. IELTS", "напр. IELTS") : L("e.g. Physics", "məs. Fizika", "напр. Физика")} /></label>
          </div>
          <label>{L("Teacher", "Müəllim", "Учитель")}<select value={subject.teacher} onChange={(e) => setSubject({ ...subject, teacher: e.target.value })}>
            <option value="">{NOT_ASSIGNED}</option>
            {data?.teachers.map((t) => <option key={t.id} value={t.id}>{label(t)}</option>)}
          </select></label>
          {isCenter && <p className="muted small">{L("A student can be in several groups. Add each group's lesson times after creating it; phones lock only during their own lessons.", "Tələbə bir neçə qrupda ola bilər. Qrupu yaratdıqdan sonra dərs vaxtlarını əlavə edin; telefonlar yalnız öz dərsləri zamanı kilidlənir.", "Студент может быть в нескольких группах. После создания добавьте время занятий; телефоны блокируются только во время своих уроков.")}</p>}
          <div><button disabled={!subject.name.trim()}><Icon name="plus" size={16} /> {isCenter ? L("Add group", "Qrup əlavə et", "Добавить группу") : L("Add class", "Əlavə et", "Добавить")}</button></div>
        </form>
      </div>
      {data && data.teachers.length === 0 && <div className="notice warn" style={{ marginTop: 16 }}>{L("No teachers have signed in yet. Add them on the Staff page; they appear here once they sign in for the first time.", "Hələ heç bir müəllim daxil olmayıb. Onları Heyət səhifəsində əlavə edin; ilk dəfə daxil olandan sonra burada görünəcəklər.", "Учителя ещё не входили. Добавьте их на странице «Сотрудники»; они появятся здесь после первого входа.")}</div>}

      {(!isCenter || homerooms.length > 0) && <>
        <h2 style={{ marginTop: 24 }}>{org.edu_type === "university" ? t.groups : L("Homerooms", "Siniflər", "Классы")}</h2>
        {homerooms.length === 0 ? <p className="muted">{L("No homerooms yet.", "Hələ sinif yoxdur.", "Классов пока нет.")}</p> : <div className="grid2">{homerooms.map(card)}</div>}
      </>}
      <h2 style={{ marginTop: 24 }}>{isCenter ? t.groups : L("Subject classes", "Fənn qrupları", "Предметные группы")}</h2>
      {subjects.length === 0 ? <p className="muted">{isCenter ? L("No groups yet.", "Hələ qrup yoxdur.", "Групп пока нет.") : L("No subject classes yet.", "Hələ fənn qrupu yoxdur.", "Предметных групп пока нет.")}</p> : <div className="grid2">{subjects.map(card)}</div>}
    </div>
  );
}
