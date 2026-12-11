import { useSearchParams } from "react-router-dom";
import { L } from "../site/i18n";
import { useAsync } from "../lib/useAsync";
import { loadLive, STATE_LABEL, type LiveState, type LiveStudent } from "../lib/live";
import { useOrg } from "./SchoolLayout";
import { Avatar, FilterChips, LiveDot, Meter } from "../components/Live";

type Filter = "all" | "locked" | "outside" | "absent" | "app_off" | "attention";

const matches = (s: LiveStudent, f: Filter) =>
  f === "all" ? true
    : f === "locked" ? s.state === "locked"
    : f === "outside" ? s.state === "outside"
    : f === "absent" ? s.state === "absent"
    : f === "app_off" ? s.state === "app_off" || (s.state === "offline" && s.tone === "bad")
    : s.needsAttention;

/** Live class view: pick a class, filter by status, see every student's phone at a glance. Updates every 15 s. */
export function LiveClasses() {
  const org = useOrg();
  const [params, setParams] = useSearchParams();
  const classId = params.get("c") ?? "all";
  const filter = (params.get("f") as Filter) || "all";
  const set = (k: string, v: string) => { const p = new URLSearchParams(params); p.set("view", "live"); p.set(k, v); setParams(p, { replace: true }); };
  const { data, error } = useAsync(() => loadLive(org), [org.id], 15_000);

  const homerooms = data?.classes.filter((c) => c.kind === "homeroom") ?? [];
  const subjects = data?.classes.filter((c) => c.kind === "subject") ?? [];
  const current = data?.classes.find((c) => c.id === classId);
  const inClass = (data?.students ?? []).filter((s) => classId === "all" || s.classIds.includes(classId));
  const shown = inClass.filter((s) => matches(s, filter))
    .sort((a, b) => Number(b.needsAttention) - Number(a.needsAttention) || a.name.localeCompare(b.name));
  const count = (f: Filter) => inClass.filter((s) => matches(s, f)).length;
  const inZone = inClass.filter((s) => s.state === "locked" || s.state === "in_zone").length;

  const tone: Record<LiveState, string> = { locked: "ok", in_zone: "ok", outside: "bad", app_off: "bad", absent: "warn", offline: "warn", waiting: "warn", no_phone: "" };

  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="card stack">
        <div className="row wrap">
          <div>
            <h2 style={{ fontSize: 22 }}>{current ? L(`Class ${current.name}`, `${current.name} sinfi`, `Класс ${current.name}`) : L("Whole school", "Bütün məktəb", "Вся школа")}</h2>
            <p className="muted small" style={{ marginTop: 4 }}>
              {current?.leader ? `${current.kind === "homeroom" ? L("Class leader", "Sinif rəhbəri", "Классный руководитель") : current.subject ?? L("Teacher", "Müəllim", "Учитель")}: ${current.leader} · ` : ""}
              {L(`${inZone} of ${inClass.length} in the zone`, `${inClass.length} nəfərdən ${inZone} zonada`, `${inZone} из ${inClass.length} в зоне`)}{data && !data.inHours ? L(" · outside school hours", " · dərs saatlarından kənar", " · вне учебного времени") : ""}
            </p>
          </div>
          <span className="spacer" />
          <LiveDot />
        </div>
        <Meter value={inZone} total={inClass.length} tone={count("attention") ? "warn" : "ok"} />
        <div className="row wrap" style={{ gap: 8 }}>
          <select value={classId} onChange={(e) => set("c", e.target.value)} aria-label={L("Class", "Sinif", "Класс")}>
            <option value="all">{L("Whole school", "Bütün məktəb", "Вся школа")}</option>
            {homerooms.length > 0 && <optgroup label={L("Homerooms", "Siniflər", "Классы")}>{homerooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</optgroup>}
            {subjects.length > 0 && <optgroup label={L("Subject classes", "Fənn qrupları", "Предметные группы")}>{subjects.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</optgroup>}
          </select>
          <FilterChips<Filter> value={filter} onChange={(v) => set("f", v)} options={[
            { value: "all", label: L("All", "Hamısı", "Все"), count: inClass.length },
            { value: "attention", label: L("Needs attention", "Diqqət tələb edir", "Требует внимания"), count: count("attention"), tone: "bad" },
            { value: "locked", label: L("Locked", "Kilidli", "Заблокированы"), count: count("locked") },
            { value: "outside", label: L("Outside zone", "Zonadan kənar", "Вне зоны"), count: count("outside"), tone: "bad" },
            { value: "absent", label: L("Not seen", "Görünməyib", "Не появлялись"), count: count("absent"), tone: "warn" },
            { value: "app_off", label: L("App off / no signal", "Tətbiq sönülü / siqnal yoxdur", "Приложение выкл. / нет сигнала"), count: count("app_off"), tone: "bad" },
          ]} />
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {data && shown.length === 0 && <div className="card empty"><h3>{L("Nobody here", "Burada heç kim yoxdur", "Здесь никого нет")}</h3><p>{L("No students match this filter.", "Bu filtrə uyğun şagird yoxdur.", "Нет учеников по этому фильтру.")}</p></div>}
      <div className="student-cards">
        {shown.map((s) => (
          <div key={s.id} className={`student-card ${s.tone === "bad" ? "bad" : ""}`}>
            <div className="top">
              <Avatar initials={s.initials} tone={s.tone} />
              <div style={{ minWidth: 0 }}><b>{s.name}</b><span className="muted small">{[s.homeroom, s.device?.model ?? (s.device ? "iPhone" : null)].filter(Boolean).join(" · ") || s.email}</span></div>
            </div>
            <div><span className={`badge ${tone[s.state]}`}>{STATE_LABEL[s.state]}</span></div>
            <span className="muted small">{s.detail}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
