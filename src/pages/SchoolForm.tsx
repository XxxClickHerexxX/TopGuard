import { useEffect, useMemo, useState } from "react";
import { L } from "../site/i18n";
import { useNavigate, useParams } from "react-router-dom";
import { supabase, check } from "../lib/supabase";
import { GeofenceMap, type Geofence } from "../components/GeofenceMap";
import { SchoolAdmins } from "./SchoolAdmins";
import { EDU_TYPE_NAME, type EduType, type Organization } from "../lib/types";

const TIMEZONES: string[] = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone") ?? ["America/New_York"];

/** Platform owner: create a school, or edit an existing one (name, domain, time zone, geofence) and manage its admins. */
export function SchoolForm() {
  const { orgId } = useParams();
  const isNew = !orgId;
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [eduType, setEduType] = useState<EduType>("school");
  const [byGroup, setByGroup] = useState(false);
  const [timezone, setTimezone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone || "America/New_York");
  const [fence, setFence] = useState<Geofence | null>(null);
  const [saving, setSaving] = useState(false);
  const [usesClasses, setUsesClasses] = useState(true);
  const [hasUsesClasses, setHasUsesClasses] = useState(false);   // false until the server has migration 049
  const [error, setError] = useState<string | null>(null);
  // How students join: by their school email domain, or only from a list the school uploads (EA 2026-12-09).
  const [joinBy, setJoinBy] = useState<"domain" | "list">("domain");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isNew) return;
    supabase.from("organizations").select("*").eq("id", orgId).single().then(({ data, error }) => {
      if (error) return setError(error.message);
      const o = data as Organization;
      setName(o.name); setDomain(o.email_domain ?? ""); setTimezone(o.timezone); setJoinBy(o.email_domain ? "domain" : "list");
      setEduType(o.edu_type ?? "school"); setByGroup(!!o.schedule_by_group); setUsesClasses(o.uses_classes !== false); setHasUsesClasses(o.uses_classes !== undefined);
      if (o.geofence_lat != null && o.geofence_lng != null)
        setFence({ lat: o.geofence_lat, lng: o.geofence_lng, radius: o.geofence_radius_m ?? 250 });
    });
  }, [orgId, isNew]);

  const domainOk = useMemo(() => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain), [domain]);
  // Course centers usually have no email domain of their own (students use Gmail etc.), so they invite students by email.
  const domainNeeded = joinBy === "domain" && eduType !== "course_center";

  async function save(e: React.FormEvent) {
    e.preventDefault(); setError(null); setSaved(false);
    if (!fence) return setError(L("Place the school on the map first.", "Əvvəlcə məktəbi xəritədə yerləşdirin.", "Сначала отметьте школу на карте."));
    if (joinBy === "domain" && (domainNeeded ? !domainOk : domain !== "" && !domainOk))
      return setError(domainNeeded ? L("Email domain must look like school.edu (no @).", "E-poçt domeni school.edu kimi olmalıdır (@ olmadan).", "Домен должен выглядеть как school.edu (без @).") : L("Leave the email domain empty, or write it like center.az (no @).", "E-poçt domenini boş saxlayın və ya center.az kimi yazın (@ olmadan).", "Оставьте домен пустым или напишите как center.az (без @)."));
    setSaving(true);
    const row = { name: name.trim(), email_domain: joinBy === "list" ? null : domain || null, timezone,
      edu_type: eduType, ...(hasUsesClasses || !usesClasses ? { uses_classes: usesClasses } : {}),
      // No classes = one timetable for everyone, so lesson times can't be per group.
      schedule_by_group: !usesClasses ? false : eduType === "course_center" ? true : byGroup,
      geofence_lat: fence.lat, geofence_lng: fence.lng, geofence_radius_m: fence.radius };
    try {
      if (isNew) {
        const created = check(await supabase.from("organizations").insert(row).select("id").single()) as { id: string };
        nav(`/schools/${created.id}/setup`);
      } else {
        check(await supabase.from("organizations").update(row).eq("id", orgId));
        setSaved(true);
      }
    } catch (err) {
      const m = err instanceof Error ? err.message : String(err);
      setError(m.includes("domain_required") ? L("Schools without an email domain need the newest server update (migration 052). Use an email domain for now.", "E-poçt domeni olmayan məktəblər üçün ən son server yeniləməsi (miqrasiya 052) lazımdır. Hələlik e-poçt domeni istifadə edin.", "Для школ без домена нужно последнее обновление сервера (миграция 052). Пока укажите домен.")
        : m.includes("duplicate") ? L("A school with this email domain already exists.", "Bu e-poçt domeni ilə məktəb artıq var.", "Школа с таким доменом уже есть.") : m);
    } finally { setSaving(false); }
  }

  return (
    <div>
      <div className="page-head"><div><h1>{isNew ? L(`Add ${EDU_TYPE_NAME[eduType].toLowerCase()}`, `${EDU_TYPE_NAME[eduType]} əlavə et`, `Добавить: ${EDU_TYPE_NAME[eduType].toLowerCase()}`) : L(`Set up ${name || "school"}`, `${name || "Məktəb"}: ayarlar`, `Настройка: ${name || "школа"}`)}</h1>
        <p className="subtitle">{L("Only you (the platform owner) can change these. School admins can resize the area later.", "Bunları yalnız siz (platforma sahibi) dəyişə bilərsiniz. Məktəb adminləri sonra ərazinin ölçüsünü dəyişə bilər.", "Это можете менять только вы (владелец платформы). Администраторы школы потом могут изменить размер зоны.")}</p></div></div>
      <form className="card stack" onSubmit={save}>
        <div className="grid2">
          <label>{L("Type", "Növ", "Тип")}
            <select value={eduType} onChange={(e) => setEduType(e.target.value as EduType)}>
              {(Object.keys(EDU_TYPE_NAME) as EduType[]).map((t) => <option key={t} value={t}>{EDU_TYPE_NAME[t]}</option>)}
            </select>
            <small className="muted">{eduType === "course_center"
              ? L("Small education companies (exam prep, language courses). Students are invited by email and put into groups; each group has its own lesson times.", "Kiçik təhsil şirkətləri (imtahan hazırlığı, dil kursları). Tələbələr e-poçtla dəvət olunur və qruplara bölünür; hər qrupun öz dərs vaxtı var.", "Небольшие учебные компании (подготовка к экзаменам, языковые курсы). Студентов приглашают по почте и делят на группы; у каждой группы своё время занятий.")
              : eduType === "university" ? L("Rector, vice-rectors/deans, tutors and academic groups.", "Rektor, prorektorlar/dekanlar, tyutorlar və akademik qruplar.", "Ректор, проректоры/деканы, тьюторы и академические группы.") : L("Director, deputy directors, class teachers and classes.", "Direktor, direktor müavinləri, sinif rəhbərləri və siniflər.", "Директор, заместители, классные руководители и классы.")}</small>
          </label>
          <label>{L("Name", "Ad", "Название")}<input required value={name} onChange={(e) => setName(e.target.value)} placeholder={eduType === "course_center" ? "Example Academy" : "Lincoln High School"} /></label>
          <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0, gap: 6 }}>
            <legend style={{ fontWeight: 700, marginBottom: 6 }}>{L("How students join", "Şagirdlər necə qoşulur", "Как присоединяются ученики")}</legend>
            <label className="row" style={{ gap: 8, alignItems: "center" }}><input type="radio" name="join-by" checked={joinBy === "domain"} onChange={() => setJoinBy("domain")} style={{ width: "auto" }} />
              <span>{L("By school email domain", "Məktəb e-poçt domeni ilə", "По домену школьной почты")} <small className="muted">{L("(anyone with @school.az joins by signing in)", "(@school.az olan hər kəs daxil olaraq qoşulur)", "(каждый с @school.az присоединяется при входе)")}</small></span></label>
            <label className="row" style={{ gap: 8, alignItems: "center" }}><input type="radio" name="join-by" checked={joinBy === "list"} onChange={() => setJoinBy("list")} style={{ width: "auto" }} />
              <span>{L("From a list of emails", "E-poçt siyahısından", "По списку адресов")} <small className="muted">{L("(the school uploads a CSV on the Students page; any address, e.g. Gmail)", "(məktəb Şagirdlər səhifəsində CSV yükləyir; istənilən ünvan, məs. Gmail)", "(школа загружает CSV на странице учеников; любой адрес, напр. Gmail)")}</small></span></label>
          </fieldset>
          {joinBy === "domain" && <label>{L("Student email domain", "Şagird e-poçt domeni", "Домен почты учеников")}{!domainNeeded && L(" (optional)", " (istəyə bağlı)", " (необязательно)")}
            <input required={domainNeeded} value={domain} onChange={(e) => setDomain(e.target.value.toLowerCase().replace(/^@/, "").trim())} placeholder={domainNeeded ? "lincoln.edu" : L("Leave empty if students use their own email", "Tələbələr öz e-poçtlarından istifadə edirsə boş saxlayın", "Оставьте пустым, если у студентов своя почта")} />
            <small className={domain && !domainOk ? "error" : "muted"}>{domain
              ? L(`Students who sign in with an @${domain} email join automatically.`, `@${domain} e-poçtu ilə daxil olan şagirdlər avtomatik qoşulur.`, `Ученики с почтой @${domain} присоединяются автоматически.`)
              : domainNeeded ? L("Students who sign in with an @school.edu email join this school.", "@school.edu e-poçtu ilə daxil olan şagirdlər bu məktəbə qoşulur.", "Ученики с почтой @school.edu присоединяются к этой школе.") : L("Without a domain, students join only when you invite them on the Students page.", "Domen olmadan tələbələr yalnız Tələbələr səhifəsində dəvət etdikdə qoşulur.", "Без домена студенты присоединяются, только когда вы пригласите их на странице студентов.")}</small>
          </label>}
          <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0, gap: 6 }}>
            <legend style={{ fontWeight: 700, marginBottom: 6 }}>{L("Students are in", "Tələbələr", "Ученики")}</legend>
            <label className="row" style={{ gap: 8, alignItems: "center" }}><input type="radio" name="uses-classes" checked={usesClasses} onChange={() => setUsesClasses(true)} style={{ width: "auto" }} />
              <span>{eduType === "course_center" ? L("Groups", "Qruplarda", "Группах") : L("Classes", "Siniflərdə", "Классах")} <small className="muted">{L("(like a school: the admin puts each student in a class)", "(məktəb kimi: admin hər şagirdi sinfə yerləşdirir)", "(как в школе: админ назначает каждому класс)")}</small></span></label>
            <label className="row" style={{ gap: 8, alignItems: "center" }}><input type="radio" name="uses-classes" checked={!usesClasses} onChange={() => setUsesClasses(false)} style={{ width: "auto" }} />
              <span>{L("No classes, everyone together", "Sinif yoxdur, hamı birlikdə", "Без классов, все вместе")} <small className="muted">{L("(one timetable for everyone; no class pages in the panel or the app)", "(hamı üçün bir cədvəl; paneldə və tətbiqdə sinif səhifəsi yoxdur)", "(одно расписание для всех; без страниц классов в панели и приложении)")}</small></span></label>
          </fieldset>
          {eduType !== "course_center" && usesClasses && (
            <label className="row" style={{ gap: 8, alignItems: "center" }}>
              <input type="checkbox" checked={byGroup} onChange={(e) => setByGroup(e.target.checked)} style={{ width: "auto" }} />
              <span>{L("Lesson times per group", "Hər qrup üçün dərs vaxtı", "Время уроков по группам")} <small className="muted">{L("(each class or group has its own timetable; students can't pick their own groups)", "(hər sinfin və ya qrupun öz cədvəli var; şagirdlər qrupu özləri seçə bilmir)", "(у каждого класса или группы своё расписание; ученики не выбирают группу сами)")}</small></span>
            </label>
          )}
          <label>{L("Time zone", "Saat qurşağı", "Часовой пояс")}
            <select value={timezone} onChange={(e) => setTimezone(e.target.value)}>
              {TIMEZONES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
        </div>
        <h3>{L("School area (geofence)", "Məktəb ərazisi (zona)", "Территория школы (геозона)")}</h3>
        <GeofenceMap value={fence} onChange={setFence} />
        {error && <p className="error">{error}</p>}
        {saved && <p className="ok">{L("Saved.", "Yadda saxlanıldı.", "Сохранено.")}</p>}
        <div><button disabled={saving}>{saving ? L("Saving…", "Saxlanılır…", "Сохраняем…") : isNew ? L("Create school", "Məktəb yarat", "Создать школу") : L("Save changes", "Dəyişiklikləri saxla", "Сохранить изменения")}</button></div>
      </form>
      {!isNew && orgId && <SchoolAdmins orgId={orgId} />}
    </div>
  );
}
