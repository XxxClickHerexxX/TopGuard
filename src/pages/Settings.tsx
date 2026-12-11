import { useState } from "react";
import { L } from "../site/i18n";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/auth";
import { GeofenceMap, type Geofence } from "../components/GeofenceMap";
import { hhmm } from "../lib/format";
import { useOrg } from "./SchoolLayout";
import { PageHeader } from "../components/Help";
import { syncPhones } from "../lib/phones";

export function Settings() {
  const org = useOrg();
  const { profile } = useAuth();
  const isOwner = profile?.role === "platform_owner";
  const [fence, setFence] = useState<Geofence | null>(org.geofence_lat != null && org.geofence_lng != null
    ? { lat: org.geofence_lat, lng: org.geofence_lng, radius: org.geofence_radius_m ?? 250 } : null);
  const [useStart, setUseStart] = useState(org.daily_check_time == null);
  const [checkTime, setCheckTime] = useState(hhmm(org.daily_check_time) || "07:30");
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});

  async function save() {
    setMsg({});
    const { error } = await supabase.from("organizations").update({
      geofence_radius_m: fence?.radius ?? org.geofence_radius_m,
      daily_check_time: useStart ? null : checkTime,
    }).eq("id", org.id);
    if (error) setMsg({ error: error.message }); else { setMsg({ ok: L("Saved. Phones update right away.", "Yadda saxlanıldı. Telefonlar dərhal yenilənir.", "Сохранено. Телефоны обновятся сразу.") }); org.refresh(); syncPhones(org.id, "settings"); }
  }

  return (
    <div>
      <PageHeader title={L("School area & settings", "Məktəb ərazisi və ayarlar", "Территория школы и настройки")} subtitle={L("Where the phone locks, and when the daily app check runs.", "Telefonun harada kilidləndiyi və gündəlik tətbiq yoxlamasının nə vaxt keçdiyi.", "Где телефон блокируется и когда проходит ежедневная проверка.")} />
      <div className="card stack">
        <h3>{L("School area", "Məktəb ərazisi", "Территория школы")}</h3>
        {fence ? <GeofenceMap value={fence} onChange={setFence} canMove={false} /> : <p className="muted">{L("The school area has not been placed yet.", "Məktəb ərazisi hələ təyin olunmayıb.", "Территория школы ещё не отмечена.")}{isOwner && L(" Use Setup on the Schools page.", " Məktəblər səhifəsində Ayarlar düyməsindən istifadə edin.", " Используйте «Настройка» на странице школ.")}</p>}
      </div>
      <div className="card stack" style={{ marginTop: 16 }}>
        <h3>{L("Daily app check", "Gündəlik tətbiq yoxlaması", "Ежедневная проверка приложения")}</h3>
        <p className="muted">{L(`On school days, every approved phone is checked once. Phones that don't answer within ${org.daily_check_window_minutes} minutes get a violation and the student is emailed.`,
          `Dərs günlərində hər təsdiqlənmiş telefon bir dəfə yoxlanılır. ${org.daily_check_window_minutes} dəqiqə ərzində cavab verməyən telefona pozuntu yazılır və şagirdə e-poçt göndərilir.`,
          `В учебные дни каждый одобренный телефон проверяется один раз. Если телефон не ответил за ${org.daily_check_window_minutes} мин, фиксируется нарушение и ученику приходит письмо.`)}</p>
        <label className="check"><input type="radio" checked={useStart} onChange={() => setUseStart(true)} />{L("At the start of each school day (from the schedule)", "Hər dərs gününün əvvəlində (cədvələ görə)", "В начале каждого учебного дня (по расписанию)")}</label>
        <label className="check"><input type="radio" checked={!useStart} onChange={() => setUseStart(false)} />{L("At a fixed time:", "Müəyyən vaxtda:", "В определённое время:")}
          <input type="time" value={checkTime} disabled={useStart} onChange={(e) => setCheckTime(e.target.value)} /> ({org.timezone})</label>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <h3>{L("Rules (set by TopGuard)", "Qaydalar (TopGuard tərəfindən)", "Правила (задаёт TopGuard)")}</h3>
        <p>{L(<>Grace period before a violation: <strong>{org.grace_minutes} minutes</strong> (leaving school, Screen Time off). Daily check answer window: <strong>{org.daily_check_window_minutes} minutes</strong>.</>,
          <>Pozuntudan əvvəl güzəşt müddəti: <strong>{org.grace_minutes} dəqiqə</strong> (məktəbi tərk etmək, Ekran vaxtını söndürmək). Gündəlik yoxlamaya cavab müddəti: <strong>{org.daily_check_window_minutes} dəqiqə</strong>.</>,
          <>Время до нарушения: <strong>{org.grace_minutes} мин</strong> (уход из школы, выключение Экранного времени). Время на ответ при ежедневной проверке: <strong>{org.daily_check_window_minutes} мин</strong>.</>)}</p>
      </div>
      <div style={{ marginTop: 16 }}><button onClick={save}>{L("Save settings", "Ayarları saxla", "Сохранить настройки")}</button></div>
      {msg.ok && <p className="ok">{msg.ok}</p>}
      {msg.error && <p className="error">{msg.error}</p>}
    </div>
  );
}
