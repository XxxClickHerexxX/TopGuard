/** One student row from `staff_students` (the Attendance page, the teacher home). */
export interface StaffStudent {
  id: string; name: string; email: string; classes: string | null; parent_phone: string | null; in_school_hours: boolean;
  device: { model: string | null; status: string; on_campus: boolean | null; lock_active: boolean | null; last_seen_at: string | null;
            screen_time_authorized: boolean | null; always_allowed_checked_at: string | null; always_allowed_ok: boolean | null;
            always_allowed_extra: string[] } | null;
  mark: { status: "present" | "late" | "absent" | "excused"; note: string | null; marked_at: string; marked_by: string | null } | null;
  early_leave: { status: string; valid_until: string | null } | null;
  open_violations: number;
}

/** Local calendar day (YYYY-MM-DD) in the school's time zone. */
export const dayIn = (tz: string, d: Date) => d.toLocaleDateString("en-CA", { timeZone: tz });

/** Seen today: the phone checked in today (school time zone). */
export const seenToday = (r: StaffStudent, tz: string) =>
  !!r.device?.last_seen_at && dayIn(tz, new Date(r.device.last_seen_at)) === dayIn(tz, new Date());

/** Here today: a hand mark (present / late) wins; otherwise the phone is in the zone and checked in today. */
export const isHere = (r: StaffStudent, tz: string) =>
  r.mark ? r.mark.status === "present" || r.mark.status === "late" : !!r.device?.on_campus && seenToday(r, tz);
