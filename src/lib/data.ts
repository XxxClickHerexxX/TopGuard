/* The panel's data, kept in the browser. There is no outside service: the website opens with nothing set up,
   and the school panel shows an example school until it is connected to the Top Guard server.
   `db` keeps the small part of the query style the panel pages were written in (from, select, eq, rpc...). */

export type Role = "admin" | "teacher";
export interface Session { user: { id: string; email: string } }
type Row = Record<string, unknown>;
interface Result<T = any> { data: T; error: { message: string } | null; count: number | null }

const KEY = "tg.example-school";
const SUPPORT = "support@topguard.io";

function build(role: string) {
  const ORG = "00000000-0000-4000-8000-00000000d3a0";
  const ME = "00000000-0000-4000-8000-0000000000aa";
  const now = Date.now();
  const iso = (minAgo: number) => new Date(now - minAgo * 60_000).toISOString();
  const user = { id: ME, aud: "authenticated", role: "authenticated", email: `demo-${role}@wardio-demo.test`, app_metadata: {}, user_metadata: {}, created_at: iso(9999) };


  const org = { id: ORG, name: "TopGuard Demo School", kind: "school", email_domain: "wardio-demo.test", timezone: "Asia/Baku", edu_type: "school",
    schedule_by_group: false, geofence_lat: 40.3777, geofence_lng: 49.892, geofence_radius_m: 180, daily_check_time: "08:30", grace_minutes: 5,
    daily_check_window_minutes: 20, allowed_app_names: ["Phone", "Messages", "Calculator", "Dictionary"] };
  const me = { id: ME, org_id: ORG, role, full_name: role === "teacher" ? "Demo Teacher" : "Demo Admin", email: user.email };
  const names = ["Aysel Quliyeva", "Kamran Məmmədov", "Leyla Həsənova", "Rauf Kərimov", "Nigar Rzayeva", "Elvin Hüseynov", "Səbinə Abbasova",
    "Tural Babayev", "Günay Əliyeva", "Murad İsmayılov", "Fidan Nəsirova", "Orxan Cəfərov"];
  const students = names.map((n, i) => ({ id: `00000000-0000-4000-8000-0000000001${String(i).padStart(2, "0")}`, email: n.split(" ")[0].toLowerCase() + "@wardio-demo.test",
    full_name: n, role: "student", org_id: ORG, extra_allowed_apps: [], removed_at: null }));
  const classes = [
    { id: "c1", org_id: ORG, name: "9B", kind: "homeroom", subject: null, teacher_id: ME, teacher: { full_name: "Demo Teacher", email: "demo-teacher@wardio-demo.test" } },
    { id: "c2", org_id: ORG, name: "10A", kind: "homeroom", subject: null, teacher_id: null, teacher: { full_name: "Nərgiz Əhmədova", email: "nergiz@wardio-demo.test" } },
    { id: "c3", org_id: ORG, name: "Physics 10", kind: "subject", subject: "Physics", teacher_id: ME, teacher: { full_name: "Demo Teacher", email: "demo-teacher@wardio-demo.test" } },
  ];
  const members = students.map((s, i) => ({ class_id: i < 6 ? "c1" : "c2", student_id: s.id }));
  const devices = students.slice(0, 11).map((s, i) => ({ id: `d${i}`, org_id: ORG, student_id: s.id, device_uid: `uid${i}`, model: i % 3 ? "iPhone 15" : "iPhone 13",
    status: i === 10 ? "pending" : "approved", approval_code: "4821", approved_at: iso(5000), last_seen_at: iso(i === 3 ? 95 : 1 + i),
    screen_time_authorized: true, notifications_authorized: true, lock_active: i !== 1 && i !== 7, on_campus: i !== 1, app_version: "1.4", created_at: iso(6000),
    setup_check_status: "passed", battery_level: i === 3 ? 3 : 60 + (i % 4) * 10, low_power: false }));
  const issues = [{ student_id: students[1].id, type: "left_campus", deadline_at: iso(-10), id: "i1", org_id: ORG }];
  const violations = [
    { id: "v1", type: "left_campus", occurred_at: iso(130), recorded_at: iso(120), status: "open", student: { email: students[1].email, full_name: students[1].full_name }, student_id: students[1].id, org_id: ORG },
    { id: "v2", type: "screen_time_off", occurred_at: iso(1500), recorded_at: iso(1490), status: "parent_notified", student: { email: students[7].email, full_name: students[7].full_name }, student_id: students[7].id, org_id: ORG },
    { id: "v3", type: "daily_check_failed", occurred_at: iso(3000), recorded_at: iso(2990), status: "resolved", student: { email: students[3].email, full_name: students[3].full_name }, student_id: students[3].id, org_id: ORG },
  ];
  const wd = new Date().getDay();
  const blocks = [["08:30", "09:15"], ["09:25", "10:10"], ["10:25", "11:10"], ["11:20", "12:05"], ["12:45", "13:30"], ["13:40", "14:25"]]
    .map(([a, b], i) => ({ id: `b${i}`, org_id: ORG, weekday: wd, start_time: a + ":00", end_time: b + ":00" }));
  const tables: Record<string, unknown[]> = {
    organizations: [org], classes, class_members: members, devices, open_issues: issues, violations, schedule_blocks: blocks,
    school_apps: [["a1", "Desmos", "https://www.desmos.com/calculator", "#2F7DB8"], ["a2", "Wikipedia", "https://www.wikipedia.org", "#555555"], ["a3", "Google Classroom", "https://classroom.google.com", "#1E8E3E"], ["a4", "Khan Academy", "https://www.khanacademy.org", "#14BF96"]].map(([id, name, url, color], i) => ({ id, org_id: ORG, name, url, color, enabled: true, position: i })),
  };
  const room = (kind: string, extra = {}) => ({ kind, why_not: null, students_write: kind !== "staff", quiet_in_lessons: true, students_media: false,
    can_moderate: true, can_media: true, class_id: null, ...extra });
  const chatThreads = [
    { thread: "g:staff", unread: 2, room: room("staff"), group: { id: "staff", name: "Staff room", emoji: "☕️", member_count: 9 },
      last: { body: "Fire drill moved to 11:20", sender_name: "Nərgiz Əhmədova", sender_key: "u:t2", created_at: iso(12) } },
    { thread: "g:9b", unread: 3, room: room("class"), group: { id: "9b", name: "9B", emoji: "🎒", member_count: 8 },
      last: { body: "Is the trip still on Friday?", sender_name: "Aysel Quliyeva", sender_key: "u:s0", created_at: iso(30) } },
    { thread: "g:10a", unread: 0, room: room("class"), group: { id: "10a", name: "10A", emoji: "🎒", member_count: 7 }, last: null },
    { thread: "g:school", unread: 0, room: room("school"), group: { id: "school", name: "TopGuard Demo School", emoji: "🏫", member_count: 21 },
      last: { body: "Welcome back after the break!", sender_name: "Demo Admin", sender_key: "u:me", created_at: iso(1440) } },
    { thread: "g:tutors", unread: 0, room: room("tutors"), group: { id: "tutors", name: "Form tutors", emoji: "🧑‍🏫", member_count: 5 }, last: null },
    { thread: "g:dm1", unread: 1, room: room("direct", { private: true }), group: { id: "dm1", name: "Aysel Quliyeva · 9B", emoji: "👤", member_count: 2 },
      last: { body: "Thank you, I'll bring it tomorrow", sender_name: "Aysel Quliyeva", sender_key: "u:s0", created_at: iso(5) } },
    { thread: "g:grp1", unread: 0, room: room("group", { private: true, can_manage: true }), group: { id: "grp1", name: "Science club", emoji: "💬", member_count: 4, members: ["u:me", "u:s0", "u:s1"] },
      last: { body: "Meeting moved to Thursday", sender_name: "Demo Admin", sender_key: "u:me", created_at: iso(300) } },
  ];
  const msg = (id: string, who: string, key: string, body: string, minAgo: number, extra = {}) => ({ id, sender_key: key, sender_name: who, body,
    created_at: iso(minAgo), kind: "text", unsent: false, removed: false, edited: false, pinned: false, reports: 0, reactions: [], ...extra });
  const rpcs: Record<string, unknown> = {
    school_chat_v2: { me: "u:me", threads: chatThreads, can_start: true, settings: { private_chats: true, quiet_from: "21:00", quiet_to: "07:00", quiet_now: false } },
    school_chat_people: [...students.map((x, i) => ({ id: x.id, name: x.full_name, role: "student", class: i < 6 ? "9B" : "10A" })),
      { id: "t2", name: "Nərgiz Əhmədova", role: "teacher", class: null }, { id: "t3", name: "Elvin Babayev", role: "deputy", class: null }],
    school_chat_thread: { room: room("class"), messages: [
      msg("m1", "Demo Teacher · Teacher", "u:me", "Good morning 9B! Remember your lab coats tomorrow.", 300, { pinned: true }),
      msg("m2", "Aysel Quliyeva", "u:s0", "Thanks! Is the trip still on Friday?", 40, { reactions: [{ key: "u:s1", emoji: "👍" }] }),
      msg("m3", "Kamran Məmmədov", "u:s1", "Where do we meet?", 35, { kind: "poll", body: "Where do we meet?", extra: { options: ["School gate", "Bus stop"] },
        votes: [{ key: "u:s0", option: 0 }, { key: "u:s2", option: 0 }, { key: "u:s3", option: 1 }] }),
      msg("m4", "Rauf Kərimov", "u:s3", "this is so boring lol", 31, { reports: 1 }),
      msg("m5", "Leyla Həsənova", "u:s2", "", 20, { unsent: true }),
      msg("m6", "Demo Teacher · Teacher", "u:me", "Yes, Friday 9:00 at the school gate. Bring water.", 8),
    ] },
    school_chat_reports_list: [{ message_id: "m4", thread: "g:9b", room: "9B", body: "this is so boring lol", sender_id: "s3", sender_name: "Rauf Kərimov",
      sender_role: "student", sent_at: iso(31), removed: false, sender_banned: false, count: 1, created_at: iso(25),
      reasons: [{ reason: "Rude or bullying", by: "Leyla Həsənova", at: iso(25) }] },
      { message_id: "m9", thread: "g:dm2", room: "Mr Babayev & Kamran Məmmədov", private: true, unsent: true, body: "send me your number, don't tell anyone",
        sender_id: "t9", sender_name: "Mr Babayev", sender_role: "teacher", sent_at: iso(200), removed: false, sender_banned: false, count: 1, created_at: iso(60),
        reasons: [{ reason: "The whole chat", by: "Kamran Məmmədov", at: iso(60) }],
        context: [{ id: "c1", sender_name: "Kamran Məmmədov", sender_role: "student", at: iso(230), body: "Hello, about the homework", unsent: false, removed: false },
                  { id: "c2", sender_name: "Mr Babayev", sender_role: "teacher", at: iso(210), body: "Sure, what is it?", unsent: false, removed: false }] }],
    school_chat_bans_list: [],
    panel_notices: [
      { id: "n1", class_id: null, class_name: null, kind: "schedule_change", title: "School finishes at 13:00 on Friday", body: null, for_date: null, author_name: "Demo Admin", author_id: ME, created_at: iso(90) },
      { id: "n2", class_id: "c1", class_name: "9B", kind: "exam_moved", title: "Physics test moved to Wednesday", body: null, for_date: null, author_name: "Demo Teacher", author_id: ME, created_at: iso(600) },
    ],
    staff_students: students.map((s, i) => ({ id: s.id, name: s.full_name, email: s.email, classes: i < 6 ? "9B" : "10A", parent_phone: null, in_school_hours: true,
      device: devices[i] ? { ...devices[i], always_allowed_extra: [] } : null,
      mark: i === 2 ? { status: "late", note: "bus", marked_at: iso(200), marked_by: "Demo Teacher" } : i === 9 ? { status: "absent", note: null, marked_at: iso(190), marked_by: "Demo Teacher" } : null,
      early_leave: null, open_violations: 0 })),
    my_teaching: [{ class_id: "c1", name: "9B", kind: "homeroom", subject: null, students: 6 }, { class_id: "c3", name: "Physics 10", kind: "subject", subject: "Physics", students: 6 }],
  };

  return { user, me, students, tables, rpcs };
}

let built: ReturnType<typeof build> | null = null;
let builtFor = "";
function current() {
  const role = roleNow();
  if (!role) return null;
  if (!built || builtFor !== role) { built = build(role); builtFor = role; }
  return built;
}
function roleNow(): string | null { try { return sessionStorage.getItem(KEY); } catch { return null; } }

/** A request from a website form goes out as an email from the visitor's own mail app. Nothing is stored here. */
function mailRequest(a: Row) {
  const line = (label: string, v: unknown) => (v ? `${label}: ${String(v)}\n` : "");
  const body = line("Name", a.p_name) + line("Email", a.p_email) + line("Organisation", a.p_organization) + line("Type", a.p_org_type) +
    line("Role", a.p_role) + line("Size", a.p_size) + line("Preferred time", a.p_preferred) + line("Message", a.p_message);
  window.location.href = `mailto:${SUPPORT}?subject=${encodeURIComponent("Top Guard request")}&body=${encodeURIComponent(body)}`;
}

/** One query. Filters are applied when the rows have that column; writes change the example data for this visit only. */
class Query implements PromiseLike<Result> {
  private filters: ((r: Row) => boolean)[] = [];
  private one = false; private write: "insert" | "update" | "delete" | "upsert" | null = null; private payload: Row[] = []; private max = Infinity; private head = false;
  constructor(private table: string) {}
  select(_cols?: string, opts?: { head?: boolean; count?: string }) { if (opts?.head) this.head = true; return this; }
  private on(col: string, test: (v: unknown) => boolean) { this.filters.push((r) => !(col in r) || test(r[col])); return this; }
  eq(col: string, v: unknown) { return this.on(col, (x) => x === v); }
  neq(col: string, v: unknown) { return this.on(col, (x) => x !== v); }
  in(col: string, vs: unknown[]) { return this.on(col, (x) => vs.includes(x)); }
  is(col: string, v: unknown) { return this.on(col, (x) => (x ?? null) === v); }
  filter(..._a: unknown[]) { return this; } not(..._a: unknown[]) { return this; } gte(..._a: unknown[]) { return this; } lte(..._a: unknown[]) { return this; } gt(..._a: unknown[]) { return this; } lt(..._a: unknown[]) { return this; }
  order(..._a: unknown[]) { return this; }
  limit(n: number) { this.max = n; return this; }
  single() { this.one = true; return this; } maybeSingle() { this.one = true; return this; }
  insert(rows: Row | Row[], _o?: unknown) { this.write = "insert"; this.payload = Array.isArray(rows) ? rows : [rows]; return this; }
  upsert(rows: Row | Row[], _o?: unknown) { this.write = "upsert"; this.payload = Array.isArray(rows) ? rows : [rows]; return this; }
  update(row: Row) { this.write = "update"; this.payload = [row]; return this; }
  delete(_o?: unknown) { this.write = "delete"; return this; }
  private run(): Result {
    const d = current();
    if (!d) return { data: this.one ? null : [], error: null, count: 0 };
    const all = ((d.tables[this.table] ??= []) as Row[]);
    let rows: Row[];
    if (this.table === "profiles" && !this.write) {
      const asked = this.filters.length ? [d.me as Row, ...(d.students as Row[])].filter((r) => this.filters.every((f) => f(r))) : [d.me as Row];
      rows = asked;
    } else if (this.write === "insert" || this.write === "upsert") {
      rows = this.payload.map((r, i) => ({ id: `new-${Date.now()}-${i}`, created_at: new Date().toISOString(), ...r }));
      all.push(...rows);
    } else {
      rows = all.filter((r) => this.filters.every((f) => f(r)));
      if (this.write === "update") rows.forEach((r) => Object.assign(r, this.payload[0]));
      if (this.write === "delete") { for (const r of rows) all.splice(all.indexOf(r), 1); }
    }
    const count = rows.length;
    if (this.head) return { data: null, error: null, count };
    rows = rows.slice(0, this.max);
    return { data: this.one ? (rows[0] ?? null) : rows, error: null, count };
  }
  then<A = Result, B = never>(ok?: ((v: Result) => A | PromiseLike<A>) | null, bad?: ((e: unknown) => B | PromiseLike<B>) | null): PromiseLike<A | B> {
    return Promise.resolve().then(() => this.run()).then(ok, bad);
  }
}

const listeners = new Set<(event: string, s: Session | null) => void>();
const session = (): Session | null => { const d = current(); return d ? { user: { id: d.user.id, email: d.user.email } } : null; };
const NOT_YET = { message: "Staff sign in is not switched on yet. You can open the example school to look around." };

export const db = {
  from: (table: string) => new Query(table),
  async rpc(name: string, args: Row = {}): Promise<Result> {
    if (name === "request_meeting") { mailRequest(args); return { data: null, error: null, count: null }; }
    const d = current();
    return { data: d ? (d.rpcs[name] ?? []) : [], error: null, count: null };
  },
  functions: { async invoke(_name: string, _opts?: unknown): Promise<Result> { return { data: {}, error: null, count: null }; } },
  auth: {
    async getSession() { return { data: { session: session() } }; },
    onAuthStateChange(fn: (event: string, s: Session | null) => void) { listeners.add(fn); return { data: { subscription: { unsubscribe: () => { listeners.delete(fn); } } } }; },
    async signInWithOtp(_a: unknown): Promise<Result> { return { data: null, error: NOT_YET, count: null }; },
    async verifyOtp(_a: unknown): Promise<Result> { return { data: null, error: NOT_YET, count: null }; },
    async signInWithPassword(_a: unknown): Promise<Result> { return { data: null, error: NOT_YET, count: null }; },
    async signOut() { try { sessionStorage.removeItem(KEY); } catch { /* private window */ } built = null; listeners.forEach((f) => f("SIGNED_OUT", null)); return { error: null }; },
    /** Opens the example school as a school admin or a teacher. */
    openExample(role: Role) { try { sessionStorage.setItem(KEY, role); } catch { /* private window */ } listeners.forEach((f) => f("SIGNED_IN", session())); },
  },
};

/** Throws a readable error for any response with an error. */
export function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}
