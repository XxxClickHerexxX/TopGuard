import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Mascot, type Mood } from "../components/Mascot";
import { Ico } from "../site/mocks";
import { useT } from "../site/i18n";
import "./mix.css";

/* The mix (EA 2026-12-12: "make the website look a mix of this and our version"). The tested site (admin-pro, 2026-12-11)
   stays the base; these blocks bring in the parts of the 2026-12-12 morning redesign (admin/src/web/kit.tsx): the
   always-open strip, the three steps with the lock's faces, the "Open, not spying" rows and the big footer wordmark.
   Styled with the tested site's own tokens (pro.css), see mix.css. */

function More({ to, children }: { to: string; children: ReactNode }) {
  return <Link to={to} className="mix-more">{children}<svg width="7" height="12" viewBox="0 0 6 10" aria-hidden="true"><path d="M1 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg></Link>;
}

/** Phone, Messages, SOS: always open. */
export function MixAlwaysOpen() {
  const t = useT();
  const items: [string, string, ReactNode, ReactNode][] = [
    ["phone", "#30C759", t("Phone", "Telefon", "Телефон"), t("Calls come in and go out during every lock.", "Zənglər hər kilid zamanı gəlir və gedir.", "Звонки проходят при любой блокировке.")],
    ["chat", "#0A84FF", t("Messages", "Mesajlar", "Сообщения"), t("Family messages stay open, so nobody is cut off.", "Ailə mesajları açıq qalır, heç kim əlaqəsiz qalmır.", "Сообщения семье открыты, никто не остаётся без связи.")],
    ["shield", "#FF3B30", "SOS", t("Emergency SOS always works, on every phone.", "Təcili SOS hər telefonda həmişə işləyir.", "Экстренный SOS всегда работает на каждом телефоне.")],
  ];
  return (
    <section className="pr-sec mix-open-sec" aria-label={t("Always open", "Həmişə açıq", "Всегда открыто")}>
      <div className="mx-wrap">
        <div className="mix-open">
          {items.map(([i, c, n, d]) => <div key={i}><span className="ic" style={{ background: c }}><Ico n={i} s={30} w={2.2} /></span><b>{n}</b><span>{d}</span></div>)}
        </div>
      </div>
    </section>
  );
}

/** Three steps, each marked with the lock's face for that state. */
export function MixSteps() {
  const t = useT();
  const steps: [Mood, string, string, string][] = [
    ["supervised", t("Set", "Qurulur", "Настройка"), t("Make a rule", "Qayda yaradın", "Создайте правило"),
      t("Dinner, Homework or Bedtime: pick the days, the times and who it's for. Add a place if you like, from 50 m to 2 km.",
        "Şam yeməyi, Dərs və ya Yuxu: günləri, saatları və kimin üçün olduğunu seçin. İstəsəniz 50 m-dən 2 km-ə qədər yer əlavə edin.",
        "Ужин, уроки или сон: выберите дни, время и для кого. При желании добавьте место от 50 м до 2 км.")],
    ["blocked", t("Resting", "Dincəlir", "Отдыхает"), t("Phones rest on time", "Telefonlar vaxtında dincəlir", "Телефоны отдыхают вовремя"),
      t("Distracting apps pause. The Lock Screen and Dynamic Island count down to the end, and apps open again on time.",
        "Yayındıran tətbiqlər dayanır. Kilid ekranı və Dynamic Island sona qədər geri sayır, tətbiqlər vaxtında yenidən açılır.",
        "Отвлекающие приложения на паузе. Экран блокировки и Dynamic Island ведут обратный отсчёт, и приложения открываются вовремя.")],
    ["open", t("Open", "Açıq", "Открыто"), t("Kids can ask", "Uşaqlar istəyə bilər", "Дети могут попросить"),
      t("A child asks for more time with a reason. A parent says yes or not now from the Inbox, and the phone follows.",
        "Uşaq səbəb yazıb əlavə vaxt istəyir. Valideyn Gələnlərdən «bəli» və ya «indi yox» deyir, telefon da buna əməl edir.",
        "Ребёнок просит ещё времени и пишет причину. Родитель отвечает «да» или «не сейчас» во входящих, и телефон слушается.")],
  ];
  return (
    <section className="pr-sec" id="how">
      <div className="mx-wrap">
        <h2 className="pr-h2 center">{t("Set it once. It runs every day.", "Bir dəfə qurun. Hər gün işləyir.", "Настройте один раз. Работает каждый день.")}</h2>
        <p className="mix-center"><More to="/how-it-works">{t("How it works", "Necə işləyir", "Как это работает")}</More></p>
        <ol className="mix-steps">
          {steps.map(([mood, state, h, p], n) => (
            <li key={h}>
              <div className="mix-mood"><Mascot mood={mood} size={36} lively={false} />{state}</div>
              <span className="big">{n + 1}</span>
              <h3>{h}</h3>
              <p>{p}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Privacy promises as a plain spec list. */
export function MixPrivacy() {
  const t = useT();
  const rows: [string, string][] = [
    [t("Latest position only", "Yalnız son mövqe", "Только последнее место"), t("The family map shows where each phone is now. There is no location history.", "Ailə xəritəsi hər telefonun indi harada olduğunu göstərir. Yer tarixçəsi yoxdur.", "Семейная карта показывает, где телефон сейчас. Истории перемещений нет.")],
    [t("Only your family sees it", "Yalnız ailəniz görür", "Видит только ваша семья"), t("The map, the chat and the Inbox are shared with your family and nobody else.", "Xəritə, çat və Gələnlər yalnız ailənizlə paylaşılır.", "Карта, чат и входящие видны только вашей семье.")],
    [t("Every lock ends", "Hər kilid bitir", "Каждая блокировка заканчивается"), t("Children always see when apps open again: on the Lock Screen, in the Dynamic Island and in the app.", "Uşaqlar tətbiqlərin nə vaxt açılacağını həmişə görür: kilid ekranında, Dynamic Island-da və tətbiqdə.", "Дети всегда видят, когда приложения откроются: на экране блокировки, в Dynamic Island и в приложении.")],
    [t("You hear if it's removed", "Silinsə xəbər tutursunuz", "Вы узнаете, если его удалят"), t("Parents get a notification if the app is removed or a phone goes quiet for a day.", "Tətbiq silinsə və ya telefon bir gün susarsa, valideynlər bildiriş alır.", "Родители получат уведомление, если приложение удалят или телефон молчит сутки.")],
  ];
  return (
    <section className="pr-sec" id="privacy">
      <div className="mx-wrap">
        <h2 className="pr-h2 center">{t("Open, not spying.", "Açıq, casusluq yox.", "Открыто, без слежки.")}</h2>
        <p className="pr-sub mix-center mix-sub">{t("Kids ask, parents decide, and every lock has a visible end.", "Uşaqlar istəyir, valideynlər qərar verir, hər kilidin görünən sonu var.", "Дети просят, родители решают, и у каждой блокировки виден конец.")}</p>
        <p className="mix-center"><More to="/security">{t("Security and privacy", "Təhlükəsizlik və məxfilik", "Безопасность и конфиденциальность")}</More></p>
        <ul className="mix-rows">{rows.map(([a, b]) => <li key={a}><span className="t">{a}</span><span className="d">{b}</span></li>)}</ul>
      </div>
    </section>
  );
}
