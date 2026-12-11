import { useState } from "react";
import { L } from "../site/i18n";
import { supabase, check } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { useOrg } from "./SchoolLayout";
import { PageHeader, Help } from "../components/Help";
import { Icon } from "../components/Icon";
import { syncPhones } from "../lib/phones";

interface SchoolApp { id: string; name: string; url: string; icon: string; color: string; position: number; enabled: boolean }

// Ready-made suggestions so admins don't have to look up addresses
const SUGGESTIONS: { name: string; url: string; color: string }[] = [
  { name: "Desmos Calculator", url: "https://www.desmos.com/calculator", color: "#2F6B3B" },
  { name: "Desmos Scientific", url: "https://www.desmos.com/scientific", color: "#2F6B3B" },
  { name: "Google Classroom", url: "https://classroom.google.com", color: "#1E8E3E" },
  { name: "Khan Academy", url: "https://www.khanacademy.org", color: "#21B265" },
  { name: "Quizlet", url: "https://quizlet.com", color: "#4255FF" },
  { name: "Canvas", url: "https://canvas.instructure.com", color: "#E13F2B" },
];

export function Apps() {
  const org = useOrg();
  const [allowed, setAllowed] = useState<string[]>(org.allowed_app_names);
  const [newAllowed, setNewAllowed] = useState("");
  const [name, setName] = useState("");
  const [url, setUrl] = useState("https://");
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const { data: apps, reload } = useAsync(async () =>
    check(await supabase.from("school_apps").select("*").eq("org_id", org.id).order("position").order("name")) as SchoolApp[], [org.id]);

  async function saveAllowed(list: string[]) {
    setMsg({});
    const { error } = await supabase.from("organizations").update({ allowed_app_names: list }).eq("id", org.id);
    if (error) return setMsg({ error: error.message });
    const { data } = await supabase.from("organizations").select("allowed_app_names").eq("id", org.id).single();
    setAllowed((data as { allowed_app_names: string[] }).allowed_app_names); org.refresh(); syncPhones(org.id, "apps");
    setMsg({ ok: L("Allowed apps saved. Students will be asked to pick exactly these during setup.", "İcazəli tətbiqlər saxlanıldı. Quraşdırma zamanı şagirdlərdən məhz bunları seçmək istəniləcək.", "Разрешённые приложения сохранены. При настройке ученики выберут именно их.") });
  }
  async function addApp(n: string, u: string, color = "#37905F") {
    setMsg({});
    const clean = u.trim();
    if (!/^https:\/\/[^\s/$.?#].[^\s]*$/i.test(clean)) return setMsg({ error: L("The address must start with https:// — for example https://www.desmos.com/calculator", "Ünvan https:// ilə başlamalıdır, məsələn https://www.desmos.com/calculator", "Адрес должен начинаться с https://, например https://www.desmos.com/calculator") });
    const { error } = await supabase.from("school_apps").insert({ org_id: org.id, name: n.trim(), url: clean, color, position: apps?.length ?? 0 });
    if (error) return setMsg({ error: error.message });
    setName(""); setUrl("https://"); reload(); syncPhones(org.id, "apps"); setMsg({ ok: L(`${n} added. Students see it in the Apps tab right away.`, `${n} əlavə olundu. Şagirdlər onu dərhal Tətbiqlər bölməsində görəcək.`, `${n} добавлено. Ученики сразу увидят его во вкладке «Приложения».`) });
  }
  async function toggle(a: SchoolApp) {
    await supabase.from("school_apps").update({ enabled: !a.enabled }).eq("id", a.id); reload(); syncPhones(org.id, "apps");
  }
  async function remove(a: SchoolApp) {
    if (!confirm(L(`Remove ${a.name} from the Apps tab?`, `${a.name} Tətbiqlər bölməsindən çıxarılsın?`, `Убрать ${a.name} из вкладки «Приложения»?`))) return;
    await supabase.from("school_apps").delete().eq("id", a.id); reload(); syncPhones(org.id, "apps");
  }

  const existing = new Set((apps ?? []).map((a) => a.url));
  return (
    <div>
      <PageHeader title={L("Apps", "Tətbiqlər", "Приложения")} subtitle={L("Decide what students can still use during school hours.", "Dərs saatlarında şagirdlərin nədən istifadə edə biləcəyini seçin.", "Решите, чем ученики могут пользоваться во время уроков.")} />
      {msg.ok && <div className="notice good" style={{ marginBottom: 16 }}>{msg.ok}</div>}
      {msg.error && <div className="notice warn" style={{ marginBottom: 16 }}>{msg.error}</div>}

      <div className="card stack">
        <div className="row"><h2>{L("Allowed phone apps", "İcazəli telefon tətbiqləri", "Разрешённые приложения")}</h2>
          <Help>{L("These apps stay open during school. During setup, each student picks exactly these in Apple's app list, and TopGuard checks the choice with a quick screen check. Phone and Messages are always included.",
            "Bu tətbiqlər dərs zamanı açıq qalır. Quraşdırma zamanı hər şagird Apple-ın siyahısında məhz bunları seçir, TopGuard isə seçimi qısa ekran yoxlaması ilə təsdiqləyir. Telefon və Mesajlar həmişə daxildir.",
            "Эти приложения открыты во время уроков. При настройке каждый ученик выбирает именно их в списке Apple, а TopGuard проверяет выбор быстрой проверкой экрана. Телефон и Сообщения всегда включены.")}</Help></div>
        <p className="muted">{L("Phone and Messages are always allowed. Add others only if your school permits them (for example WhatsApp).", "Telefon və Mesajlar həmişə icazəlidir. Digərlərini yalnız məktəbiniz icazə verirsə əlavə edin (məsələn WhatsApp).", "Телефон и Сообщения разрешены всегда. Добавляйте другие, только если школа это разрешает (например WhatsApp).")}</p>
        <div>{allowed.map((n) => (
          <span key={n} className={"chip" + (n === "Phone" || n === "Messages" ? " locked" : "")}>{n}
            {n !== "Phone" && n !== "Messages" && <button className="link danger" title={L(`Remove ${n}`, `${n} çıxar`, `Убрать ${n}`)} onClick={() => saveAllowed(allowed.filter((x) => x !== n))}><Icon name="x" size={14} /></button>}
          </span>))}
        </div>
        <form className="row" onSubmit={(e) => { e.preventDefault(); if (newAllowed.trim()) { saveAllowed([...allowed, newAllowed.trim()]); setNewAllowed(""); } }}>
          <input placeholder={L("App name exactly as on the iPhone, e.g. WhatsApp", "Tətbiqin iPhone-dakı dəqiq adı, məs. WhatsApp", "Название как на iPhone, напр. WhatsApp")} value={newAllowed} onChange={(e) => setNewAllowed(e.target.value)} />
          <button className="secondary"><Icon name="plus" size={16} /> {L("Add allowed app", "İcazəli tətbiq əlavə et", "Добавить приложение")}</button>
        </form>
      </div>

      <div className="card stack">
        <div className="row"><h2>{L("School web apps", "Məktəb veb tətbiqləri", "Школьные веб-приложения")}</h2>
          <Help>{L("Websites that open inside the TopGuard Edu app, in its Apps tab. They work even while the phone is in focus. Good for calculators, homework and class tools.",
            "TopGuard Edu tətbiqinin içində, Tətbiqlər bölməsində açılan saytlar. Telefon kilidli olanda belə işləyir. Kalkulyator, ev tapşırığı və dərs alətləri üçün uyğundur.",
            "Сайты, которые открываются внутри TopGuard Edu во вкладке «Приложения». Работают, даже когда телефон заблокирован. Подходят для калькуляторов, домашних заданий и учебных инструментов.")}</Help></div>
        <p className="muted">{L("These open inside TopGuard. Students don't need the real app on their phone.", "Bunlar TopGuard-ın içində açılır. Şagirdlərin telefonunda əsl tətbiq olmasına ehtiyac yoxdur.", "Они открываются внутри TopGuard. Настоящее приложение ученикам не нужно.")}</p>
        {apps && apps.length > 0 && (
          <div className="grid2">{apps.map((a) => (
            <div key={a.id} className="app-tile" style={{ opacity: a.enabled ? 1 : 0.5 }}>
              <div className="app-icon" style={{ background: a.color }}>{a.name.slice(0, 1)}</div>
              <div style={{ flex: 1, minWidth: 0 }}><b>{a.name}</b><div className="muted small" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.url}</div></div>
              <button className="ghost" onClick={() => toggle(a)}>{a.enabled ? L("Hide", "Gizlət", "Скрыть") : L("Show", "Göstər", "Показать")}</button>
              <button className="ghost" title={L("Remove", "Çıxar", "Убрать")} onClick={() => remove(a)}><Icon name="trash" size={16} /></button>
            </div>))}
          </div>)}
        {apps && apps.length === 0 && <div className="empty"><h3>{L("No web apps yet", "Hələ veb tətbiq yoxdur", "Веб-приложений пока нет")}</h3><p>{L("Pick a suggestion below or add your own.", "Aşağıdakı təkliflərdən seçin və ya özünüzünkünü əlavə edin.", "Выберите из предложенных ниже или добавьте своё.")}</p></div>}
        <div>
          <p className="small muted" style={{ marginBottom: 8 }}>{L("Quick add:", "Tez əlavə et:", "Быстро добавить:")}</p>
          <div className="row wrap">{SUGGESTIONS.filter((s) => !existing.has(s.url)).map((s) => (
            <button key={s.url} className="secondary" onClick={() => addApp(s.name, s.url, s.color)}><Icon name="plus" size={16} /> {s.name}</button>))}
          </div>
        </div>
        <form className="row wrap" onSubmit={(e) => { e.preventDefault(); addApp(name, url); }}>
          <input required placeholder={L("Name, e.g. Math homework", "Ad, məs. Riyaziyyat tapşırığı", "Название, напр. Домашка по математике")} value={name} onChange={(e) => setName(e.target.value)} style={{ flex: 1 }} />
          <input required placeholder="https://…" value={url} onChange={(e) => setUrl(e.target.value)} style={{ flex: 2 }} />
          <button><Icon name="plus" size={16} /> {L("Add web app", "Veb tətbiq əlavə et", "Добавить веб-приложение")}</button>
        </form>
      </div>
    </div>
  );
}
