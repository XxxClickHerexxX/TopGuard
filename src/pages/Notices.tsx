import { useState } from "react";
import { L, locale } from "../site/i18n";
import { useSearchParams } from "react-router-dom";
import { supabase, check } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { useAuth } from "../lib/auth";
import { when } from "../lib/format";
import { useOrg } from "./SchoolLayout";
import { PageHeader } from "../components/Help";
import { Icon } from "../components/Icon";
import { NOTICE_KIND, type NoticeKind, type PanelNotice } from "../lib/types";

const KIND_TONE: Record<NoticeKind, string> = { notice: "plain", no_class: "ok", exam_moved: "warn", schedule_change: "warn" };
const example = (): Record<NoticeKind, { title: string; body: string }> => ({
  notice: { title: L("e.g. Bring your lab coats tomorrow", "məs. Sabah laboratoriya xalatlarınızı gətirin", "напр. Завтра принесите халаты для лабораторной"), body: "" },
  no_class: { title: L("e.g. No Physics class on Friday", "məs. Cümə günü fizika dərsi yoxdur", "напр. В пятницу физики не будет"), body: L("e.g. Use the time to revise chapter 4.", "məs. Bu vaxtda 4-cü fəsli təkrarlayın.", "напр. Повторите за это время главу 4.") },
  exam_moved: { title: L("e.g. Physics test moved to Wednesday", "məs. Fizika yoxlaması çərşənbəyə keçirildi", "напр. Контрольная по физике перенесена на среду"), body: L("e.g. Same room, same time.", "məs. Eyni otaq, eyni vaxt.", "напр. Тот же кабинет, то же время.") },
  schedule_change: { title: L("e.g. School finishes at 13:00 on Friday", "məs. Cümə günü dərslər 13:00-da bitir", "напр. В пятницу уроки заканчиваются в 13:00"), body: "" },
});

/**
 * Notices: short schedule news for students ("No classes", "Physics test moved to Wednesday").
 * The school office posts to the whole school or any class; a teacher posts to their own classes.
 * Students see them in the app's Notices tab.
 */
export function Notices() {
  const org = useOrg();
  const { profile } = useAuth();
  const isTeacher = profile?.role === "teacher";
  const [params] = useSearchParams();
  // The teacher home's "Post a notice" button opens this page with ?class=<id> already chosen.
  const [target, setTarget] = useState<string>(params.get("class") ?? (isTeacher ? "" : "school"));
  const [kind, setKind] = useState<NoticeKind>("notice");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [forDate, setForDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});

  const { data, error, reload } = useAsync(async () => {
    const classes = isTeacher
      ? check(await supabase.rpc("my_teaching")) as { id: string; name: string }[]
      : check(await supabase.from("classes").select("id,name").eq("org_id", org.id).order("kind").order("name")) as { id: string; name: string }[];
    const notices = check(await supabase.rpc("panel_notices", { p_org: org.id })) as PanelNotice[];
    return { classes, notices };
  }, [org.id, isTeacher], 20_000);

  // A target from the link that isn't one of this person's choices falls back to the default.
  const known = (target === "school" && !isTeacher) || !!data?.classes.some((c) => c.id === target);
  const chosen = (known ? target : "") || (isTeacher ? data?.classes[0]?.id ?? "" : "school");

  async function post(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg({});
    const args = { p_class: chosen === "school" ? null : chosen, p_kind: kind, p_title: title, p_body: body || null, p_for_date: forDate || null };
    // post_notice_for names the school (the platform owner has no school of their own); older servers only have post_notice.
    let { data: noticeId, error } = await supabase.rpc("post_notice_for", { p_org: org.id, ...args });
    if (error && /post_notice_for|function/i.test(error.message) && /not find|does not exist/i.test(error.message))
      ({ data: noticeId, error } = await supabase.rpc("post_notice", args));
    if (error) { setBusy(false); return setMsg({ error: error.message }); }
    // Also send a phone notification to the students it's for (best effort: the notice is already in the app).
    const { data: r } = await supabase.functions.invoke("announce", { body: { notice_id: noticeId } }).catch(() => ({ data: null }));
    const pushed = r?.push === "sent" ? L(` A notification went to ${r.sent} phone${r.sent === 1 ? "" : "s"}.`, ` ${r.sent} telefona bildiriş getdi.`, ` Уведомление отправлено на телефоны: ${r.sent}.`) : "";
    setBusy(false);
    const cname = data?.classes.find((c) => c.id === chosen)?.name;
    setMsg({ ok: chosen === "school"
      ? L("Posted. Every student sees it in the Notices tab of the app right away.", "Göndərildi. Bütün şagirdlər bunu dərhal tətbiqin Bildirişlər bölməsində görür.", "Опубликовано. Все ученики сразу увидят это во вкладке «Уведомления».") + pushed
      : L(`Posted. Students in ${cname} see it in the Notices tab of the app right away.`, `Göndərildi. ${cname} şagirdləri bunu dərhal tətbiqin Bildirişlər bölməsində görür.`, `Опубликовано. Ученики ${cname} сразу увидят это во вкладке «Уведомления».`) + pushed });
    setTitle(""); setBody(""); setForDate(""); reload();
  }

  async function remove(n: PanelNotice) {
    if (!confirm(L(`Delete the notice "${n.title}"? It disappears from students' phones right away.`, `"${n.title}" bildirişi silinsin? O, şagirdlərin telefonlarından dərhal yox olacaq.`, `Удалить уведомление «${n.title}»? Оно сразу исчезнет с телефонов учеников.`))) return;
    const { error } = await supabase.from("notices").delete().eq("id", n.id);
    if (error) setMsg({ error: error.message }); else { setMsg({ ok: L("Notice deleted.", "Bildiriş silindi.", "Уведомление удалено.") }); reload(); }
  }

  const canDelete = (n: PanelNotice) => !isTeacher || n.author_id === profile?.id;
  const noClasses = isTeacher && data && data.classes.length === 0;

  return (
    <div>
      <PageHeader title={L("Notices", "Bildirişlər", "Уведомления")} subtitle={isTeacher
        ? L("Post schedule news to your classes, like a cancelled lesson or a moved test. Students see it in the app's Notices tab.", "Siniflərinizə cədvəl xəbərləri yazın: ləğv olunan dərs və ya köçürülən yoxlama. Şagirdlər bunu tətbiqin Bildirişlər bölməsində görür.", "Сообщайте классам новости расписания: отменённый урок или перенесённую контрольную. Ученики видят это во вкладке «Уведомления».")
        : L("Post schedule news from the school office to everyone, or to one class. Teachers can post to their own classes too.", "Məktəb ofisindən hamıya və ya bir sinfə cədvəl xəbərləri yazın. Müəllimlər də öz siniflərinə yaza bilər.", "Публикуйте новости расписания от администрации для всех или для одного класса. Учителя тоже могут писать своим классам.")} />

      {noClasses ? <div className="card"><p>{L("You don't teach any classes yet. Ask your school admin to assign you to a class on the Classes page.", "Hələ heç bir sinifdə dərs demirsiniz. Məktəb admininizdən sizi Siniflər səhifəsində sinfə təyin etməsini xahiş edin.", "У вас пока нет классов. Попросите администратора школы назначить вас на странице «Классы».")}</p></div> : (
        <form className="card stack" onSubmit={post}>
          <div className="grid3">
            <label>{L("Send to", "Kimə", "Кому")}<select value={chosen} onChange={(e) => setTarget(e.target.value)}>
              {!isTeacher && <option value="school">{L("Whole school (school office)", "Bütün məktəb (məktəb ofisi)", "Вся школа (администрация)")}</option>}
              {data?.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select></label>
            <label>{L("Type", "Növ", "Тип")}<select value={kind} onChange={(e) => setKind(e.target.value as NoticeKind)}>
              {(Object.keys(NOTICE_KIND) as NoticeKind[]).map((k) => <option key={k} value={k}>{NOTICE_KIND[k]}</option>)}
            </select></label>
            <label>{L("Date it's about (optional)", "Aid olduğu tarix (istəyə bağlı)", "Дата, к которой относится (необязательно)")}<input type="date" value={forDate} onChange={(e) => setForDate(e.target.value)} /></label>
          </div>
          <label>{L("Title", "Başlıq", "Заголовок")}<input required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={example()[kind].title} /></label>
          <label>{L("Details (optional)", "Ətraflı (istəyə bağlı)", "Подробности (необязательно)")}<textarea maxLength={2000} rows={2} value={body} onChange={(e) => setBody(e.target.value)} placeholder={example()[kind].body} /></label>
          <div className="row"><button disabled={busy || !title.trim() || !chosen}><Icon name="bell" size={16} /> {busy ? L("Posting…", "Göndərilir…", "Публикуем…") : L("Post notice", "Bildirişi göndər", "Опубликовать")}</button></div>
          {msg.ok && <div className="notice good">{msg.ok}</div>}
          {msg.error && <div className="notice warn">{msg.error}</div>}
        </form>
      )}

      {error && <p className="error">{error}</p>}
      <div className="card stack">
        <h2>{L("Posted", "Göndərilənlər", "Опубликованные")}</h2>
        {data?.notices.length === 0 && <p className="muted">{L("No notices yet.", "Hələ bildiriş yoxdur.", "Уведомлений пока нет.")}</p>}
        {data?.notices.map((n) => (
          <div key={n.id} className="row" style={{ alignItems: "flex-start", borderTop: "1px solid var(--line)", paddingTop: 12 }}>
            <div style={{ flex: 1 }} className="stack">
              <div className="row wrap" style={{ gap: 8 }}>
                <span className={`badge ${KIND_TONE[n.kind]}`}>{NOTICE_KIND[n.kind]}</span>
                <span className="badge plain">{n.class_name ?? L("Whole school", "Bütün məktəb", "Вся школа")}</span>
                {n.for_date && <span className="small muted">{L("For", "Tarix:", "На")} {new Date(n.for_date + "T12:00:00").toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "short" })}</span>}
              </div>
              <div><b>{n.title}</b>{n.body && <p style={{ marginTop: 4 }}>{n.body}</p>}</div>
            </div>
            <div className="right">
              <div className="muted small">{when(n.created_at, org.timezone)}</div>
              <div className="muted small">{n.author_name ?? L("School office", "Məktəb ofisi", "Администрация")}</div>
              {canDelete(n) && <button className="link danger" onClick={() => remove(n)}><Icon name="trash" size={14} /> {L("Delete", "Sil", "Удалить")}</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
