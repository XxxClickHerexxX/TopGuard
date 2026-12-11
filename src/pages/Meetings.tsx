import { supabase, check } from "../lib/supabase";
import { L, tri } from "../site/i18n";
import { useAsync } from "../lib/useAsync";
import { PageHeader } from "../components/Help";
import { ago, when } from "../lib/format";

interface MeetingRequest {
  id: string; name: string; email: string; organization: string; role: string | null; org_type: string;
  size: string | null; preferred: string | null; message: string | null; status: "new" | "contacted" | "done";
  emailed_at: string | null; created_at: string;
}
const TYPE: Record<string, string> = tri<string>({ family: ["Personal & family", "Şəxsi və ailə", "Личное и семья"], school: ["School", "Məktəb", "Школа"], university: ["University", "Universitet", "Университет"],
  industrial: ["Industrial", "Sənaye", "Промышленность"], workplace: ["Workplace", "İş yeri", "Рабочее место"], other: ["Other", "Digər", "Другое"] });
const STATUS_WORD = tri<MeetingRequest["status"]>({ new: ["New", "Yeni", "Новый"], contacted: ["Contacted", "Əlaqə saxlanılıb", "Связались"], done: ["Done", "Bitib", "Готово"] });
const STATUS_TONE: Record<MeetingRequest["status"], string> = { new: "warn", contacted: "plain", done: "ok" };

/** Platform owner only: "Book a Meeting" requests from the website. */
export function Meetings() {
  const { data, error, loading, reload } = useAsync(async () =>
    check(await supabase.from("meeting_requests").select("*").order("created_at", { ascending: false }).limit(200)) as MeetingRequest[],
  [], 30000);

  async function setStatus(id: string, status: MeetingRequest["status"]) {
    await supabase.from("meeting_requests").update({ status }).eq("id", id);
    reload();
  }

  return (
    <div>
      <PageHeader title={L("Meeting requests", "Görüş sorğuları", "Запросы на встречу")}
        subtitle={L("Sent from the website's Book a Meeting box. Each one is also emailed to you once email sending is set up; replying to that email answers the visitor directly.",
          "Saytdakı «Görüş təyin et» formasından gəlir. E-poçt göndərişi qurulduqdan sonra hər biri sizə e-poçtla da gəlir; həmin məktuba cavab birbaşa ziyarətçiyə gedir.",
          "Приходят из формы «Назначить встречу» на сайте. Когда отправка почты настроена, каждый запрос приходит и на почту; ответ на письмо уходит прямо посетителю.")} />
      {error && <p className="error">{error}</p>}
      {loading ? <p className="muted">{L("Loading…", "Yüklənir…", "Загрузка…")}</p> : !data?.length ? (
        <div className="card empty"><h3>{L("No requests yet", "Hələ sorğu yoxdur", "Запросов пока нет")}</h3><p>{L("When someone books a meeting on the website, it shows up here.", "Kimsə saytda görüş təyin edəndə burada görünəcək.", "Когда кто-то назначит встречу на сайте, она появится здесь.")}</p></div>
      ) : (
        <div className="stack">
          {data.map((m) => (
            <div key={m.id} className="card stack" style={{ margin: 0, gap: 10 }}>
              <div className="row wrap" style={{ justifyContent: "space-between" }}>
                <div>
                  <h3 style={{ marginBottom: 2 }}>{m.organization} <span className="badge plain">{TYPE[m.org_type] ?? m.org_type}</span></h3>
                  <p className="muted small">{m.name}{m.role ? ` · ${m.role}` : ""} · <a href={`mailto:${m.email}?subject=${encodeURIComponent("TopGuard: your meeting request")}`}>{m.email}</a></p>
                </div>
                <div className="row" style={{ gap: 8 }}>
                  <span className={"badge " + STATUS_TONE[m.status]}>{STATUS_WORD[m.status]}</span>
                  <select value={m.status} onChange={(e) => setStatus(m.id, e.target.value as MeetingRequest["status"])} aria-label={L("Status", "Status", "Статус")}>
                    <option value="new">{STATUS_WORD.new}</option><option value="contacted">{STATUS_WORD.contacted}</option><option value="done">{STATUS_WORD.done}</option>
                  </select>
                </div>
              </div>
              <div className="row wrap small muted" style={{ gap: 18 }}>
                {m.size && <span><b>{L("Size:", "Ölçü:", "Размер:")}</b> {m.size}</span>}
                {m.preferred && <span><b>{L("Best times:", "Uyğun vaxt:", "Удобное время:")}</b> {m.preferred}</span>}
                <span><b>{L("Sent:", "Göndərilib:", "Отправлено:")}</b> {when(m.created_at)} ({ago(m.created_at)})</span>
                <span><b>{L("Emailed to you:", "Sizə e-poçtla:", "Письмо вам:")}</b> {m.emailed_at ? when(m.emailed_at) : L("not yet", "hələ yox", "ещё нет")}</span>
              </div>
              {m.message && <p style={{ whiteSpace: "pre-wrap" }}>{m.message}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
