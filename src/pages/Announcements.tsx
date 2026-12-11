import { useState } from "react";
import { L } from "../site/i18n";
import { supabase, check } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { when } from "../lib/format";
import { useOrg } from "./SchoolLayout";
import { PageHeader } from "../components/Help";
import { Icon } from "../components/Icon";

interface Ann { id: string; title: string; body: string; created_at: string; push_status: string; push_sent: number }

export function Announcements() {
  const org = useOrg();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const { data, reload } = useAsync(async () =>
    check(await supabase.from("announcements").select("id,title,body,created_at,push_status,push_sent").eq("org_id", org.id)
      .order("created_at", { ascending: false }).limit(50)) as Ann[], [org.id]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg({});
    // 1) Save it: students see it in the app right away.
    const { data: ann, error } = await supabase.rpc("post_announcement_for", { p_org: org.id, p_title: title, p_body: body });
    if (error) { setBusy(false); return setMsg({ error: error.message }); }
    // 2) Try to also send a phone notification (works once Apple push keys are set up).
    let pushNote = "";
    const { data: r, error: pushErr } = await supabase.functions.invoke("announce", { body: { announcement_id: (ann as { id: string }).id } });
    if (!pushErr && r?.push === "sent") pushNote = L(` A notification was sent to ${r.sent} phone${r.sent === 1 ? "" : "s"}.`, ` ${r.sent} telefona bildiriş göndərildi.`, ` Уведомление отправлено на телефоны: ${r.sent}.`);
    else pushNote = L(" Phone notifications aren't switched on yet, so students will see it when they open TopGuard.", " Telefon bildirişləri hələ qoşulmayıb, şagirdlər bunu TopGuard-ı açanda görəcək.", " Уведомления на телефоны ещё не включены, ученики увидят это, когда откроют TopGuard.");
    setBusy(false);
    setMsg({ ok: L("Posted.", "Göndərildi.", "Опубликовано.") + pushNote });
    setTitle(""); setBody(""); reload();
  }

  async function remove(a: Ann) {
    if (!confirm(L(`Delete the announcement "${a.title}"? It disappears from students' phones right away. Notifications already delivered stay on their lock screen.`,
      `"${a.title}" elanı silinsin? O, şagirdlərin telefonlarından dərhal yox olacaq. Artıq çatdırılmış bildirişlər kilid ekranında qalır.`,
      `Удалить объявление «${a.title}»? Оно сразу исчезнет с телефонов учеников. Уже доставленные уведомления останутся на экране блокировки.`))) return;
    const { error } = await supabase.from("announcements").delete().eq("id", a.id);
    if (error) setMsg({ error: error.message }); else { setMsg({ ok: L("Announcement deleted.", "Elan silindi.", "Объявление удалено.") }); reload(); }
  }

  return (
    <div>
      <PageHeader title={L("Announcements", "Elanlar", "Объявления")} subtitle={L("Send a short message to every student at your school.", "Məktəbinizdəki bütün şagirdlərə qısa mesaj göndərin.", "Отправьте короткое сообщение всем ученикам школы.")} />
      <form className="card stack" onSubmit={send}>
        <label>{L("Title", "Başlıq", "Заголовок")}<input required maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={L("e.g. Assembly today", "məs. Bu gün ümumi yığıncaq", "напр. Сегодня линейка")} /></label>
        <label>{L("Message", "Mesaj", "Сообщение")}<textarea required maxLength={500} rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder={L("e.g. All students to the gym at 10:00.", "məs. Bütün şagirdlər saat 10:00-da idman zalına.", "напр. Всем ученикам в спортзал в 10:00.")} /></label>
        <div className="row"><button disabled={busy || !title.trim() || !body.trim()}><Icon name="megaphone" size={16} /> {busy ? L("Posting…", "Göndərilir…", "Публикуем…") : L("Post to all students", "Bütün şagirdlərə göndər", "Отправить всем ученикам")}</button>
          <span className="muted small">{body.length}/500</span></div>
        {msg.ok && <div className="notice good">{msg.ok}</div>}
        {msg.error && <div className="notice warn">{msg.error}</div>}
      </form>
      <div className="card stack">
        <h2>{L("Sent", "Göndərilənlər", "Отправленные")}</h2>
        {data?.length === 0 && <p className="muted">{L("Nothing sent yet.", "Hələ heç nə göndərilməyib.", "Пока ничего не отправлено.")}</p>}
        {data?.map((a) => (
          <div key={a.id} className="row" style={{ alignItems: "flex-start", borderTop: "1px solid var(--line)", paddingTop: 12 }}>
            <div style={{ flex: 1 }}><b>{a.title}</b><p>{a.body}</p></div>
            <div className="right"><div className="muted small">{when(a.created_at, org.timezone)}</div>
              {a.push_status === "sent" ? <span className="badge ok">{L(`Notified ${a.push_sent}`, `Bildiriş: ${a.push_sent}`, `Уведомлено: ${a.push_sent}`)}</span> : <span className="badge plain">{L("In app", "Tətbiqdə", "В приложении")}</span>}
              <div><button className="link danger" onClick={() => remove(a)}><Icon name="trash" size={14} /> {L("Delete", "Sil", "Удалить")}</button></div></div>
          </div>
        ))}
      </div>
    </div>
  );
}
