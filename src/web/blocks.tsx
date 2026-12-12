/* Shared "Showroom" blocks used on several pages: inner-page top, functions grid, dashboard peek, comparison table, status list.
   Everything here states what TopGuard does today or says plainly that it is next or planned. Example data is labelled. */
import type { ReactNode } from "react";
import { Ico } from "../site/mocks";
import { useT } from "../site/i18n";
import { DayHeader } from "./day";

/** Inner-page top: drawn by the chosen look (see looks.tsx). */
export function PageTop({ title, lead, children, art, motif }: { title: ReactNode; lead: ReactNode; children?: ReactNode; art?: ReactNode; motif?: ReactNode }) {
  return <DayHeader title={title} lead={lead} actions={children} art={art} motif={motif} />;
}

export function Functions({ variant = "all" }: { variant?: "all" | "org" }) {
  const t = useT();
  const items: [string, string, string][] = [
    ["clock", t("Enforcement that runs itself", "Özü işləyən nəzarət", "Контроль, который работает сам"),
      t("Rules switch on from the timetable and the place. Nobody collects phones, unlocks pouches or watches the door.", "Qaydalar cədvələ və yerə görə özü işə düşür. Heç kim telefon yığmır, kisə açmır və qapını gözləmir.", "Правила включаются сами по расписанию и месту. Никто не собирает телефоны, не открывает чехлы и не стоит у двери.")],
    ["shield", t("Compliance you can see", "Görünən uyğunluq", "Видимое соблюдение"),
      t("A live list of phones that are locked, outside the zone or offline. Problems that last 15 minutes are recorded, and admins get a daily summary.", "Kilidli, zonadan kənar və ya oflayn telefonların canlı siyahısı. 15 dəqiqə davam edən problemlər qeydə alınır, adminlər gündəlik xülasə alır.", "Живой список телефонов: заблокированы, вне зоны или офлайн. Проблемы дольше 15 минут фиксируются, админы получают ежедневную сводку.")],
    ["check", t("Exceptions in one tap", "Bir toxunuşla istisnalar", "Исключения в одно касание"),
      t("Extra time, early leave and new phones are asked for in the app and approved by the right person.", "Əlavə vaxt, erkən çıxış və yeni telefonlar tətbiqdə istənilir və məsul şəxs tərəfindən təsdiqlənir.", "Дополнительное время, ранний уход и новые телефоны запрашиваются в приложении и подтверждаются ответственным.")],
    ["phone", t("Emergency access during locks", "Kilid zamanı təcili əlaqə", "Экстренная связь при блокировке"),
      t("Calls, messages to family and Emergency SOS stay open during every lock. The phone never leaves its owner.", "Zənglər, ailəyə mesajlar və təcili SOS hər kilid zamanı açıqdır. Telefon sahibindən ayrılmır.", "Звонки, сообщения семье и экстренный SOS открыты при любой блокировке. Телефон всегда у владельца.")],
    ["lock", t("Private by design", "Məxfilik əsasdan", "Приватность по умолчанию"),
      t("Apple's Screen Time keeps app choices private to the phone. The map shows the latest position only, with no history.", "Apple Screen Time tətbiq seçimlərini telefonda saxlayır. Xəritə yalnız son mövqeyi göstərir, tarixçə yoxdur.", "Экранное время Apple хранит выбор приложений на телефоне. Карта показывает только последнее местоположение, без истории.")],
    ["globe", t("Keeps working offline", "İnternetsiz də işləyir", "Работает без интернета"),
      t("Rules live on the phone, so a lock starts and ends on time even without a connection.", "Qaydalar telefonda saxlanır, ona görə kilid internetsiz də vaxtında başlayır və bitir.", "Правила хранятся на телефоне, поэтому блокировка начинается и заканчивается вовремя даже без связи.")],
  ];
  const list = variant === "org" ? items : items;
  return (
    <div className="sr-funcs">
      {list.map(([i, h, p]) => (
        <div key={h} className="sr-func"><span className="sr-func-ic"><Ico n={i} s={22} w={2.2} /></span><h3>{h}</h3><p>{p}</p></div>
      ))}
    </div>
  );
}

/** The school admin panel: a working demo in the Studio Night look (see SchoolDash.tsx). */
export { DashboardPeek } from "./SchoolDash";

type Mark = "yes" | "no" | "part";
/** TopGuard against the usual ways of keeping phones out of the way. General descriptions of each method, not of any one supplier. */
export function Compare() {
  const t = useT();
  const cols = [t("TopGuard", "TopGuard", "TopGuard"), t("Lockable pouches", "Kilidli kisələr", "Запирающиеся чехлы"), t("Phone lockers", "Telefon şkafları", "Шкафчики для телефонов"), t("Collect in a box", "Qutuya yığmaq", "Собрать в коробку"), t("Screen Time alone", "Yalnız Screen Time", "Только Экранное время")];
  const rows: [string, Mark[], string[]?][] = [
    [t("Phone stays with its owner", "Telefon sahibində qalır", "Телефон остаётся у владельца"), ["yes", "part", "no", "no", "yes"], ["", t("Sealed", "Bağlı", "Запечатан")]],
    [t("Can call or use SOS in an emergency", "Təcili halda zəng və SOS mümkündür", "Можно позвонить или вызвать SOS в экстренной ситуации"), ["yes", "no", "no", "no", "yes"]],
    [t("No staff needed to lock and unlock", "Kilidləmək və açmaq üçün işçi lazım deyil", "Не нужен персонал, чтобы запирать и открывать"), ["yes", "no", "no", "no", "yes"]],
    [t("Starts by place and timetable", "Yerə və cədvələ görə başlayır", "Включается по месту и расписанию"), ["yes", "no", "no", "no", "part"], ["", "", "", "", t("Time only", "Yalnız vaxt", "Только время")]],
    [t("Shows who is following the rule", "Qaydaya kimin əməl etdiyini göstərir", "Показывает, кто соблюдает правило"), ["yes", "no", "part", "part", "no"], ["", "", t("By hand", "Əllə", "Вручную"), t("By hand", "Əllə", "Вручную")]],
    [t("No hardware to buy, store or replace", "Alınacaq, saxlanacaq avadanlıq yoxdur", "Не нужно покупать и хранить оборудование"), ["yes", "no", "no", "yes", "yes"]],
    [t("One system for home, school and work", "Ev, məktəb və iş üçün bir sistem", "Одна система для дома, школы и работы"), ["yes", "no", "no", "no", "no"]],
  ];
  const label = (m: Mark) => m === "yes" ? t("Yes", "Bəli", "Да") : m === "no" ? t("No", "Xeyr", "Нет") : t("Partly", "Qismən", "Частично");
  return (
    <div className="sr-compare-wrap">
      <table className="sr-compare">
        <thead><tr><th scope="col"><span className="sr-vh">{t("What matters", "Nə vacibdir", "Что важно")}</span></th>{cols.map((c, i) => <th key={c} scope="col" className={i === 0 ? "us" : ""}>{c}</th>)}</tr></thead>
        <tbody>
          {rows.map(([q, marks, notes]) => (
            <tr key={q}><th scope="row">{q}</th>{marks.map((m, i) => (
              <td key={i} className={(i === 0 ? "us " : "") + m}>
                <span className="sr-mark"><Ico n={m === "yes" ? "check" : m === "no" ? "x" : "clock"} s={15} w={2.6} /></span>
                <span className="sr-mark-t">{notes?.[i] || label(m)}</span>
              </td>
            ))}</tr>
          ))}
        </tbody>
      </table>
      <p className="sr-note">{t("Based on how each method usually works, not on any one supplier. TopGuard for schools is available now.",
        "Hər üsulun adətən necə işlədiyinə əsaslanır, konkret təchizatçıya yox. Məktəblər üçün TopGuard artıq mövcuddur.",
        "На основе того, как обычно работает каждый способ, а не конкретного поставщика. TopGuard для школ уже доступен.")}</p>
    </div>
  );
}

export function StatusList() {
  const t = useT();
  const rows: [string, string, string][] = [
    [t("Family app on iPhone and Android", "iPhone və Android-də ailə tətbiqi", "Семейное приложение на iPhone и Android"), t("Available now", "İndi mövcuddur", "Уже доступно"), "#2FA86A"],
    [t("Server and notifications", "Server və bildirişlər", "Сервер и уведомления"), t("Live", "İşləyir", "Работает"), "#2FA86A"],
    [t("Education: schools and universities", "Təhsil: məktəblər və universitetlər", "Образование: школы и вузы"), t("Available now", "İndi mövcuddur", "Уже доступно"), "#2FA86A"],
    [t("Companies", "Şirkətlər", "Компании"), t("Coming soon", "Tezliklə", "Скоро"), "#B8B0A3"],
  ];
  return <ul className="sr-status">{rows.map(([a, b, c]) => <li key={a}><span>{a}</span><span className="sr-chip"><i style={{ background: c }} />{b}</span></li>)}</ul>;
}
