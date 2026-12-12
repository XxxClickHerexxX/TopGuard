import { Link, useNavigate } from "react-router-dom";
import { L, locale } from "../site/i18n";
import { db, check } from "../lib/data";
import { useAsync } from "../lib/useAsync";
import { when } from "../lib/format";
import { loadLive, schoolClock, initialsOf, STATE_LABEL, type LiveStudent } from "../lib/live";
import { useOrg } from "./SchoolLayout";
import { Icon } from "../components/Icon";
import { Avatar, LiveDot, Meter } from "../components/Live";
import { VIOLATION_LABEL, type IssueType } from "../lib/types";
import { useAuth, isSchoolAdmin } from "../lib/auth";
import { CountUp } from "../components/CountUp";
import { isHere, type StaffStudent } from "../lib/attendance";
import type { PanelNotice } from "../lib/types";

/** Today: what a school admin needs at a glance — who is in the zone, who needs attention, each class right now. */
export function Overview() {
  const org = useOrg();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const isAdmin = isSchoolAdmin(profile?.role);   // the deputy director sees the day but not the setup steps
  const { data, error } = useAsync(async () => {
    const live = await loadLive(org);
    const count = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;
    // Group mode: lesson times live on each class/group instead of the school-wide weekly hours.
    const hours = org.schedule_by_group
      ? await count(db.from("class_schedule_blocks").select("id,classes!inner(org_id)", { count: "exact", head: true }).eq("classes.org_id", org.id))
      : await count(db.from("schedule_blocks").select("id", { count: "exact", head: true }).eq("org_id", org.id));
    const apps = await count(db.from("school_apps").select("id", { count: "exact", head: true }).eq("org_id", org.id));
    const recent = check(await db.from("violations").select("id,type,occurred_at,status,student:profiles!violations_student_id_fkey(email,full_name)")
      .eq("org_id", org.id).order("recorded_at", { ascending: false }).limit(5)) as unknown as
      { id: string; type: IssueType; occurred_at: string; status: string; student: { email: string; full_name: string | null } | null }[];
    // The school day at a glance (each part is optional: older servers or roles without access just leave it out).
    const roster = await db.rpc("staff_students", { p_org: org.id, p_class: null });
    const notices = await db.rpc("panel_notices", { p_org: org.id });
    const chats = await db.rpc("school_chat_v2", { p_org: org.id });
    const reports = await db.rpc("school_chat_reports_list", { p_org: org.id });
    return { live, hours, apps, recent,
      roster: (roster.error ? null : roster.data) as StaffStudent[] | null,
      notices: ((notices.error ? [] : notices.data) as PanelNotice[]).slice(0, 3),
      chats: chats.error ? null : (chats.data as { threads: { thread: string; unread: number; room: { kind: string }; group: { name: string; emoji: string } }[] }).threads,
      reports: reports.error ? 0 : (reports.data as unknown[]).length };
  }, [org.id, org.schedule_by_group], 20_000);

  const live = data?.live;
  const s = live?.students ?? [];
  const withPhone = s.filter((x) => x.device);
  const n = (f: (x: LiveStudent) => boolean) => s.filter(f).length;
  const inZone = n((x) => x.state === "locked" || x.state === "in_zone");
  const attention = s.filter((x) => x.needsAttention).sort((a, b) => (a.tone === "bad" ? 0 : 1) - (b.tone === "bad" ? 0 : 1));

  // Attendance today: a teacher's mark wins, otherwise the phone in the school zone today counts as here.
  const roster = data?.roster ?? null;
  const att = roster && {
    total: roster.length,
    here: roster.filter((r) => isHere(r, org.timezone)).length,
    late: roster.filter((r) => r.mark?.status === "late").length,
    absent: roster.filter((r) => r.mark?.status === "absent").length,
    excused: roster.filter((r) => r.mark?.status === "excused").length,
    marked: roster.filter((r) => !!r.mark).length,
  };
  const unreadChats = (data?.chats ?? []).reduce((a, t) => a + t.unread, 0);

  const clock = schoolClock(org.timezone);
  const dateText = new Date().toLocaleDateString(locale(), { timeZone: org.timezone, weekday: "long", day: "numeric", month: "long" });
  const hour = Math.floor(clock.minutes / 60);
  const greeting = hour < 12 ? L("Good morning", "Sabahınız xeyir", "Доброе утро") : hour < 18 ? L("Good afternoon", "Günortanız xeyir", "Добрый день") : L("Good evening", "Axşamınız xeyir", "Добрый вечер");

  const steps = [
    { done: org.geofence_lat != null, title: L("Set the school area on the map", "Məktəb ərazisini xəritədə qeyd edin", "Отметьте территорию школы на карте"), to: "settings" },
    org.schedule_by_group
      ? { done: (data?.hours ?? 0) > 0, title: L("Add lesson times to your groups", "Qruplarınıza dərs vaxtlarını əlavə edin", "Добавьте время занятий группам"), to: "classes?view=manage" }
      : { done: (data?.hours ?? 0) > 0, title: L("Add your school hours", "Dərs saatlarını əlavə edin", "Добавьте учебные часы"), to: "schedule" },
    { done: (data?.apps ?? 0) > 0 || org.allowed_app_names.length > 2, title: L("Choose allowed apps and school web apps", "İcazəli tətbiqləri və məktəb veb tətbiqlərini seçin", "Выберите разрешённые и школьные веб-приложения"), to: "apps" },
    { done: s.some((x) => x.device), title: L("Approve your first student phone", "İlk şagird telefonunu təsdiqləyin", "Одобрите первый телефон ученика"), to: "approvals" },
    org.uses_classes === false ? null : { done: (live?.classes.length ?? 0) > 0, title: org.edu_type === "course_center" ? L("Create your groups and invite students", "Qruplarınızı yaradın və tələbələri dəvət edin", "Создайте группы и пригласите студентов") : L("Create your classes (11A, 11B…) and class leaders", "Siniflərinizi (11A, 11B…) və sinif rəhbərlərini yaradın", "Создайте классы (11А, 11Б…) и назначьте классных руководителей"), to: "classes?view=manage" },
  ].filter((x): x is { done: boolean; title: string; to: string } => !!x);
  const remaining = steps.filter((x) => !x.done).length;

  const kpi = (label: string, value: number | string, tone: string, sub: string, to: string) => (
    <button className={`kpi ${tone}`} onClick={() => navigate(`../${to}`)}>
      <span className="lbl"><i />{label}</span><span className="num">{data ? <CountUp value={value} /> : "–"}</span><span className="sub">{sub}</span>
    </button>
  );

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="eyebrow-clay">{dateText}</div>
          <h1>{greeting}</h1>
          <p className="subtitle">
            {live ? (live.inHours ? L(`School is in session (${live.todayRanges.join(", ")}).`, `Dərslər gedir (${live.todayRanges.join(", ")}).`, `Идут уроки (${live.todayRanges.join(", ")}).`)
              : live.todayRanges.length ? L(`Outside school hours. Today: ${live.todayRanges.join(", ")}.`, `Dərs saatlarından kənar. Bu gün: ${live.todayRanges.join(", ")}.`, `Вне учебного времени. Сегодня: ${live.todayRanges.join(", ")}.`)
              : L("No school hours today.", "Bu gün dərs yoxdur.", "Сегодня уроков нет.")) : L("Loading…", "Yüklənir…", "Загрузка…")}
          </p>
        </div>
        <LiveDot />
      </div>
      {error && <p className="error">{error}</p>}

      <div className="sum-grid">
        <div className="card sum-card">
          <div className="section-title"><h2>{L("Phones right now", "Telefonlar indi", "Телефоны сейчас")}</h2><span className="spacer" />
            <Link to="../classes?view=live" className="small">{L("Live view", "Canlı görünüş", "Живой просмотр")}</Link></div>
          <div className="att-big"><b>{data ? <CountUp value={inZone} /> : "–"}</b><span>/ {withPhone.length} {L("in the zone", "zonada", "в зоне")}</span></div>
          <div className="kpis sum-stats">
            {kpi(L("Locked", "Kilidli", "Заблокированы"), n((x) => x.state === "locked"), "ok", L("apps paused now", "tətbiqlər indi dayanıb", "приложения сейчас на паузе"), "classes?view=live&f=locked")}
            {kpi(L("Outside zone", "Zonadan kənar", "Вне зоны"), n((x) => x.state === "outside" && x.tone === "bad"), n((x) => x.state === "outside" && x.tone === "bad") ? "bad" : "", L("during school hours", "dərs saatlarında", "во время уроков"), "classes?view=live&f=outside")}
            {kpi(L("App off / no signal", "Tətbiq sönülü / siqnal yoxdur", "Прил. выкл. / нет сигнала"), n((x) => x.state === "app_off" || (x.state === "offline" && x.tone === "bad")),
              n((x) => x.state === "app_off" || (x.state === "offline" && x.tone === "bad")) ? "bad" : "", L("Screen Time off or no check-in", "Ekran vaxtı sönülü və ya siqnal yoxdur", "Экранное время выкл. или нет связи"), "classes?view=live&f=app_off")}
            {kpi(STATE_LABEL.absent, n((x) => x.state === "absent"), n((x) => x.state === "absent") && live?.inHours ? "warn" : "", L("no phone signal today", "bu gün telefondan siqnal yoxdur", "сегодня сигнала не было"), "classes?view=live&f=absent")}
            {isAdmin && kpi(L("Phones waiting", "Gözləyən telefonlar", "Телефоны ждут"), live?.waiting ?? 0, live?.waiting ? "warn" : "", L("need your approval", "təsdiqinizi gözləyir", "ждут вашего одобрения"), "approvals")}
          </div>
        </div>
        <div className="card att-card">
          <div className="section-title"><h2>{L("Attendance today", "Bu günün davamiyyəti", "Посещаемость сегодня")}</h2><span className="spacer" />
            <Link to="../attendance" className="small">{L("Open register", "Jurnalı aç", "Открыть журнал")}</Link></div>
          {!att ? <p className="muted small">{data ? L("Attendance shows here once students are added.", "Şagirdlər əlavə olunanda davamiyyət burada görünəcək.", "Посещаемость появится, когда будут добавлены ученики.") : L("Loading…", "Yüklənir…", "Загрузка…")}</p> : (
            <>
              <div className="att-big"><b>{att.here}</b><span>/ {att.total} {L("here", "burada", "на месте")}</span></div>
              <div className="att-bar" aria-hidden>
                <span className="a-here" style={{ flex: Math.max(att.here - att.late, 0) }} />
                <span className="a-late" style={{ flex: att.late }} />
                <span className="a-abs" style={{ flex: att.absent + att.excused }} />
                <span className="a-none" style={{ flex: Math.max(att.total - att.here - att.absent - att.excused, 0) }} />
              </div>
              <div className="att-legend">
                <span><i className="a-here" />{L("Here", "Burada", "На месте")} {Math.max(att.here - att.late, 0)}</span>
                <span><i className="a-late" />{L("Late", "Gecikib", "Опоздали")} {att.late}</span>
                <span><i className="a-abs" />{L("Absent", "Yoxdur", "Отсутствуют")} {att.absent}{att.excused ? ` (+${att.excused} ${L("excused", "üzrlü", "уваж.")})` : ""}</span>
                <span><i className="a-none" />{L("Not seen yet", "Hələ görünməyib", "Ещё не видели")} {Math.max(att.total - att.here - att.absent - att.excused, 0)}</span>
              </div>
              <p className="muted small" style={{ marginTop: 8 }}>{L(`${att.marked} marked by staff; the rest from phones in the school area.`, `${att.marked} nəfəri heyət qeyd edib; qalanları məktəb ərazisindəki telefonlardan.`, `${att.marked} отмечены сотрудниками; остальные по телефонам в зоне школы.`)}</p>
            </>
          )}
        </div>
      </div>

      <div className="quick-actions" role="group" aria-label={L("Quick actions", "Sürətli əməllər", "Быстрые действия")}>
        <Link to="../attendance" className="qa"><Icon name="check" size={18} /><span>{L("Take attendance", "Davamiyyəti qeyd et", "Отметить посещаемость")}</span></Link>
        <Link to="../notices" className="qa"><Icon name="bell" size={18} /><span>{L("Post a notice", "Bildiriş yaz", "Опубликовать уведомление")}</span></Link>
        <Link to="../chats" className="qa"><Icon name="message" size={18} /><span>{L("Chats", "Söhbətlər", "Чаты")}</span>{unreadChats > 0 && <span className="nav-badge">{unreadChats}</span>}</Link>
        {isAdmin && <Link to="../students?import=1" className="qa"><Icon name="users" size={18} /><span>{L("Add students", "Şagird əlavə et", "Добавить учеников")}</span></Link>}
        <Link to="../early-leave" className="qa"><Icon name="clock" size={18} /><span>{L("Early leave", "Erkən çıxış", "Ранний уход")}</span></Link>
      </div>

      {isAdmin && data && remaining > 0 && (
        <div className="card stack" style={{ marginBottom: 16 }}>
          <div className="row"><h2>{L("Finish setting up", "Quraşdırmanı bitirin", "Завершите настройку")}</h2><span className="spacer" /><span className="badge warn">{L(`${remaining} left`, `${remaining} qalıb`, `осталось ${remaining}`)}</span></div>
          <div className="checklist">
            {steps.filter((x) => !x.done).map((x) => (
              <Link key={x.title} to={`../${x.to}`} className="check-item" style={{ color: "inherit", textDecoration: "none" }}>
                <span className="check-dot"><Icon name="check" size={14} /></span>
                <span className="check-title">{x.title}</span><span className="muted small">{L("Open →", "Aç →", "Открыть →")}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="today-grid">
        <div className="stack">
          <div className="card">
            <div className="section-title"><h2>{L("Needs attention", "Diqqət tələb edir", "Требует внимания")}</h2>{attention.length > 0 && <span className="badge bad">{attention.length}</span>}
              <span className="spacer" /><Link to="../students" className="small">{L("All students", "Bütün şagirdlər", "Все ученики")}</Link></div>
            {data && attention.length === 0 && (
              <div className="empty" style={{ padding: "28px 10px" }}><h3>{L("All clear", "Hər şey qaydasındadır", "Всё в порядке")}</h3><p>{L("Nobody is outside the zone or has turned the app off.", "Heç kim zonadan kənarda deyil və tətbiqi söndürməyib.", "Никто не вне зоны и не выключал приложение.")}</p></div>
            )}
            {attention.slice(0, 12).map((x) => (
              <div key={x.id} className="person-row">
                <Avatar initials={x.initials} tone={x.tone} />
                <div className="who"><b>{x.name}</b><span className="muted small">{[x.homeroom, x.device?.model].filter(Boolean).join(" · ") || x.email}</span></div>
                <div className="right"><span className={`badge ${x.tone}`}>{STATE_LABEL[x.state === "outside" || x.state === "app_off" || x.state === "absent" ? x.state : "offline"]}</span>
                  <div className="muted small" style={{ marginTop: 4 }}>{x.detail}</div></div>
              </div>
            ))}
            {attention.length > 12 && <p className="muted small" style={{ marginTop: 8 }}>{L(`And ${attention.length - 12} more on the live class view.`, `Daha ${attention.length - 12} nəfər canlı sinif görünüşündə.`, `И ещё ${attention.length - 12} в живом просмотре классов.`)}</p>}
          </div>
          <div className="card">
            <div className="section-title"><h2>{L("Latest violations", "Son pozuntular", "Последние нарушения")}</h2><span className="spacer" /><Link to="../violations" className="small">{L("See all", "Hamısına bax", "Все")}</Link></div>
            {data && !data.recent.length && <p className="muted">{L("No violations recorded.", "Pozuntu qeydə alınmayıb.", "Нарушений не зафиксировано.")}</p>}
            {data?.recent.map((v) => (
              <div key={v.id} className="person-row">
                <Avatar initials={initialsOf(v.student?.full_name || v.student?.email || "?")} tone={v.status === "resolved" ? "ok" : "bad"} size={34} />
                <div className="who"><b>{v.student?.full_name || v.student?.email}</b><span className="muted small">{VIOLATION_LABEL[v.type]}</span></div>
                <span className="muted small">{when(v.occurred_at, org.timezone)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="stack">
        {org.uses_classes !== false && <div className="card">
          <div className="section-title"><h2>{L("Classes now", "İndi siniflər", "Классы сейчас")}</h2><span className="spacer" /><Link to="../classes?view=live" className="small">{L("Live view", "Canlı görünüş", "Живой просмотр")}</Link></div>
          {data && live!.classes.filter((c) => c.kind === "homeroom").length === 0 ? (
            <p className="muted">{L(<>No homerooms yet. <Link to="../classes?view=manage">Create 11A, 11B…</Link> to see each class here.</>, <>Hələ sinif yoxdur. Hər sinfi burada görmək üçün <Link to="../classes?view=manage">11A, 11B… yaradın</Link>.</>, <>Классов пока нет. <Link to="../classes?view=manage">Создайте 11А, 11Б…</Link>, чтобы видеть их здесь.</>)}</p>
          ) : (
            <div className="classes-now" style={{ marginTop: 10 }}>
              {live?.classes.filter((c) => c.kind === "homeroom").map((c) => (
                <button key={c.id} className="class-now" onClick={() => navigate(`../classes?view=live&c=${c.id}`)}>
                  <div className="row"><span className="big">{c.name}</span><span className="spacer" />
                    {c.attention > 0 && <span className="badge bad">{c.attention}</span>}</div>
                  <span className="small"><b>{c.inZone}</b>/{c.students} {L("in zone", "zonada", "в зоне")} · {c.locked} {L("locked", "kilidli", "заблок.")}</span>
                  <Meter value={c.inZone} total={c.students} tone={c.attention ? "warn" : "ok"} />
                  <span className="muted small">{c.leader ?? L("No class leader", "Sinif rəhbəri yoxdur", "Нет классного руководителя")}</span>
                </button>
              ))}
            </div>
          )}
        </div>}
        <div className="card">
          <div className="section-title"><h2>{L("Messages", "Mesajlar", "Сообщения")}</h2><span className="spacer" />
            <Link to="../chats" className="small">{L("Open chats", "Söhbətləri aç", "Открыть чаты")}</Link></div>
          {data?.chats ? (
            <div className="mini-chats">
              {data.chats.slice(0, 4).map((t) => (
                <Link key={t.thread} to={`../chats?chat=${encodeURIComponent(t.thread)}`} className="mini-chat">
                  <span className={"chat-ava sm k-" + t.room.kind}>{t.group.emoji}</span>
                  <span>{t.room.kind === "staff" ? L("Staff room", "Müəllimlər otağı", "Учительская") : t.room.kind === "school" ? L("Whole school", "Bütün məktəb", "Вся школа") : t.group.name}</span>
                  {t.unread > 0 && <span className="nav-badge">{t.unread}</span>}
                </Link>
              ))}
              {data.reports > 0 && <Link to="../chats?tab=reports" className="mini-chat warn"><Icon name="alert" size={16} /><span>{L(`${data.reports} reported message${data.reports === 1 ? "" : "s"} to look at`, `Baxılacaq şikayət: ${data.reports}`, `Жалоб на рассмотрении: ${data.reports}`)}</span></Link>}
            </div>
          ) : <p className="muted small">{L("Chats switch on with the next server update.", "Söhbətlər növbəti server yeniləməsi ilə açılır.", "Чаты включатся со следующим обновлением сервера.")}</p>}
          <h3 className="mini-h">{L("Latest notices", "Son bildirişlər", "Последние уведомления")}</h3>
          {data && (data.notices ?? []).length === 0 && <p className="muted small">{L("No notices yet.", "Hələ bildiriş yoxdur.", "Уведомлений пока нет.")} <Link to="../notices">{L("Post one", "Birini yazın", "Опубликовать")}</Link></p>}
          {(data?.notices ?? []).map((n) => (
            <div key={n.id} className="mini-notice"><b>{n.title}</b><span className="muted small">{n.class_name ?? L("Whole school", "Bütün məktəb", "Вся школа")} · {when(n.created_at, org.timezone)}</span></div>
          ))}
        </div>
        </div>
      </div>
    </div>
  );
}
