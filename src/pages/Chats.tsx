import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { L, locale } from "../site/i18n";
import { supabase, check } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { useAuth } from "../lib/auth";
import { useOrg } from "./SchoolLayout";
import { PageHeader } from "../components/Help";
import { Icon } from "../components/Icon";
import { initialsOf } from "../lib/live";

/**
 * Chats (migration 052): the staff room (staff only, e.g. admins talking to admins), the whole-school chat and one
 * chat per class. The same chats students use in the app. Leadership sees every chat and the reports; a teacher sees
 * their own class chats. Settings per chat: who writes, read-only in school hours, photos and voice for students.
 */
type Kind = "school" | "class" | "staff" | "tutors" | "group" | "direct";
interface Room { kind: Kind; why_not: string | null; students_write: boolean; quiet_in_lessons: boolean;
  students_media: boolean; can_moderate: boolean; can_media: boolean; private?: boolean; can_manage?: boolean }
interface Thread {
  thread: string; unread: number; room: Room;
  group: { id: string; name: string; emoji: string; member_count?: number; members?: string[] };
  last: { body: string; sender_name: string; sender_key: string; created_at: string } | null;
}
interface Msg {
  id: string; sender_key: string; sender_name: string; body: string; created_at: string; kind: string;
  unsent: boolean; removed?: boolean; edited: boolean; pinned: boolean; reports?: number | null;
  extra?: { options?: string[]; multi?: boolean } | null; votes?: { key: string; option: number }[] | null;
  reactions: { key: string; emoji: string }[]; image_id?: string | null;
}
interface Report {
  message_id: string; thread: string; room: string; body: string; sender_id: string; sender_name: string; sender_role: string;
  sent_at: string; removed: boolean; sender_banned: boolean; count: number; created_at: string;
  reasons: { reason: string | null; by: string; at: string }[];
  private?: boolean; unsent?: boolean;
  context?: { id: string; sender_name: string; sender_role: string; at: string; body: string; unsent: boolean; removed: boolean }[];
}
interface ChatList {
  me: string; threads: Thread[]; can_start?: boolean;
  settings?: { private_chats: boolean; quiet_from: string | null; quiet_to: string | null; quiet_now: boolean };
}
interface Person { id: string; name: string; role: string; class: string | null }

const KIND_NAME = () => ({ staff: L("Staff room", "Müəllimlər otağı", "Учительская"), school: L("Whole school", "Bütün məktəb", "Вся школа"),
  class: L("Class", "Sinif", "Класс"), tutors: L("Form tutors", "Sinif rəhbərləri", "Классные руководители") });
const roomTitle = (t: Thread) => t.room.kind === "school" || t.room.kind === "staff" || t.room.kind === "tutors" ? KIND_NAME()[t.room.kind] : t.group.name;
const ROLE_NAME = (r: string) => ({ teacher: L("Teacher", "Müəllim", "Учитель"), principal: L("Principal", "Direktor", "Директор"),
  deputy: L("Deputy", "Müavin", "Завуч"), admin: L("School office", "Məktəb ofisi", "Офис школы"), security: L("Security", "Mühafizə", "Охрана"),
  reception: L("Reception", "Qəbul", "Ресепшн"), student: L("Student", "Şagird", "Ученик") } as Record<string, string>)[r] ?? r;

/** The server doesn't have chats yet (migration 052 not applied). */
const missing = (m?: string) => !!m && /school_chat|could not find the function|does not exist/i.test(m);

export function Chats() {
  const org = useOrg();
  const { profile } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "reports" ? "reports" : "chats";
  const list = useAsync(async () => {
    const o = check(await supabase.rpc("school_chat_v2", { p_org: org.id })) as ChatList;
    return o;
  }, [org.id], 15_000);
  const reports = useAsync(async () => check(await supabase.rpc("school_chat_reports_list", { p_org: org.id })) as Report[], [org.id], 30_000);
  const threads = list.data?.threads ?? [];
  const [openId, setOpenId] = useState<string | null>(params.get("chat"));
  const [starting, setStarting] = useState(false);
  const isLead = ["principal", "admin", "deputy", "platform_owner"].includes(profile?.role ?? "");
  const open = threads.find((t) => t.thread === openId) ?? threads[0];
  const unreadReports = reports.data?.length ?? 0;

  if (missing(list.error ?? undefined)) {
    return (
      <div>
        <PageHeader title={L("Chats", "Söhbətlər", "Чаты")} />
        <div className="card stack">
          <h2>{L("Chats are almost here", "Söhbətlər az qalıb", "Чаты почти готовы")}</h2>
          <p className="muted">{L("The server needs one update (migration 052) before the staff room, the whole-school chat and the class chats work.",
            "Müəllimlər otağı, bütün məktəb və sinif söhbətlərinin işləməsi üçün serverə bir yeniləmə (miqrasiya 052) lazımdır.",
            "Чтобы заработали учительская, чат школы и чаты классов, серверу нужно одно обновление (миграция 052).")}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title={L("Chats", "Söhbətlər", "Чаты")}
        subtitle={L("The staff room, form tutors, the whole school and each class, plus private chats you start with a student, a colleague or a group. Only the people in a chat can read it. Students see the same chats in the app.",
          "Müəllimlər otağı, sinif rəhbərləri, bütün məktəb və hər sinif, üstəlik şagirdlə, həmkarla və ya qrupla başladığınız şəxsi söhbətlər. Söhbəti yalnız içindəkilər oxuya bilər. Şagirdlər eyni söhbətləri tətbiqdə görür.",
          "Учительская, классные руководители, вся школа и каждый класс, а также личные чаты, которые вы начинаете с учеником, коллегой или группой. Чат читают только его участники. Ученики видят те же чаты в приложении.")}
        action={<div className="seg" role="tablist">
          <button role="tab" aria-selected={tab === "chats"} className={tab === "chats" ? "on" : ""} onClick={() => setParams({})}>
            <Icon name="message" size={16} /> {L("Chats", "Söhbətlər", "Чаты")}</button>
          <button role="tab" aria-selected={tab === "reports"} className={tab === "reports" ? "on" : ""} onClick={() => setParams({ tab: "reports" })}>
            <Icon name="alert" size={16} /> {L("Reports", "Şikayətlər", "Жалобы")}{unreadReports > 0 && <span className="nav-badge">{unreadReports}</span>}</button>
        </div>} />
      {list.error && <p className="error">{list.error}</p>}
      {tab === "reports"
        ? <Reports orgId={org.id} data={reports.data} error={reports.error} reload={() => { reports.reload(); list.reload(); }}
            isLead={isLead} settings={list.data?.settings} onSettings={list.reload} />
        : (
          <div className="chat-shell">
            <aside className="chat-list card" aria-label={L("Chats", "Söhbətlər", "Чаты")}>
              {list.data?.can_start && (
                <button type="button" className="chat-new" onClick={() => setStarting(true)}>
                  <Icon name="plus" size={16} /> {L("New chat", "Yeni söhbət", "Новый чат")}</button>
              )}
              {!list.data && <p className="muted small" style={{ padding: 12 }}>{L("Loading…", "Yüklənir…", "Загрузка…")}</p>}
              {threads.map((t) => (
                <button key={t.thread} className={"chat-room" + (!starting && open?.thread === t.thread ? " active" : "")} onClick={() => { setStarting(false); setOpenId(t.thread); }}>
                  <span className={"chat-ava k-" + t.room.kind}>{t.group.emoji}</span>
                  <span className="chat-room-text">
                    <b>{roomTitle(t)}{t.room.private && <Icon name="lock" size={12} />}</b>
                    <small>{t.last ? `${t.last.sender_key === list.data?.me ? L("You", "Siz", "Вы") : t.last.sender_name.split(" ")[0]}: ${t.last.body}`
                      : L(`${t.group.member_count ?? 0} people`, `${t.group.member_count ?? 0} nəfər`, `${t.group.member_count ?? 0} чел.`)}</small>
                  </span>
                  {t.unread > 0 && <span className="nav-badge">{t.unread}</span>}
                </button>
              ))}
            </aside>
            {starting ? <NewChat orgId={org.id} onCancel={() => setStarting(false)}
                onStarted={(thread) => { setStarting(false); setOpenId(thread); list.reload(); }} />
              : open ? <ThreadPane key={open.thread} t={open} me={list.data?.me ?? ""} orgId={org.id}
                  onChange={list.reload} onLeft={() => { setOpenId(null); list.reload(); }} />
              : list.data && <div className="card"><p className="muted">{L("No chats yet.", "Hələ söhbət yoxdur.", "Чатов пока нет.")}</p></div>}
          </div>
        )}
    </div>
  );
}

function ThreadPane({ t, me, orgId, onChange, onLeft }: { t: Thread; me: string; orgId: string; onChange: () => void; onLeft: () => void }) {
  const [msgs, setMsgs] = useState<Msg[] | null>(null);
  const [room, setRoom] = useState<Room>(t.room);
  const [err, setErr] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showPeople, setShowPeople] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const lastCount = useRef(0);

  async function load() {
    const { data, error } = await supabase.rpc("school_chat_thread", { p_thread: t.thread, p_after: null, p_org: orgId });
    if (error) return setErr(error.message);
    const d = data as { messages: Msg[]; room: Room };
    setMsgs(d.messages); setRoom(d.room); setErr(null);
  }
  useEffect(() => {
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, [t.thread]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (msgs && msgs.length !== lastCount.current) { end.current?.scrollIntoView({ block: "end" }); lastCount.current = msgs.length; }
  }, [msgs]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    const { error } = await supabase.rpc("school_chat_send_v3", { p_thread: t.thread, p_body: text, p_org: orgId });
    setBusy(false);
    if (error) return setErr(error.message);
    setText(""); load(); onChange();
  }
  async function remove(m: Msg) {
    if (!confirm(L("Remove this message for everyone? It shows as “Removed by the school”.", "Bu mesaj hamı üçün silinsin? “Məktəb tərəfindən silindi” kimi görünəcək.", "Удалить это сообщение для всех? Оно будет показано как «Удалено школой».")) ) return;
    const { error } = await supabase.rpc("school_chat_remove", { p_id: m.id });
    if (error) setErr(error.message); else load();
  }
  async function pin(m: Msg) {
    const { error } = await supabase.rpc("school_chat_pin", { p_id: m.id, p_on: !m.pinned });
    if (error) setErr(error.message); else load();
  }
  async function setting(patch: Partial<Pick<Room, "students_write" | "quiet_in_lessons" | "students_media">>) {
    const { error } = await supabase.rpc("school_chat_set_room", { p_thread: t.thread, p_students_write: patch.students_write ?? null,
      p_quiet_in_lessons: patch.quiet_in_lessons ?? null, p_students_media: patch.students_media ?? null });
    if (error) setErr(error.message); else { load(); onChange(); }
  }

  async function leave() {
    if (!confirm(L("Leave this group? You won't see its messages any more.", "Bu qrupdan çıxılsın? Mesajlarını artıq görməyəcəksiniz.", "Выйти из группы? Вы больше не увидите её сообщения."))) return;
    const { error } = await supabase.rpc("school_chat_leave", { p_thread: t.thread });
    if (error) setErr(error.message); else onLeft();
  }

  const title = roomTitle(t);
  const who = t.room.kind === "staff" ? L("Staff only", "Yalnız heyət", "Только сотрудники")
    : t.room.kind === "tutors" ? L("Form tutors and leadership", "Sinif rəhbərləri və rəhbərlik", "Классные руководители и руководство")
    : t.room.kind === "direct" ? L("Private · only the two of you", "Şəxsi · yalnız ikiniz", "Личный · только вы двое")
    : t.room.kind === "group" ? L("Private · only people in the group", "Şəxsi · yalnız qrupdakılar", "Личный · только участники группы")
    : !room.students_write ? L("Only staff write · students read", "Yalnız heyət yazır · şagirdlər oxuyur", "Пишут только сотрудники · ученики читают")
    : room.quiet_in_lessons ? L("Students write outside school hours", "Şagirdlər dərs vaxtından kənar yazır", "Ученики пишут вне учебного времени")
    : L("Everyone writes", "Hamı yazır", "Пишут все");
  const pinned = (msgs ?? []).filter((m) => m.pinned);
  const days = useMemo(() => groupByDay(msgs ?? []), [msgs]);

  return (
    <section className="chat-thread card">
      <header className="chat-head">
        <span className={"chat-ava k-" + t.room.kind}>{t.group.emoji}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <b>{title}</b>
          <small className="muted">{L(`${t.group.member_count ?? 0} people`, `${t.group.member_count ?? 0} nəfər`, `${t.group.member_count ?? 0} чел.`)} · {who}</small>
        </div>
        {t.room.kind === "group" && room.can_manage && (
          <button type="button" className="secondary small" aria-expanded={showPeople} onClick={() => { setShowPeople(!showPeople); setShowSettings(false); }}>
            <Icon name="users" size={15} /> {L("People", "Üzvlər", "Участники")}</button>
        )}
        {t.room.kind === "group" && (
          <button type="button" className="link small" onClick={leave}>{L("Leave", "Çıx", "Выйти")}</button>
        )}
        {room.can_moderate && t.room.kind !== "staff" && t.room.kind !== "tutors" && (
          <button type="button" className="secondary small" aria-expanded={showSettings} onClick={() => setShowSettings(!showSettings)}>
            <Icon name="sliders" size={15} /> {L("Chat settings", "Söhbət ayarları", "Настройки чата")}</button>
        )}
      </header>
      {showPeople && <GroupPeople t={t} orgId={orgId} onChange={onChange} />}
      {t.room.private && (
        <div className="chat-private"><Icon name="lock" size={14} /> {L(
          "Only the people in this chat can read it. Deleted messages are kept hidden for 30 days in case of a report, then erased.",
          "Bu söhbəti yalnız içindəkilər oxuya bilər. Silinən mesajlar şikayət ehtimalına görə 30 gün gizli saxlanılır, sonra tamamilə silinir.",
          "Этот чат читают только его участники. Удалённые сообщения 30 дней хранятся скрыто на случай жалобы, затем стираются.")}</div>
      )}
      {showSettings && (
        <div className="chat-settings">
          <label className="switch-row"><input type="checkbox" checked={room.students_write} onChange={(e) => setting({ students_write: e.target.checked })} />
            <span><b>{L("Students can write", "Şagirdlər yaza bilər", "Ученики могут писать")}</b>
              <small>{L("Off: only staff write here (like an announcement channel).", "Söndürülüb: burada yalnız heyət yazır (elan kanalı kimi).", "Выкл.: пишут только сотрудники (как канал объявлений).")}</small></span></label>
          <label className="switch-row"><input type="checkbox" checked={room.quiet_in_lessons} onChange={(e) => setting({ quiet_in_lessons: e.target.checked })} />
            <span><b>{L("Read-only during school hours", "Dərs vaxtı yalnız oxumaq", "Только чтение в учебное время")}</b>
              <small>{L("Students can read but not write while lessons are on.", "Dərs gedəndə şagirdlər oxuya bilər, yaza bilməz.", "Во время уроков ученики читают, но не пишут.")}</small></span></label>
          <label className="switch-row"><input type="checkbox" checked={room.students_media} onChange={(e) => setting({ students_media: e.target.checked })} />
            <span><b>{L("Students can send photos and voice", "Şagirdlər foto və səs göndərə bilər", "Ученики могут отправлять фото и голосовые")}</b>
              <small>{L("Off: students send text, emoji and polls only.", "Söndürülüb: şagirdlər yalnız mətn, emoji və sorğu göndərir.", "Выкл.: ученики отправляют только текст, эмодзи и опросы.")}</small></span></label>
        </div>
      )}
      {pinned.length > 0 && <div className="chat-pinned"><Icon name="spark" size={14} /> <b>{L("Pinned", "Bərkidilib", "Закреплено")}:</b> {pinned[pinned.length - 1].body}</div>}
      <div className="chat-msgs" aria-live="polite">
        {!msgs && !err && <p className="muted small">{L("Loading…", "Yüklənir…", "Загрузка…")}</p>}
        {msgs?.length === 0 && <div className="chat-empty"><span>{t.group.emoji}</span><p className="muted">{L("No messages yet. Say hello!", "Hələ mesaj yoxdur. Salam yazın!", "Сообщений пока нет. Поздоровайтесь!")}</p></div>}
        {days.map(([day, list]) => (
          <div key={day}>
            <div className="chat-day"><span>{day}</span></div>
            {list.map((m) => {
              const mine = m.sender_key === me;
              const gone = m.unsent || m.removed;
              return (
                <div key={m.id} className={"msg" + (mine ? " mine" : "") + (gone ? " gone" : "")}>
                  {!mine && <span className="msg-ava" aria-hidden>{initialsOf(m.sender_name)}</span>}
                  <div className="msg-col">
                    {!mine && <span className="msg-name">{m.sender_name}</span>}
                    <div className="msg-bubble">
                      {m.removed ? <i>{L("Removed by the school", "Məktəb tərəfindən silindi", "Удалено школой")}</i>
                        : m.unsent ? <i>{L("Message unsent", "Mesaj geri götürüldü", "Сообщение отозвано")}</i>
                        : m.kind === "poll" ? <Poll m={m} />
                        : m.kind === "voice" ? <i>🎤 {L("Voice message (play it in the app)", "Səsli mesaj (tətbiqdə dinləyin)", "Голосовое (слушайте в приложении)")}</i>
                        : <>{m.image_id && <i>📷 {L("Photo (open it in the app)", "Foto (tətbiqdə açın)", "Фото (откройте в приложении)")} </i>}{m.body}</>}
                    </div>
                    <span className="msg-meta">
                      {new Date(m.created_at).toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit" })}
                      {m.edited && !gone && ` · ${L("edited", "düzəldilib", "изменено")}`}
                      {m.reactions.length > 0 && ` · ${m.reactions.map((r) => r.emoji).join("")}`}
                      {!!m.reports && <span className="badge warn" style={{ marginLeft: 6 }}>{L(`${m.reports} report${m.reports === 1 ? "" : "s"}`, `${m.reports} şikayət`, `жалоб: ${m.reports}`)}</span>}
                    </span>
                  </div>
                  {!gone && room.can_moderate && (
                    <span className="msg-tools">
                      <button type="button" className="link" onClick={() => pin(m)} title={m.pinned ? L("Unpin", "Ayır", "Открепить") : L("Pin", "Bərkit", "Закрепить")}><Icon name="spark" size={14} /></button>
                      {!mine && <button type="button" className="link danger" onClick={() => remove(m)} title={L("Remove for everyone", "Hamı üçün sil", "Удалить для всех")}><Icon name="trash" size={14} /></button>}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
        <div ref={end} />
      </div>
      {err && <p className="error" style={{ margin: "0 16px" }}>{err}</p>}
      {room.why_not && <p className="muted small" style={{ margin: "0 16px" }}>{room.why_not}</p>}
      <form className="chat-compose" onSubmit={send}>
        <input value={text} disabled={!!room.why_not} onChange={(e) => setText(e.target.value)} maxLength={1000}
          placeholder={t.room.kind === "staff" ? L("Message the staff room…", "Müəllimlər otağına yazın…", "Написать в учительскую…") : L(`Message ${title}…`, `${title} söhbətinə yazın…`, `Написать в ${title}…`)} />
        <button disabled={busy || !text.trim() || !!room.why_not} aria-label={L("Send", "Göndər", "Отправить")}><Icon name="message" size={16} /> {L("Send", "Göndər", "Отправить")}</button>
      </form>
    </section>
  );
}

function Poll({ m }: { m: Msg }) {
  const opts = m.extra?.options ?? [];
  const total = (m.votes ?? []).length || 1;
  return (
    <div className="stack" style={{ gap: 6, minWidth: 220 }}>
      <b>📊 {m.body}</b>
      {opts.map((o, i) => {
        const n = (m.votes ?? []).filter((v) => v.option === i).length;
        return <div key={i} className="poll-row"><span style={{ width: `${(n / total) * 100}%` }} /><em>{o}</em><small>{n}</small></div>;
      })}
    </div>
  );
}

function groupByDay(msgs: Msg[]): [string, Msg[]][] {
  const out: [string, Msg[]][] = [];
  const today = new Date().toDateString(), yest = new Date(Date.now() - 86_400_000).toDateString();
  for (const m of msgs) {
    const d = new Date(m.created_at);
    const k = d.toDateString() === today ? L("Today", "Bu gün", "Сегодня") : d.toDateString() === yest ? L("Yesterday", "Dünən", "Вчера")
      : d.toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "short" });
    if (out.length && out[out.length - 1][0] === k) out[out.length - 1][1].push(m); else out.push([k, [m]]);
  }
  return out;
}

function Reports({ orgId, data, error, reload, isLead, settings, onSettings }: { orgId: string; data: Report[] | null | undefined;
  error: string | null | undefined; reload: () => void; isLead: boolean; settings?: ChatList["settings"]; onSettings: () => void }) {
  const [msg, setMsg] = useState<string | null>(null);
  const bans = useAsync(async () => isLead ? check(await supabase.rpc("school_chat_bans_list", { p_org: orgId })) as { id: string; name: string; since: string }[] : [], [orgId, isLead]);
  async function act(r: Report, action: "remove" | "dismiss" | "ban") {
    if (action === "ban" && !confirm(L(`Remove the message and stop ${r.sender_name} from writing in chats? They can still read. You can undo this below.`,
      `Mesaj silinsin və ${r.sender_name} söhbətlərdə yaza bilməsin? Oxuya biləcək. Bunu aşağıda geri qaytara bilərsiniz.`,
      `Удалить сообщение и запретить ${r.sender_name} писать в чатах? Читать можно. Это можно отменить ниже.`))) return;
    const { error } = await supabase.rpc("school_chat_moderate", { p_message: r.message_id, p_action: action });
    setMsg(error ? error.message : null);
    reload(); bans.reload();
  }
  async function unban(id: string) {
    const { error } = await supabase.rpc("school_chat_set_ban", { p_org: orgId, p_user: id, p_on: false });
    setMsg(error ? error.message : null); bans.reload();
  }
  if (missing(error ?? undefined)) return null;
  return (
    <div className="stack">
      {error && <p className="error">{error}</p>}
      {msg && <div className="notice warn">{msg}</div>}
      {isLead && settings && <ChatRules orgId={orgId} s={settings} onChange={onSettings} />}
      <div className="card stack">
        <h2>{L("Reported messages", "Şikayət olunan mesajlar", "Жалобы на сообщения")}</h2>
        <p className="muted small">{L("Students and staff can report a message or a whole chat from the app. The writer isn't told who reported it. For a private chat you see only the reported message and the messages around it, even ones the writer deleted (kept for 30 days).",
          "Şagirdlər və heyət tətbiqdən mesajdan və ya bütün söhbətdən şikayət edə bilər. Yazana kimin şikayət etdiyi deyilmir. Şəxsi söhbətdə yalnız şikayət olunan mesajı və ətrafındakı mesajları görürsünüz, yazanın sildikləri də daxil (30 gün saxlanılır).",
          "Ученики и сотрудники могут пожаловаться на сообщение или весь чат в приложении. Автору не сообщают, кто пожаловался. В личном чате вы видите только это сообщение и соседние, даже удалённые автором (хранятся 30 дней).")}</p>
        {data?.length === 0 && <div className="empty-ok"><Icon name="check" size={18} /> {L("Nothing to look at. All clear.", "Baxılacaq bir şey yoxdur.", "Смотреть нечего. Всё спокойно.")}</div>}
        {data?.map((r) => (
          <div key={r.message_id} className="report-row">
            <div style={{ flex: 1, minWidth: 0 }} className="stack">
              <div className="row wrap" style={{ gap: 8 }}>
                <span className="badge plain">{r.private && <Icon name="lock" size={11} />} {r.room}</span>
                <b>{r.sender_name}</b>
                <span className="muted small">{new Date(r.sent_at).toLocaleString(locale(), { weekday: "short", hour: "2-digit", minute: "2-digit" })}</span>
                <span className="badge warn">{L(`${r.count} report${r.count === 1 ? "" : "s"}`, `${r.count} şikayət`, `жалоб: ${r.count}`)}</span>
                {r.sender_banned && <span className="badge plain">{L("Can't write", "Yaza bilmir", "Не может писать")}</span>}
                {r.unsent && <span className="badge plain">{L("Deleted by the writer", "Yazan silib", "Удалено автором")}</span>}
              </div>
              <blockquote className="report-body">{r.body}</blockquote>
              {r.private && !!r.context?.length && (
                <details className="report-context">
                  <summary>{L(`Messages around it (${r.context.length})`, `Ətrafdakı mesajlar (${r.context.length})`, `Сообщения рядом (${r.context.length})`)}</summary>
                  {r.context.map((c) => (
                    <div key={c.id} className="report-ctx-row">
                      <b>{c.sender_name}</b> <small className="muted">{new Date(c.at).toLocaleString(locale(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</small>
                      {c.unsent && <span className="badge plain">{L("deleted", "silinib", "удалено")}</span>}
                      <div>{c.body}</div>
                    </div>
                  ))}
                </details>
              )}
              <small className="muted">{r.reasons.map((x) => `${x.by}${x.reason ? `: ${x.reason}` : ""}`).join(" · ")}</small>
            </div>
            <div className="report-actions">
              {!r.removed && <button type="button" className="secondary small" onClick={() => act(r, "remove")}><Icon name="trash" size={14} /> {L("Remove message", "Mesajı sil", "Удалить")}</button>}
              {r.sender_role === "student" && !r.sender_banned && <button type="button" className="danger small" onClick={() => act(r, "ban")}>{L("Remove + stop writing", "Sil + yazmağı dayandır", "Удалить + запретить писать")}</button>}
              <button type="button" className="link small" onClick={() => act(r, "dismiss")}>{L("Dismiss", "Rədd et", "Отклонить")}</button>
            </div>
          </div>
        ))}
      </div>
      {isLead && (
        <div className="card stack">
          <h2>{L("Can't write in chats", "Söhbətlərdə yaza bilməyənlər", "Не могут писать в чатах")}</h2>
          {bans.data?.length === 0 && <p className="muted small">{L("Nobody.", "Heç kim.", "Никто.")}</p>}
          {bans.data?.map((b) => (
            <div key={b.id} className="row" style={{ justifyContent: "space-between", borderTop: "1px solid var(--line)", paddingTop: 10 }}>
              <span><b>{b.name}</b> <small className="muted">{L("since", "tarixdən", "с")} {new Date(b.since).toLocaleDateString(locale())}</small></span>
              <button type="button" className="secondary small" onClick={() => unban(b.id)}>{L("Let them write again", "Yenidən yazmağa icazə ver", "Разрешить писать")}</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Leadership: private chats on or off, and their quiet hours (school time). */
function ChatRules({ orgId, s, onChange }: { orgId: string; s: NonNullable<ChatList["settings"]>; onChange: () => void }) {
  const [from, setFrom] = useState(s.quiet_from ?? "21:00");
  const [to, setTo] = useState(s.quiet_to ?? "07:00");
  const [err, setErr] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  async function save(patch: { p_private_chats?: boolean; p_quiet_from?: string; p_quiet_to?: string; p_quiet_off?: boolean }) {
    const { error } = await supabase.rpc("school_chat_set_settings", { p_org: orgId, p_private_chats: null, p_quiet_from: null, p_quiet_to: null, p_quiet_off: false, ...patch });
    setErr(error ? error.message : null); setSaved(!error); onChange();
  }
  const quietOn = !!s.quiet_from && !!s.quiet_to;
  return (
    <div className="card stack">
      <h2>{L("Private chat rules", "Şəxsi söhbət qaydaları", "Правила личных чатов")}</h2>
      <p className="muted small">{L("Staff can start a one-to-one chat with a student or a colleague, or a group with people they choose. Students can answer but can't start a chat. Nobody outside a chat can read it.",
        "Heyət şagird və ya həmkarla təkbətək söhbət, ya da seçdiyi insanlarla qrup başlada bilər. Şagirdlər cavab verə bilər, amma söhbət başlada bilməz. Söhbətdən kənarda heç kim onu oxuya bilməz.",
        "Сотрудники могут начать личный чат с учеником или коллегой либо группу с выбранными людьми. Ученики отвечают, но не начинают чат. Никто вне чата не может его читать.")}</p>
      <label className="switch-row"><input type="checkbox" checked={s.private_chats} onChange={(e) => save({ p_private_chats: e.target.checked })} />
        <span><b>{L("Private chats on", "Şəxsi söhbətlər açıqdır", "Личные чаты включены")}</b>
          <small>{L("Off: nobody can start or write in private chats. The built-in chats keep working.", "Söndürülüb: heç kim şəxsi söhbət başlada və ya yaza bilməz. Əsas söhbətlər işləməyə davam edir.", "Выкл.: никто не может начинать личные чаты и писать в них. Общие чаты работают.")}</small></span></label>
      <label className="switch-row"><input type="checkbox" checked={quietOn} onChange={(e) => save(e.target.checked ? { p_quiet_from: from, p_quiet_to: to } : { p_quiet_off: true })} />
        <span><b>{L("Quiet hours", "Sakit saatlar", "Тихие часы")}</b>
          <small>{L("Nobody can write in private chats at night, staff included.", "Gecə heç kim, heyət də daxil, şəxsi söhbətlərdə yaza bilməz.", "Ночью никто, включая сотрудников, не пишет в личных чатах.")}</small></span></label>
      {quietOn && (
        <div className="row wrap" style={{ gap: 8, alignItems: "center" }}>
          <label className="small">{L("From", "Başlanğıc", "С")} <input type="time" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
          <label className="small">{L("to", "son", "до")} <input type="time" value={to} onChange={(e) => setTo(e.target.value)} /></label>
          <button type="button" className="secondary small" onClick={() => save({ p_quiet_from: from, p_quiet_to: to })}>{L("Save", "Yadda saxla", "Сохранить")}</button>
          {saved && <span className="muted small">{L("Saved", "Saxlanıldı", "Сохранено")}</span>}
        </div>
      )}
      {err && <p className="error">{err}</p>}
    </div>
  );
}

function usePeople(orgId: string) {
  return useAsync(async () => check(await supabase.rpc("school_chat_people", { p_org: orgId })) as Person[], [orgId]);
}

function PersonPicker({ people, chosen, onToggle, single }: { people: Person[]; chosen: Set<string>; onToggle: (p: Person) => void; single?: boolean }) {
  const [q, setQ] = useState("");
  const [cls, setCls] = useState("");
  const classes = useMemo(() => [...new Set(people.map((p) => p.class).filter(Boolean) as string[])].sort(), [people]);
  const shown = people.filter((p) => (!q || p.name.toLowerCase().includes(q.toLowerCase()))
    && (!cls || (cls === "_staff" ? p.role !== "student" : p.class === cls)));
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="row wrap" style={{ gap: 8 }}>
        <input type="search" placeholder={L("Search by name", "Adla axtar", "Поиск по имени")} value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: "1 1 180px", width: "auto", minWidth: 0 }} />
        <select value={cls} onChange={(e) => setCls(e.target.value)} style={{ width: "auto", flex: "none", maxWidth: 200 }} aria-label={L("Class", "Sinif", "Класс")}>
          <option value="">{L("Everyone", "Hamı", "Все")}</option>
          <option value="_staff">{L("Staff", "Heyət", "Сотрудники")}</option>
          {classes.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        {!single && cls && (
          <button type="button" className="secondary small" onClick={() => shown.filter((p) => !chosen.has(p.id)).forEach(onToggle)}>
            {L("Add all shown", "Göstərilənlərin hamısını əlavə et", "Добавить всех")}</button>
        )}
      </div>
      <div className="pick-list">
        {shown.length === 0 && <p className="muted small">{L("Nobody found.", "Heç kim tapılmadı.", "Никого не найдено.")}</p>}
        {shown.slice(0, 300).map((p) => (
          <label key={p.id} className={"pick-row" + (chosen.has(p.id) ? " on" : "")}>
            <input type={single ? "radio" : "checkbox"} name="pick" checked={chosen.has(p.id)} onChange={() => onToggle(p)} />
            <span className="msg-ava" aria-hidden>{initialsOf(p.name)}</span>
            <b>{p.name}</b>
            <small className="muted">{p.role === "student" ? (p.class ?? ROLE_NAME("student")) : ROLE_NAME(p.role)}</small>
          </label>
        ))}
      </div>
    </div>
  );
}

/** Start a one-to-one chat or a group (staff only). */
function NewChat({ orgId, onCancel, onStarted }: { orgId: string; onCancel: () => void; onStarted: (thread: string) => void }) {
  const people = usePeople(orgId);
  const [mode, setMode] = useState<"direct" | "group">("direct");
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const [name, setName] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  function toggle(p: Person) {
    setChosen((c) => {
      if (mode === "direct") return new Set([p.id]);
      const n = new Set(c); if (n.has(p.id)) n.delete(p.id); else n.add(p.id); return n;
    });
  }
  async function start() {
    setBusy(true); setErr(null);
    const ids = [...chosen];
    const res = mode === "direct"
      ? await supabase.rpc("school_chat_start_direct", { p_user: ids[0], p_org: orgId })
      : await supabase.rpc("school_chat_create_group", { p_title: name, p_members: ids, p_emoji: null, p_org: orgId });
    setBusy(false);
    if (res.error) return setErr(res.error.message);
    onStarted(res.data as string);
  }
  return (
    <section className="chat-thread card stack" style={{ padding: 20 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h2 style={{ margin: 0 }}>{L("New chat", "Yeni söhbət", "Новый чат")}</h2>
        <button type="button" className="link" onClick={onCancel}>{L("Cancel", "Ləğv et", "Отмена")}</button>
      </div>
      <div className="seg" role="tablist">
        <button role="tab" aria-selected={mode === "direct"} className={mode === "direct" ? "on" : ""} onClick={() => { setMode("direct"); setChosen(new Set()); }}>
          <Icon name="message" size={15} /> {L("One-to-one", "Təkbətək", "Один на один")}</button>
        <button role="tab" aria-selected={mode === "group"} className={mode === "group" ? "on" : ""} onClick={() => { setMode("group"); setChosen(new Set()); }}>
          <Icon name="users" size={15} /> {L("Group", "Qrup", "Группа")}</button>
      </div>
      <p className="muted small">{mode === "direct"
        ? L("Pick a student or a colleague. Only the two of you can read the chat.", "Şagird və ya həmkar seçin. Söhbəti yalnız ikiniz oxuya bilərsiniz.", "Выберите ученика или коллегу. Чат читаете только вы двое.")
        : L("Name the group and choose the students and staff in it. Only they can read it.", "Qrupa ad verin və içindəki şagird və heyəti seçin. Onu yalnız onlar oxuya bilər.", "Назовите группу и выберите учеников и сотрудников. Читать её смогут только они.")}</p>
      {mode === "group" && (
        <input placeholder={L("Group name, e.g. Science club", "Qrupun adı, məs. Elm klubu", "Название, напр. Научный клуб")} value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
      )}
      {people.error && <p className="error">{people.error}</p>}
      {!people.data && !people.error && <p className="muted small">{L("Loading…", "Yüklənir…", "Загрузка…")}</p>}
      {people.data && <PersonPicker people={people.data} chosen={chosen} onToggle={toggle} single={mode === "direct"} />}
      {err && <p className="error">{err}</p>}
      <div className="row" style={{ justifyContent: "flex-end", gap: 8 }}>
        {mode === "group" && <span className="muted small">{L(`${chosen.size} chosen`, `${chosen.size} seçilib`, `Выбрано: ${chosen.size}`)}</span>}
        <button type="button" disabled={busy || chosen.size === 0 || (mode === "group" && !name.trim())} onClick={start}>
          {mode === "direct" ? L("Open chat", "Söhbəti aç", "Открыть чат") : L("Create group", "Qrup yarat", "Создать группу")}</button>
      </div>
    </section>
  );
}

/** Staff in a group: see, add and remove people. */
function GroupPeople({ t, orgId, onChange }: { t: Thread; orgId: string; onChange: () => void }) {
  const people = usePeople(orgId);
  const [members, setMembers] = useState<Set<string>>(new Set((t.group.members ?? []).map((k) => k.replace(/^u:/, ""))));
  const [err, setErr] = useState<string | null>(null);
  async function toggle(p: Person) {
    const on = members.has(p.id);
    const { error } = await supabase.rpc("school_chat_group_edit", { p_thread: t.thread, p_add: on ? [] : [p.id], p_remove: on ? [p.id] : [], p_title: null });
    if (error) return setErr(error.message);
    setMembers((m) => { const n = new Set(m); if (on) n.delete(p.id); else n.add(p.id); return n; });
    onChange();
  }
  return (
    <div className="chat-settings stack">
      <b>{L(`People in this group (${members.size})`, `Qrupdakılar (${members.size})`, `Участники группы (${members.size})`)}</b>
      {people.data && <PersonPicker people={people.data} chosen={members} onToggle={toggle} />}
      {err && <p className="error">{err}</p>}
    </div>
  );
}
