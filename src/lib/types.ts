import { L, tri } from "../site/i18n";

export type Role = "platform_owner" | "admin" | "principal" | "deputy" | "teacher" | "security" | "reception" | "student" | "member" | "guardian";
/** School staff roles, in the order they're listed. "admin" is shown as IT admin. */
export type StaffRole = "principal" | "deputy" | "admin" | "teacher" | "security" | "reception";
export const STAFF_ROLES: StaffRole[] = ["principal", "deputy", "admin", "teacher", "security", "reception"];
/** Roles only the principal (or the platform owner) can add, change or remove. */
export const MANAGER_ROLES: StaffRole[] = ["principal", "admin"];

/** What kind of place an organization is. Set by the platform owner. */
export type EduType = "school" | "university" | "course_center";
export const EDU_TYPE_NAME = tri<EduType>({
  school: ["School", "Məktəb", "Школа"], university: ["University", "Universitet", "Университет"], course_center: ["Course center", "Kurs mərkəzi", "Учебный центр"],
});

/** Staff role names per institution type (English with the Azerbaijani title in brackets; Azerbaijani; Russian). */
const ROLE_NAMES: Record<EduType, Record<StaffRole, string>> = {
  school: tri<StaffRole>({
    principal: ["Principal (Direktor)", "Direktor", "Директор"], deputy: ["Deputy director (Direktor müavini)", "Direktor müavini", "Заместитель директора"],
    admin: ["IT admin", "İT admin", "IT-администратор"], teacher: ["Homeroom teacher (Sinif rəhbəri)", "Sinif rəhbəri", "Классный руководитель"],
    security: ["Security", "Mühafizə", "Охрана"], reception: ["Reception", "Qəbul", "Ресепшн"],
  }),
  university: tri<StaffRole>({
    principal: ["Rector (Rektor)", "Rektor", "Ректор"], deputy: ["Vice-rector / Dean (Prorektor / Dekan)", "Prorektor / Dekan", "Проректор / Декан"],
    admin: ["IT admin", "İT admin", "IT-администратор"], teacher: ["Group tutor (Tyutor)", "Tyutor", "Тьютор группы"],
    security: ["Security", "Mühafizə", "Охрана"], reception: ["Reception", "Qəbul", "Ресепшн"],
  }),
  course_center: tri<StaffRole>({
    principal: ["Director", "Direktor", "Директор"], deputy: ["Manager", "Menecer", "Менеджер"], admin: ["IT admin", "İT admin", "IT-администратор"],
    teacher: ["Teacher", "Müəllim", "Преподаватель"], security: ["Security", "Mühafizə", "Охрана"], reception: ["Reception / front desk", "Qəbul", "Ресепшн"],
  }),
};
export const staffRoleName = (role: StaffRole, type: EduType = "school") => ROLE_NAMES[type][role];
/** Kept for places that don't know the institution type. */
export const STAFF_ROLE_NAME: Record<StaffRole, string> = ROLE_NAMES.school;
export const STAFF_ROLE_DETAIL = tri<StaffRole>({
  principal: ["Everything an IT admin can do, and the only one who adds or removes the principal and IT admins.",
    "İT adminin edə bildiyi hər şey, üstəlik direktoru və İT adminləri yalnız o əlavə edir və ya silir.",
    "Всё, что может IT-администратор, и только он добавляет или удаляет директора и IT-администраторов."],
  deputy: ["Sees the whole school, follows up violations, early leave, attendance, notices and announcements. No setup.",
    "Bütün məktəbi görür, pozuntuları, erkən çıxışı, davamiyyəti, bildirişləri və elanları izləyir. Ayarlara girişi yoxdur.",
    "Видит всю школу, разбирает нарушения, ранний уход, посещаемость, уведомления и объявления. Без настроек."],
  admin: ["Phones, apps, school zone, timetable and staff.", "Telefonlar, tətbiqlər, məktəb zonası, dərs cədvəli və heyət.", "Телефоны, приложения, зона школы, расписание и сотрудники."],
  teacher: ["Their classes: notices, attendance, early leave for their homeroom.", "Öz sinifləri: bildirişlər, davamiyyət, öz sinfi üçün erkən çıxış.",
    "Свои классы: уведомления, посещаемость, ранний уход для своего класса."],
  security: ["Early-leave codes at the gate, who's in the zone, marks students present.", "Darvazada erkən çıxış kodları, kimin zonada olduğu, şagirdləri iştirakçı qeyd edir.",
    "Коды раннего ухода на входе, кто в зоне, отмечает присутствующих учеников."],
  reception: ["Early-leave codes and attendance.", "Erkən çıxış kodları və davamiyyət.", "Коды раннего ухода и посещаемость."],
});

/** Words that change with the institution type. */
export function terms(type: EduType = "school") {
  const student = L("Student", "Tələbə", "Студент"), students = L("Students", "Tələbələr", "Студенты");
  if (type === "university") return { group: L("Academic group (Akademik qrup)", "Akademik qrup", "Академическая группа"), groups: L("Academic groups", "Akademik qruplar", "Академические группы"),
    one: L("group", "qrup", "группа"), student, students, school: L("University", "Universitet", "Университет") };
  if (type === "course_center") return { group: L("Group", "Qrup", "Группа"), groups: L("Groups", "Qruplar", "Группы"), one: L("group", "qrup", "группа"),
    student, students, school: L("Course center", "Kurs mərkəzi", "Учебный центр") };
  return { group: L("Class", "Sinif", "Класс"), groups: L("Classes", "Siniflər", "Классы"), one: L("class", "sinif", "класс"),
    student: L("Student", "Şagird", "Ученик"), students: L("Students", "Şagirdlər", "Ученики"), school: L("School", "Məktəb", "Школа") };
}
export type IssueType = "left_campus" | "screen_time_off" | "daily_check_failed";

export interface Profile {
  id: string; org_id: string | null; role: Role; full_name: string | null; email: string;
  phone?: string | null; parent_phone?: string | null; removed_at?: string | null;
}
export type NoticeKind = "notice" | "no_class" | "exam_moved" | "schedule_change";
export const NOTICE_KIND = tri<NoticeKind>({
  notice: ["Notice", "Bildiriş", "Уведомление"], no_class: ["No class", "Dərs yoxdur", "Урока нет"],
  exam_moved: ["Test moved", "Yoxlama köçürüldü", "Контрольная перенесена"], schedule_change: ["Schedule change", "Cədvəl dəyişikliyi", "Изменение расписания"],
});
export interface ClassRow { id: string; org_id: string; name: string; kind: "homeroom" | "subject"; subject: string | null; teacher_id: string | null }
export interface PanelNotice {
  id: string; class_id: string | null; class_name: string | null; kind: NoticeKind; title: string; body: string | null;
  for_date: string | null; author_name: string | null; author_id: string | null; created_at: string;
}
export interface Organization {
  id: string; name: string; kind: string; email_domain: string | null; timezone: string;
  edu_type: EduType; schedule_by_group: boolean;
  /** false = no classes, everyone follows the school-wide hours (049). Missing on older servers = true. */
  uses_classes?: boolean;
  geofence_lat: number | null; geofence_lng: number | null; geofence_radius_m: number | null;
  daily_check_time: string | null; grace_minutes: number; daily_check_window_minutes: number;
  allowed_app_names: string[];
}
export interface Device {
  id: string; org_id: string; student_id: string; device_uid: string; model: string | null;
  status: "pending" | "approved" | "revoked"; approval_code: string; approved_at: string | null;
  last_seen_at: string | null; screen_time_authorized: boolean | null; notifications_authorized: boolean | null;
  lock_active: boolean | null; on_campus: boolean | null; app_version: string | null; created_at: string;
  setup_check_status: "passed" | "failed" | "unverified" | null;
  battery_level?: number | null; low_power?: boolean | null;
  always_allowed_checked_at?: string | null; always_allowed_ok?: boolean | null; always_allowed_extra?: string[] | null;
}
export interface Violation {
  id: string; org_id: string; student_id: string; device_id: string | null; type: IssueType;
  occurred_at: string; recorded_at: string; email_sent_at: string | null; review_note: string | null;
  reviewed_by: string | null;
  status?: ViolationStatus; parent_notified_at?: string | null; resolved_at?: string | null;
  student_note?: string | null; disputed_at?: string | null;
}
export type ViolationStatus = "open" | "parent_notified" | "resolved";
export const VIOLATION_STATUS_LABEL = tri<ViolationStatus>({ open: ["Open", "Açıq", "Открыто"], parent_notified: ["Parent notified", "Valideynə bildirildi", "Родитель уведомлён"], resolved: ["Resolved", "Həll olunub", "Решено"] });
export interface ScheduleBlock { id: string; org_id: string; weekday: number; start_time: string; end_time: string }
export interface ClassScheduleBlock { id: string; class_id: string; weekday: number; start_time: string; end_time: string }
export interface ScheduleException {
  id: string; org_id: string; day: string; closed: boolean; start_time: string | null; end_time: string | null; note: string | null;
}

export const VIOLATION_LABEL = tri<IssueType>({
  left_campus: ["Left school during school hours", "Dərs saatlarında məktəbi tərk edib", "Покинул школу во время уроков"],
  screen_time_off: ["Screen Time turned off", "Ekran vaxtı söndürülüb", "Экранное время выключено"],
  daily_check_failed: ["Daily app check failed", "Gündəlik tətbiq yoxlaması alınmadı", "Ежедневная проверка не пройдена"],
});
const WEEKDAY_NAMES: [string[], string[], string[]] = [
  ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  ["Bazar", "Bazar ertəsi", "Çərşənbə axşamı", "Çərşənbə", "Cümə axşamı", "Cümə", "Şənbə"],
  ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"],
];
/** Weekday names in the current language (index 0 = Sunday). */
export const WEEKDAYS: string[] = new Proxy([] as string[], {
  get: (_, k) => { const a = L(...WEEKDAY_NAMES); const v = Reflect.get(a, k); return typeof v === "function" ? v.bind(a) : v; },
  has: (_, k) => k in L(...WEEKDAY_NAMES),
});
