import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Mascot, MoodChip, type Mood } from "../components/Mascot";
import { Ico } from "../site/mocks";
import { useT } from "../site/i18n";

/* Website pieces in the concept brand book look (2026-12-09): cream page, graphite type in Nunito, one red button,
   peach panels, and the lock mascot whose four faces tell a phone's status. Example family and example data. */

/** Counts down to a fixed point a little ahead (a still number with reduced motion). Once a minute is enough here:
 *  the hero shows minutes and seconds, so it ticks each second only while it is on screen. */
function useCountdown(startSeconds: number) {
  const [left, setLeft] = useState(startSeconds);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.webdriver) return;
    const id = window.setInterval(() => setLeft((s) => (s <= 1 ? startSeconds : s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [startSeconds]);
  const m = Math.floor(left / 60), s = left % 60;
  return { text: `${m}:${String(s).padStart(2, "0")}`, part: 1 - left / 3600 };
}

/** The child's Home in the new app look, drawn in HTML (no screenshot). */
export function ChildPhone() {
  const t = useT();
  const c = useCountdown(42 * 60 + 15);
  return (
    <div className="mz-phone" role="img" aria-label={t("Example: Aysel's iPhone during homework time, locked for 42 more minutes",
      "Nümunə: Ayselin iPhone-u dərs vaxtı, daha 42 dəqiqə kilidlidir", "Пример: iPhone Айсель во время уроков, заблокирован ещё 42 минуты")}>
      <div className="mz-notch" />
      <div className="mz-status"><b>9:41</b><span /></div>
      <div className="mz-hi"><i>A</i><div><small>{t("Hi, Aysel", "Salam, Aysel", "Привет, Айсель")}</small><b>{t("Homework time", "Dərs vaxtı", "Время уроков")}</b></div></div>
      <div className="mz-lockcard">
        <Mascot mood="blocked" size={88} />
        <strong className="mz-clock">{c.text}</strong>
        <small>{t("until 18:00 · then free time", "18:00-dək · sonra boş vaxt", "до 18:00 · потом свободное время")}</small>
        <span className="mz-bar"><i style={{ width: `${Math.round(c.part * 100)}%` }} /></span>
      </div>
      <div className="mz-row">
        <span className="mz-b red">{t("Ask for time", "Vaxt istə", "Попросить время")}</span>
        <span className="mz-b">{t("Message", "Mesaj", "Сообщение")}</span>
      </div>
      <small className="mz-eyebrow">{t("Open during locks", "Kilid zamanı açıq", "Открыто при блокировке")}</small>
      <div className="mz-apps">
        <span><i className="g"><Ico n="phone" s={14} w={2.4} /></i>{t("Phone", "Telefon", "Телефон")}</span>
        <span><i className="g"><Ico n="chat" s={14} w={2.4} /></i>{t("Messages", "Mesajlar", "Сообщения")}</span>
        <span><i className="k"><Ico n="map" s={14} w={2.4} /></i>{t("Maps", "Xəritə", "Карты")}</span>
        <span><i className="r"><Ico n="book" s={14} w={2.4} /></i>{t("Books", "Kitablar", "Книги")}</span>
      </div>
      <div className="mz-tabs" aria-hidden="true"><b /><i /><i /><i /><i /><i /></div>
    </div>
  );
}

function Float({ mood, name, line, className }: { mood: Mood; name: string; line: string; className: string }) {
  return (
    <div className={"mz-float " + className}>
      <Mascot mood={mood} size={40} />
      <span><b>{name}</b><small>{line}</small></span>
    </div>
  );
}

export function MascotHero() {
  const t = useT();
  return (
    <section className="mz-hero">
      <div className="mx-wrap mz-hero-in">
        <div className="mz-copy">
          <span className="mz-chip">{t("For families", "Ailələr üçün", "Для семей")}</span>
          <h1>{t("Lock from afar.", "Uzaqdan kilidləyin.", "Блокируйте издалека.")}<br />{t("Stay close.", "Yaxın qalın.", "Будьте рядом.")}</h1>
          <p className="mz-lead">{t(
            "TopGuard locks your children's phones at homework, dinner and bedtime, from wherever you are. They can still call you and ask for more time.",
            "TopGuard harada olmağınızdan asılı olmayaraq uşaqlarınızın telefonlarını dərs, şam yeməyi və yuxu vaxtı kilidləyir. Onlar sizə həmişə zəng edə və əlavə vaxt istəyə bilərlər.",
            "TopGuard блокирует телефоны ваших детей во время уроков, ужина и сна, где бы вы ни были. Они всегда могут позвонить вам и попросить ещё времени.")}</p>
          <div className="mz-actions">
            <a href="#invite" className="mz-btn">{t("Ask for a family invite", "Ailə dəvəti istə", "Приглашение для семьи")}</a>
            <Link to="/how-it-works" className="mz-btn white">{t("How it works", "Necə işləyir", "Как это работает")}</Link>
          </div>
          <p className="mz-note">{t("iPhone now, in testing. Android coming soon.", "Hazırda iPhone, sınaq mərhələsində. Android tezliklə.", "Сейчас iPhone, в тестировании. Android скоро.")}</p>
        </div>
        <div className="mz-stage">
          <i className="mz-sun" aria-hidden="true" />
          <ChildPhone />
          <Float mood="open" className="a" name={t("Aysel's iPad", "Ayselin iPad-i", "iPad Айсель")} line={t("Open · free time", "Açıq · boş vaxt", "Открыт · свободное время")} />
          <Float mood="blocked" className="b" name={t("Murad's iPhone", "Muradın iPhone-u", "iPhone Мурада")} line={t("Blocked · Homework", "Bağlı · Dərs", "Заблокирован · Уроки")} />
        </div>
      </div>
    </section>
  );
}

export function FourFaces() {
  const t = useT();
  const faces: { mood: Mood; word: string; text: string }[] = [
    { mood: "blocked", word: t("Blocked", "Bağlı", "Заблокирован"),
      text: t("A rule or a parent locked the phone. Apps rest until the time shown.", "Qayda və ya valideyn telefonu kilidləyib. Tətbiqlər göstərilən vaxta qədər dincəlir.", "Правило или родитель заблокировали телефон. Приложения отдыхают до указанного времени.") },
    { mood: "open", word: t("Open", "Açıq", "Открыт"),
      text: t("Free time, or you unlocked it. Everything works.", "Boş vaxtdır və ya siz kilidi açmısınız. Hər şey işləyir.", "Свободное время или вы сняли блокировку. Всё работает.") },
    { mood: "supervised", word: t("Supervised", "Nəzarətdə", "Под присмотром"),
      text: t("Rules are set and nothing is locked right now.", "Qaydalar qurulub, hazırda heç nə kilidli deyil.", "Правила заданы, сейчас ничего не заблокировано.") },
    { mood: "offline", word: t("Offline", "Oflayn", "Не в сети"),
      text: t("No check-in for a while: the phone is off or out of signal. Rules keep running on it.", "Bir müddətdir xəbər yoxdur: telefon sönülüdür və ya şəbəkədən kənardadır. Qaydalar onda işləməyə davam edir.", "Давно нет связи: телефон выключен или вне сети. Правила на нём продолжают работать.") },
  ];
  return (
    <section className="mz-sec white" id="faces">
      <div className="mx-wrap">
        <h2 className="mz-h2 center">{t("Four faces. You know at a glance.", "Dörd sifət. bilirsiniz.", "Четыре лица. Вы в курсе.")}</h2>
        <p className="mz-sub center">{t("The lock in our logo shows each phone's status, in the app, on the Lock Screen and in the Dynamic Island.",
          "Loqomuzdakı kilid hər telefonun vəziyyətini göstərir: tətbiqdə, kilid ekranında və Dynamic Island-da.",
          "Замок из нашего логотипа показывает состояние каждого телефона: в приложении, на экране блокировки и в Dynamic Island.")}</p>
        <div className="mz-faces">
          {faces.map((f) => (
            <div key={f.mood} className="mz-face" data-mood={f.mood}>
              <Mascot mood={f.mood} size={112} label={f.word} />
              <MoodChip mood={f.mood}>{f.word}</MoodChip>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** "Watch it work": one mascot that walks through the evening, face by face (a click moves it on). */
export function EveningStrip() {
  const t = useT();
  const steps: { mood: Mood; time: string; title: string }[] = [
    { mood: "open", time: "15:00", title: t("Home from school: free time", "Məktəbdən evə: boş vaxt", "Домой из школы: свободное время") },
    { mood: "blocked", time: "16:00", title: t("Homework: apps rest", "Dərs: tətbiqlər dincəlir", "Уроки: приложения отдыхают") },
    { mood: "open", time: "18:00", title: t("Done: open again, on time", "Bitdi: vaxtında yenidən açıq", "Готово: снова открыто, вовремя") },
    { mood: "blocked", time: "21:30", title: t("Bedtime: the phone sleeps too", "Yuxu vaxtı: telefon da yatır", "Сон: телефон тоже спит") },
  ];
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.webdriver) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % steps.length), 3200);
    return () => window.clearInterval(id);
  }, [steps.length]);
  const s = steps[i];
  return (
    <section className="mz-sec" id="evening">
      <div className="mx-wrap mz-evening">
        <button type="button" className="mz-evening-art" onClick={() => setI((n) => (n + 1) % steps.length)}
          aria-label={t("Next moment of the evening", "Axşamın növbəti anı", "Следующий момент вечера")}>
          <Mascot mood={s.mood} size={190} />
        </button>
        <div>
          <h2 className="mz-h2">{t("Rules run on time, by themselves.", "Qaydalar vaxtında, özü işləyir.", "Правила работают сами, вовремя.")}</h2>
          <p className="mz-sub">{t("Pick the days, the hours and the people once. Every lock shows when it ends.",
            "Günləri, saatları və insanları bir dəfə seçin. Hər kilid nə vaxt bitdiyini göstərir.",
            "Один раз выберите дни, часы и людей. Каждая блокировка показывает, когда закончится.")}</p>
          <ol className="mz-timeline" aria-live="polite">
            {steps.map((x, n) => (
              <li key={n} className={n === i ? "on" : ""}><button type="button" onClick={() => setI(n)}>
                <time>{x.time}</time><span>{x.title}</span><MoodChip mood={x.mood}>{x.mood === "open" ? t("Open", "Açıq", "Открыт") : t("Blocked", "Bağlı", "Заблокирован")}</MoodChip>
              </button></li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function SetupSteps() {
  const t = useT();
  const steps: [string, string, string][] = [
    ["users", t("Create your family", "Ailənizi yaradın", "Создайте семью"), t("A parent installs TopGuard and makes a family. A second parent joins with a QR code.", "Valideyn TopGuard-ı quraşdırır və ailə yaradır. İkinci valideyn QR kodla qoşulur.", "Родитель устанавливает TopGuard и создаёт семью. Второй родитель присоединяется по QR-коду.")],
    ["device", t("Add the children's phones", "Uşaqların telefonlarını əlavə edin", "Добавьте телефоны детей"), t("Scan the code on each child's iPhone and allow Screen Time. No account for children.", "Hər uşağın iPhone-unda kodu skan edin və Screen Time-a icazə verin. Uşaqlar üçün hesab lazım deyil.", "Отсканируйте код на iPhone каждого ребёнка и разрешите Экранное время. Детям аккаунт не нужен.")],
    ["clock", t("Set the rules", "Qaydaları qurun", "Задайте правила"), t("Homework, dinner, bedtime and places. Start from a template or make your own.", "Dərs, şam yeməyi, yuxu və yerlər. Şablondan başlayın və ya özünüz qurun.", "Уроки, ужин, сон и места. Начните с шаблона или создайте своё.")],
    ["sun", t("Live with it, calmly", "Rahat yaşayın", "Живите спокойно"), t("Phones lock and open on time. Children ask for more time; you answer from a notification.", "Telefonlar vaxtında kilidlənir və açılır. Uşaqlar vaxt istəyir, siz bildirişdən cavab verirsiniz.", "Телефоны блокируются и открываются вовремя. Дети просят время, вы отвечаете из уведомления.")],
  ];
  return (
    <section className="mz-sec white" id="steps">
      <div className="mx-wrap">
        <span className="mz-chip">{t("How it works", "Necə işləyir", "Как это работает")}</span>
        <h2 className="mz-h2">{t("Set it up once.", "Bir dəfə qurun.", "Настройте один раз.")}<br />{t("It runs every day.", "Hər gün işləyir.", "Работает каждый день.")}</h2>
        <ol className="mz-steps">
          {steps.map(([ic, h, p], n) => (
            <li key={h}><span className="mz-tile"><Ico n={ic} s={20} w={2.2} /></span><b className="mz-num">{n + 1}</b><h3>{h}</h3><p>{p}</p></li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function PeachBand({ children }: { children?: ReactNode }) {
  const t = useT();
  return (
    <section className="mz-sec">
      <div className="mx-wrap">
        <div className="mz-band">
          <Mascot mood="blocked" size={120} />
          <div>
            <h2>{t("The lock protects. It doesn't frighten.", "Kilid qoruyur. Qorxutmur.", "Замок защищает. Он не пугает.")}</h2>
            <p>{t("When an app is locked, your child sees a calm screen with a smiling lock, the time it opens and one button to ask for more. No alarms, no shame.",
              "Tətbiq kilidli olanda uşağınız gülümsəyən kilidli sakit ekran, açılma vaxtı və əlavə vaxt istəmək üçün bir düymə görür. Həyəcan siqnalı yox, utanc yox.",
              "Когда приложение заблокировано, ребёнок видит спокойный экран с улыбающимся замком, время открытия и одну кнопку, чтобы попросить ещё. Без тревог и стыда.")}</p>
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
