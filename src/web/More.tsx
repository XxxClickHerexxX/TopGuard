import { Link } from "react-router-dom";
import { TopDesignLogo } from "../components/Logo";
import { FamilyTimeWindow, Ico, PersonalScreen } from "../site/mocks";
import { AppShot } from "./pro";
import { useLang, useT } from "../site/i18n";
import { ContactForm, Faq, Fk, GetApp, MxLayout, StoreButtons } from "./Layout";
import { LockedHome } from "./screens";
import { Compare, PageTop, StatusList } from "./blocks";
import "./showroom.css";

/* New pages for the "Showroom" site structure (2026-12-05): How it works, Security, Resources, About.
   Facts only from PRODUCT.md "Evidence on Hand" and the project changelog. Example data is labelled. */

function Sec({ id, title, sub, children, tone, center }: { id?: string; title: string; sub?: string; children?: React.ReactNode; tone?: "stone" | "dark"; center?: boolean }) {
  return (
    <section id={id} className={"sr-sec" + (tone ? " " + tone : "")}>
      <div className={"mx-wrap" + (center ? " center" : "")}>
        <h2 className={"sr-h2" + (center ? " center" : "")}>{title}</h2>
        {sub && <p className="sr-sub">{sub}</p>}
        {children}
      </div>
    </section>
  );
}

/* ---------------- How it works ---------------- */
/* 2026-12-11 (EA "look better for consumers"): family-first. Real app screens in the hero and in each step,
   family words instead of school words, the school panel demo moved to Education, closing download band. */
export function MxHow() {
  const t = useT();
  const { lang } = useLang();
  const gets: [string, string, string][] = [
    ["clock", t("Runs on time by itself", "Vaxtında özü işləyir", "Работает вовремя само"),
      t("Dinner, homework and bedtime start and end on their own. Nobody has to take a phone away.", "Şam yeməyi, dərs və yuxu vaxtı özü başlayır və bitir. Heç kim telefonu əlindən almalı deyil.", "Ужин, уроки и сон начинаются и заканчиваются сами. Никому не нужно отбирать телефон.")],
    ["phone", t("Calls and SOS always work", "Zənglər və SOS həmişə işləyir", "Звонки и SOS работают всегда"),
      t("Phone calls, messages to family and Emergency SOS stay open during every lock.", "Telefon zəngləri, ailəyə mesajlar və təcili SOS hər kilid zamanı açıq qalır.", "Звонки, сообщения семье и экстренный SOS открыты при любой блокировке.")],
    ["check", t("Ask instead of sneak", "Gizlətmək yox, istəmək", "Просить, а не хитрить"),
      t("Children ask for more time with a reason. A parent answers in one tap.", "Uşaqlar səbəb yazaraq əlavə vaxt istəyir. Valideyn bir toxunuşla cavab verir.", "Дети просят больше времени и пишут причину. Родитель отвечает одним касанием.")],
    ["users", t("Two parents, one family", "İki valideyn, bir ailə", "Два родителя, одна семья"),
      t("Both parents run the family together, and grandparents can join too.", "Hər iki valideyn ailəni birlikdə idarə edir, nənə və babalar da qoşula bilər.", "Оба родителя ведут семью вместе, бабушки и дедушки тоже могут присоединиться.")],
    ["pin", t("Where everyone is, nothing more", "Hamı haradadır, artıq heç nə", "Где все сейчас, и ничего больше"),
      t("The family map shows the latest position only. No history is kept.", "Ailə xəritəsi yalnız son mövqeyi göstərir. Tarixçə saxlanmır.", "Карта семьи показывает только последнее местоположение. История не хранится.")],
    ["globe", t("Works without internet", "İnternetsiz də işləyir", "Работает без интернета"),
      t("Rules live on the phone, so a lock starts and ends on time even offline.", "Qaydalar telefonda saxlanır, ona görə kilid internetsiz də vaxtında başlayır və bitir.", "Правила хранятся на телефоне, поэтому блокировка начинается и заканчивается вовремя даже без связи.")],
  ];
  return (
    <MxLayout>
      <div className="sr">
        <PageTop
          title={t("How TopGuard works.", "TopGuard necə işləyir.", "Как работает TopGuard.")}
          lead={t("Set a rule once. Every phone in it follows on its own, shows when the lock ends, and keeps calls and SOS open.", "Qaydanı bir dəfə qurun. Ona daxil olan hər telefon özü əməl edir, kilidin sonunu göstərir, zəngləri və SOS-u açıq saxlayır.", "Задайте правило один раз. Каждый телефон в нём выполняет его сам, показывает конец блокировки и оставляет звонки и SOS.")}
          art={[
            <AppShot key="p" src="parent-family" alt={t("A parent's TopGuard: the family at a glance", "Valideynin TopGuard-ı: ailə bir baxışda", "TopGuard у родителя: вся семья с одного взгляда")} />,
            <AppShot key="c" src="child-home" alt={t("A child's phone resting until dinner ends", "Şam yeməyi bitənə qədər dincələn uşaq telefonu", "Телефон ребёнка отдыхает до конца ужина")} />,
          ]}
        >
          <a href="#steps" className="sr-btn">{t("See the three steps", "Üç addıma baxın", "Три шага")}</a>
          <Link to="/#download" className="sr-btn line">{t("Download the app", "Tətbiqi yükləyin", "Скачать приложение")}</Link>
        </PageTop>

        <Sec id="steps" title={t("Three steps. Then it runs itself.", "Üç addım. Sonra özü işləyir.", "Три шага. Дальше всё само.")}>
          <ol className="sr-tiles hw-steps">
            <li className="sr-tile"><b className="hw-n">1</b><h3>{t("Make a rule", "Qayda yaradın", "Создайте правило")}</h3><p>{t("Dinner, homework or bedtime: pick the days, the hours and who it is for.", "Şam yeməyi, dərs və ya yuxu vaxtı: günləri, saatları və kim üçün olduğunu seçin.", "Ужин, уроки или сон: выберите дни, часы и для кого.")}</p>
              <div className="sr-peek"><Fk><AppShot src="parent-rules" alt={t("The family's rules in the app", "Tətbiqdə ailə qaydaları", "Правила семьи в приложении")} /></Fk></div></li>
            <li className="sr-tile"><b className="hw-n">2</b><h3>{t("Phones follow it", "Telefonlar əməl edir", "Телефоны выполняют")}</h3><p>{t("Distracting apps pause on time. The end time shows on the Lock Screen and in the Dynamic Island.", "Yayındıran tətbiqlər vaxtında dayanır. Bitmə vaxtı kilid ekranında və Dynamic Island-da görünür.", "Отвлекающие приложения встают на паузу вовремя. Время окончания видно на экране блокировки и в Dynamic Island.")}</p>
              <div className="hw-lock" role="img" aria-label={t("The countdown on the Lock Screen and in the Dynamic Island", "Kilid ekranında və Dynamic Island-da geri sayım", "Обратный отсчёт на экране блокировки и в Dynamic Island")}>
                <img className="hw-isl" src={`/app/shots/${lang}/island.webp`} alt="" decoding="async" />
                <img className="hw-live" src={`/app/shots/${lang}/live-card.webp`} alt="" decoding="async" />
              </div></li>
            <li className="sr-tile"><b className="hw-n">3</b><h3>{t("Ask and answer", "İstə və cavab ver", "Попросить и ответить")}</h3><p>{t("Need more time? Children ask in the app. A parent answers in one tap.", "Əlavə vaxt lazımdır? Uşaq tətbiqdə istəyir. Valideyn bir toxunuşla cavab verir.", "Нужно больше времени? Ребёнок просит в приложении. Родитель отвечает одним касанием.")}</p>
              <div className="sr-peek"><Fk><AppShot src="child-ask" alt={t("A child asking for more time", "Əlavə vaxt istəyən uşaq", "Ребёнок просит больше времени")} /></Fk></div></li>
          </ol>
        </Sec>

        <Sec title={t("What your family gets.", "Ailəniz nə əldə edir.", "Что получает ваша семья.")} tone="stone">
          <ul className="hw-gets">{gets.map(([i, h, p]) => <li key={h}><Ico n={i} s={22} w={2.2} /><h3>{h}</h3><p>{p}</p></li>)}</ul>
        </Sec>

        <Sec title={t("Every screen, from the app.", "Tətbiqdən hər ekran.", "Каждый экран — из приложения.")} sub={t("Example family and example data.", "Nümunə ailə və nümunə məlumatlar.", "Пример семьи и пример данных.")}>
          <div className="sr-tiles">
            <article className="sr-tile"><h3>{t("Family time", "Ailə vaxtı", "Семейное время")}</h3><p>{t("One tap rests every phone in the family.", "Bir toxunuşla ailədəki bütün telefonlar dincəlir.", "Одно касание — и все телефоны семьи отдыхают.")}</p><div className="sr-peek"><Fk><FamilyTimeWindow /></Fk></div></article>
            <article className="sr-tile"><h3>{t("Family map", "Ailə xəritəsi", "Семейная карта")}</h3><p>{t("Latest position only. No history is kept.", "Yalnız son mövqe. Tarixçə saxlanmır.", "Только последнее местоположение. История не хранится.")}</p><div className="sr-peek"><Fk><AppShot src="parent-map" alt={t("The family map in TopGuard", "TopGuard-da ailə xəritəsi", "Карта семьи в TopGuard")} /></Fk></div></article>
            <article className="sr-tile"><h3>{t("Inbox", "Gələnlər", "Входящие")}</h3><p>{t("Every request and answer, in one list.", "Bütün sorğular və cavablar bir siyahıda.", "Все запросы и ответы в одном списке.")}</p><div className="sr-peek"><Fk><AppShot src="parent-inbox" alt={t("The parent's Inbox in TopGuard", "TopGuard-da valideynin Gələnlər bölməsi", "«Входящие» родителя в TopGuard")} /></Fk></div></article>
            <article className="sr-tile"><h3>{t("Family chat", "Ailə çatı", "Семейный чат")}</h3><p>{t("Messages stay open during locks.", "Mesajlar kilid zamanı açıq qalır.", "Сообщения доступны при блокировке.")}</p><div className="sr-peek"><Fk><AppShot src="parent-chat" alt={t("The family chat in TopGuard", "TopGuard-da ailə çatı", "Семейный чат в TopGuard")} /></Fk></div></article>
            <article className="sr-tile"><h3>{t("Today", "Bu gün", "Сегодня")}</h3><p>{t("A child sees what rests when, and their calm week.", "Uşaq nəyin nə vaxt dincəldiyini və sakit həftəsini görür.", "Ребёнок видит, что и когда отдыхает, и свою спокойную неделю.")}</p><div className="sr-peek"><Fk><AppShot src="child-today" alt={t("A child's Today screen", "Uşağın Bu gün ekranı", "Экран «Сегодня» у ребёнка")} /></Fk></div></article>
            <article className="sr-tile"><h3>{t("My focus", "Mənim fokusum", "Мой фокус")}</h3><p>{t("Focus profiles for your own phone, in the same app.", "Eyni tətbiqdə öz telefonunuz üçün fokus profilləri.", "Профили фокуса для своего телефона, в том же приложении.")}</p><div className="sr-peek"><Fk><PersonalScreen /></Fk></div></article>
          </div>
        </Sec>

        <Sec id="compare" title={t("Compared with pouches, lockers and boxes.", "Kisələr, şkaflar və qutularla müqayisə.", "В сравнении с чехлами, шкафчиками и коробками.")}><Compare /></Sec>
      </div>
      <GetApp />
    </MxLayout>
  );
}

/* ---------------- Security ---------------- */
export function MxSecurity() {
  const t = useT();
  const items: [string, string, string][] = [
    ["lock", t("Only your family sees your family", "Ailənizi yalnız ailəniz görür", "Вашу семью видит только ваша семья"), t("Our server checks every request, so no other family or school can see your data, even by going around the app.", "Serverimiz hər sorğunu yoxlayır, ona görə heç bir başqa ailə və ya məktəb, hətta tətbiqi keçərək belə, məlumatınızı görə bilməz.", "Наш сервер проверяет каждый запрос, поэтому ни другая семья, ни школа не увидят ваши данные, даже в обход приложения.")],
    ["shield", t("The app can't be tricked", "Tətbiqi aldatmaq olmur", "Приложение не обмануть"), t("Emails, timers and rule-break records are handled only by our server. Nobody can set them off from the app or the website.", "E-poçtlar, taymerlər və qayda pozuntusu qeydləri yalnız serverimizdə işlənir. Heç kim onları tətbiqdən və ya saytdan işə sala bilməz.", "Письма, таймеры и записи о нарушениях обрабатывает только наш сервер. Никто не может запустить их из приложения или с сайта.")],
    ["device", t("Each phone has its own key", "Hər telefonun öz açarı var", "У каждого телефона свой ключ"), t("Every phone proves it is really that phone. A phone you remove has to be added again.", "Hər telefon həqiqətən o telefon olduğunu sübut edir. Sildiyiniz telefon yenidən əlavə edilməlidir.", "Каждый телефон подтверждает, что это действительно он. Удалённый телефон нужно добавить заново.")],
    ["face", t("App choices stay on the phone", "Tətbiq seçimləri telefonda qalır", "Выбор приложений остаётся на телефоне"), t("On iPhone, TopGuard uses Apple's Screen Time, which keeps the chosen apps private to the phone. TopGuard never sees what is inside your apps.", "iPhone-da TopGuard Apple Screen Time-dan istifadə edir, seçilən tətbiqlər telefonda gizli qalır. TopGuard tətbiqlərinizin içini heç vaxt görmür.", "На iPhone TopGuard использует «Экранное время» Apple, и выбранные приложения остаются на телефоне. TopGuard никогда не видит, что внутри ваших приложений.")],
    ["pin", t("Latest position only", "Yalnız son mövqe", "Только последнее местоположение"), t("The family map keeps no history. Only the family sees it, and every phone says when it is shared.", "Ailə xəritəsi tarixçə saxlamır. Onu yalnız ailə görür və hər telefon paylaşıldığını bildirir.", "Семейная карта не хранит историю. Её видит только семья, и каждый телефон сообщает, что делится местоположением.")],
    ["globe", t("Encrypted on the way", "Yolda şifrələnir", "Шифрование при передаче"), t("The app and the website talk to our server over HTTPS only. No secret keys are built into the app.", "Tətbiq və sayt serverimizlə yalnız HTTPS ilə əlaqə saxlayır. Tətbiqin içində gizli açarlar yoxdur.", "Приложение и сайт общаются с сервером только по HTTPS. Секретных ключей внутри приложения нет.")],
  ];
  return (
    <MxLayout>
      <div className="sr">
        <PageTop
          title={t("Safe by default.", "Standart olaraq təhlükəsiz.", "Безопасно по умолчанию.")}
          lead={t("Calls and SOS always work, families see only their own data, and the map forgets where you have been.", "Zənglər və SOS həmişə işləyir, ailələr yalnız öz məlumatlarını görür, xəritə harada olduğunuzu unudur.", "Звонки и SOS работают всегда, семьи видят только свои данные, а карта забывает, где вы были.")}
          art={<LockedHome />}
        />
        <Sec title={t("Calm, not punitive. Open, not spying.", "Sakit, cəzasız. Açıq, izləmədən.", "Спокойно, без наказаний. Открыто, без слежки.")} tone="stone">
          <div className="sr-split">
            <div><h3>{t("For parents and staff", "Valideynlər və işçilər üçün", "Для родителей и сотрудников")}</h3><ul>
              <li><Ico n="check" s={16} w={2.6} />{t("Set rules once; phones follow them on their own", "Qaydaları bir dəfə qurun; telefonlar özü əməl edir", "Задайте правила один раз — телефоны выполняют их сами")}</li>
              <li><Ico n="check" s={16} w={2.6} />{t("Answer requests from anywhere", "Sorğulara istənilən yerdən cavab verin", "Отвечайте на запросы откуда угодно")}</li>
              <li><Ico n="check" s={16} w={2.6} />{t("See where a phone is now, nothing more", "Telefonun indi harada olduğunu görün, artıq heç nə", "Видно, где телефон сейчас, и ничего больше")}</li></ul></div>
            <div><h3>{t("For children and students", "Uşaqlar və şagirdlər üçün", "Для детей и учеников")}</h3><ul>
              <li><Ico n="check" s={16} w={2.6} />{t("Calls, family messages and SOS always work", "Zənglər, ailə mesajları və SOS həmişə işləyir", "Звонки, сообщения семье и SOS всегда работают")}</li>
              <li><Ico n="check" s={16} w={2.6} />{t("Every lock shows when it ends", "Hər kilid nə vaxt bitdiyini göstərir", "Каждая блокировка показывает, когда закончится")}</li>
              <li><Ico n="check" s={16} w={2.6} />{t("Their phone says when its location is shared", "Telefon mövqeyin paylaşıldığını bildirir", "Телефон сообщает, когда делится местоположением")}</li></ul></div>
          </div>
        </Sec>
        <Sec title={t("How data is protected.", "Məlumat necə qorunur.", "Как защищены данные.")}>
          <div className="sr-funcs">{items.map(([i, h, p]) => <div key={h} className="sr-func"><span className="sr-func-ic"><Ico n={i} s={22} w={2.2} /></span><h3>{h}</h3><p>{p}</p></div>)}</div>
        </Sec>
        <Sec title={t("Policies.", "Siyasətlər.", "Документы.")} tone="stone" sub={t("Our Privacy Policy and Terms are drafts dated 10 November 2026 and will be reviewed before the public launch.", "Məxfilik siyasəti və Şərtlər 10 noyabr 2026 tarixli qaralamalardır və ictimai buraxılışdan əvvəl yoxlanılacaq.", "Политика конфиденциальности и Условия — черновики от 10 ноября 2026 года; их проверят до публичного запуска.")}>
          <div className="sr-row sr-gap"><Link to="/privacy" className="sr-btn">{t("Privacy Policy", "Məxfilik siyasəti", "Политика конфиденциальности")}</Link><Link to="/terms" className="sr-btn line">{t("Terms", "Şərtlər", "Условия")}</Link><Link to="/about#contact" className="sr-btn line">{t("Report a security issue", "Təhlükəsizlik problemi bildir", "Сообщить о проблеме безопасности")}</Link></div>
        </Sec>
      </div>
      <GetApp />
    </MxLayout>
  );
}

/* ---------------- Resources ---------------- */
export function MxResources() {
  const t = useT();
  const cards: [string, string, string, string][] = [
    ["#setup", "book", t("Getting started", "Başlamaq", "С чего начать"), t("How a family gets started.", "Ailə necə başlayır.", "Как начать семье.")],
    ["/how-it-works#compare", "users", t("Compare alternatives", "Alternativlərlə müqayisə", "Сравнение с альтернативами"), t("Pouches, lockers, boxes and Screen Time.", "Kisələr, şkaflar, qutular və Screen Time.", "Чехлы, шкафчики, коробки и Экранное время.")],
    ["/security", "shield", t("Security", "Təhlükəsizlik", "Безопасность"), t("How data is protected.", "Məlumat necə qorunur.", "Как защищены данные.")],
    ["#status", "sparkle", t("Status", "Vəziyyət", "Статус"), t("What is available and what is coming.", "Nə mövcuddur və nə gəlir.", "Что уже доступно и что скоро.")],
    ["#faq", "help", t("Questions", "Suallar", "Вопросы"), t("For parents, schools and workplaces.", "Valideynlər, məktəblər və iş yerləri üçün.", "Для родителей, школ и компаний.")],
    ["/investors", "nav", t("For investors", "İnvestorlar üçün", "Для инвесторов"), t("What is built and what comes next.", "Nə hazırdır və nə növbədədir.", "Что готово и что дальше.")],
    ["/about", "user", t("About us", "Haqqımızda", "О нас"), t("Who TopGuard is for, and why.", "TopGuard kim üçündür və niyə.", "Для кого TopGuard и зачем.")],
    ["/privacy", "lock", t("Privacy Policy", "Məxfilik siyasəti", "Политика конфиденциальности"), t("Draft, 10 November 2026.", "Qaralama, 10 noyabr 2026.", "Черновик, 10 ноября 2026.")],
  ];
  return (
    <MxLayout>
      <div className="sr">
        <PageTop title={t("Resources.", "Resurslar.", "Ресурсы.")} lead={t("Guides, answers and the honest state of TopGuard, in one place.", "Bələdçilər, cavablar və TopGuard-ın dürüst vəziyyəti bir yerdə.", "Инструкции, ответы и честное состояние TopGuard в одном месте.")} />
        <section className="sr-sec tight"><div className="mx-wrap">
          <div className="sr-res">{cards.map(([to, i, h, p]) => {
            const inner = <><span className="sr-func-ic"><Ico n={i} s={20} w={2.2} /></span><b>{h}</b><span>{p}</span><Ico n="arrow" s={18} /></>;
            return to.startsWith("#") ? <a key={h} href={to} className="sr-res-card">{inner}</a> : <Link key={h} to={to} className="sr-res-card">{inner}</Link>;
          })}</div>
        </div></section>
        <Sec id="setup" title={t("Getting started as a family.", "Ailə olaraq başlamaq.", "Как начать семье.")} tone="stone">
          <ol className="sr-steps">
            <li><b>1</b><h3>{t("Download TopGuard", "TopGuard-ı yükləyin", "Скачайте TopGuard")}</h3><p>{t("Get it from the App Store on iPhone or Google Play on Android.", "iPhone-da App Store-dan, Android-də Google Play-dən yükləyin.", "Скачайте в App Store на iPhone или в Google Play на Android.")}</p></li>
            <li><b>2</b><h3>{t("Install it on every phone", "Hər telefona quraşdırın", "Установите на каждый телефон")}</h3><p>{t("A parent creates the family, then each phone joins by scanning a QR code.", "Valideyn ailəni yaradır, sonra hər telefon QR kodu skan edərək qoşulur.", "Родитель создаёт семью, затем каждый телефон присоединяется по QR-коду.")}</p></li>
            <li><b>3</b><h3>{t("Make your first rule", "İlk qaydanı qurun", "Создайте первое правило")}</h3><p>{t("Pick a ready rule like homework or bedtime, and allow access when the phone asks.", "Ev tapşırığı və ya yuxu vaxtı kimi hazır qayda seçin və telefon soruşanda icazə verin.", "Выберите готовое правило, например домашку или отбой, и разрешите доступ, когда телефон спросит.")}</p></li>
          </ol>
          <div className="sr-row sr-gap"><StoreButtons /></div>
        </Sec>
        <section className="sr-sec" id="status"><div className="mx-wrap sr-status-wrap">
          <div><h2 className="sr-h2">{t("Where TopGuard is today.", "TopGuard bu gün haradadır.", "Где TopGuard сегодня.")}</h2><p className="sr-sub">{t("No launch dates we can't keep.", "Saxlaya bilməyəcəyimiz tarixlər yoxdur.", "Никаких дат, которые мы не сдержим.")}</p></div>
          <StatusList />
        </div></section>
        <Sec id="faq" title={t("Questions.", "Suallar.", "Вопросы.")} tone="stone" center>
          <Faq items={[
            [t("Can my child still call me during a lock?", "Kilid zamanı uşağım mənə zəng edə bilərmi?", "Сможет ли ребёнок позвонить мне во время блокировки?"), t("Yes. Phone calls, Messages to family and Emergency SOS always stay open, whatever rule is running.", "Bəli. Hansı qayda işləsə də, telefon zəngləri, ailəyə mesajlar və təcili SOS həmişə açıq qalır.", "Да. Звонки, сообщения семье и экстренный SOS работают всегда, какое бы правило ни действовало.")],
            [t("Which phones does it work on?", "Hansı telefonlarda işləyir?", "На каких телефонах работает?"), t("iPhone and Android.", "iPhone və Android.", "iPhone и Android.")],
            [t("How is this different from phone pouches or lockers?", "Bu telefon kisələrindən və şkaflardan nə ilə fərqlənir?", "Чем это отличается от чехлов и шкафчиков?"), t("The phone stays with its owner and can always call or use SOS. Locks start by place and timetable, so nobody has to collect, seal or unlock anything.", "Telefon sahibində qalır və həmişə zəng və SOS mümkündür. Kilidlər yerə və cədvələ görə başlayır, heç kim nəyisə yığmalı, bağlamalı və ya açmalı deyil.", "Телефон остаётся у владельца, звонки и SOS доступны всегда. Блокировки включаются по месту и расписанию, никому не нужно ничего собирать, запечатывать или открывать.")],
            [t("When can our school start?", "Məktəbimiz nə vaxt başlaya bilər?", "Когда наша школа сможет начать?"), t("Now. Book a meeting and we'll set up your school with you.", "İndi. Görüş təyin edin, məktəbinizi sizinlə birlikdə quraq.", "Уже сейчас. Запишитесь на встречу, и мы настроим школу вместе с вами.")],
            [t("Does it work for workplaces?", "İş yerləri üçün işləyirmi?", "Подходит ли для компаний?"), t("TopGuard for companies is coming soon.", "Şirkətlər üçün TopGuard tezliklə.", "TopGuard для компаний скоро.")],
            [t("What does it cost?", "Qiyməti nədir?", "Сколько это стоит?"), t("There is no price yet, and it's free to use today.", "Hələ qiymət yoxdur, bu gün istifadəsi pulsuzdur.", "Цены пока нет, сейчас им можно пользоваться бесплатно.")],
          ]} />
        </Sec>
      </div>
    </MxLayout>
  );
}

/** "A TopDesign company." TopDesign is TopGuard's parent company and backer (EA 2026-12-08). On About and the homepage. */
export function TopDesignSection() {
  const t = useT();
  return (
    <section className="sr-sec" id="topdesign"><div className="mx-wrap sr-narrow" style={{ textAlign: "center" }}>
          <p style={{ margin: "0 0 18px" }}><TopDesignLogo height={44} label /></p>
          <h2 className="sr-h2">{t("A TopDesign company.", "TopDesign şirkəti.", "Компания TopDesign.")}</h2>
          <p className="sr-sub">{t("TopDesign is TopGuard's parent company and backs its work.", "TopDesign TopGuard-ın ana şirkətidir və onun işini dəstəkləyir.", "TopDesign — материнская компания TopGuard и поддерживает её работу.")}</p>
        </div></section>
  );
}

/* ---------------- About ---------------- */
export function MxAbout() {
  const t = useT();
  const who: [string, string, string, string, string][] = [
    ["/families", "#F0483E", t("Family", "Ailə", "Семья"), t("Available now", "İndi mövcuddur", "Уже доступно"), t("Parents who want dinner, homework and bedtime back, without taking the phone away.", "Telefonu almadan şam yeməyini, dərsi və yuxu vaxtını geri istəyən valideynlər.", "Родители, которые хотят вернуть ужин, уроки и сон, не отбирая телефон.")],
    ["/education", "#333333", t("Education", "Təhsil", "Образование"), t("Available now", "İndi mövcuddur", "Уже доступно"), t("Schools and universities that want lessons without phones, and staff who don't want to police them.", "Telefonsuz dərslər istəyən və onlara nəzarət etmək istəməyən məktəblər və universitetlər.", "Школы и вузы, которым нужны уроки без телефонов — и без надзора со стороны персонала.")],
    ["/industrial", "#B8B0A3", t("Companies", "Şirkətlər", "Компании"), t("Coming soon", "Tezliklə", "Скоро"), t("Sites, wards and secure floors where a phone in the wrong place is a safety or security risk.", "Səhv yerdə olan telefonun təhlükə yaratdığı ərazilər, palatalar və mühafizəli zonalar.", "Объекты, отделения и защищённые зоны, где телефон в неправильном месте — риск.")],
    ["/investors", "#2FA86A", t("Investors", "İnvestorlar", "Инвесторы"), t("Open to talk", "Danışmağa açığıq", "Открыты к разговору"), t("One app for three markets, built families first.", "Üç bazar üçün bir tətbiq, əvvəlcə ailələr.", "Одно приложение для трёх рынков, начиная с семей.")],
  ];
  return (
    <MxLayout>
      <div className="sr">
        <PageTop title={t("Who TopGuard is for.", "TopGuard kim üçündür.", "Для кого TopGuard.")} lead={t("Anywhere a phone should rest for a while: at home, in class and at work. One app, one set of rules, every role.", "Telefonun bir müddət dincəlməli olduğu hər yer: evdə, dərsdə və işdə. Bir tətbiq, bir qaydalar toplusu, hər rol.", "Везде, где телефону стоит отдохнуть: дома, на уроке и на работе. Одно приложение, одни правила, любая роль.")} />
        <section className="sr-sec tight"><div className="mx-wrap"><div className="sr-who">
          {who.map(([to, c, h, s, p]) => <Link key={to} to={to} className="sr-who-card"><span className="sr-chip"><i style={{ background: c }} />{s}</span><h3>{h}</h3><p>{p}</p><Ico n="arrow" s={18} /></Link>)}
        </div></div></section>
        <Sec title={t("About us.", "Haqqımızda.", "О нас.")} tone="stone" sub={t("TopGuard started on 8 November 2026. We build in this order: families first, then schools and universities, then workplaces. Four principles guide every screen.", "TopGuard 8 noyabr 2026-da başladı. Bu ardıcıllıqla qururuq: əvvəl ailələr, sonra məktəblər və universitetlər, sonra iş yerləri. Hər ekranı dörd prinsip müəyyən edir.", "TopGuard начался 8 ноября 2026 года. Мы строим в таком порядке: сначала семьи, потом школы и вузы, потом компании. Каждый экран определяют четыре принципа.")}>
          <div className="sr-funcs four">
            {[
              ["sparkle", t("Honest about status", "Vəziyyət barədə dürüst", "Честно о статусе"), t("Families and schools today, companies soon. We say which is which.", "Bu gün ailələr və məktəblər, tezliklə şirkətlər. Hansının hansı olduğunu deyirik.", "Семьи и школы — уже сейчас, компании — скоро. Мы говорим, что есть что.")],
              ["clock", t("Calm, never punitive", "Sakit, cəzasız", "Спокойно, без наказаний"), t("Pauses with a clear end. Calls and SOS always work.", "Aydın sonu olan fasilələr. Zənglər və SOS həmişə işləyir.", "Паузы с понятным концом. Звонки и SOS работают всегда.")],
              ["users", t("Open, not spying", "Açıq, izləmədən", "Открыто, без слежки"), t("Kids ask, parents decide, and only the family sees the map.", "Uşaq soruşur, valideyn qərar verir, xəritəni yalnız ailə görür.", "Дети просят, родители решают, карту видит только семья.")],
              ["globe", t("One system for every role", "Hər rol üçün bir sistem", "Одна система для всех ролей"), t("The same rules engine at home, in school and at work.", "Evdə, məktəbdə və işdə eyni qaydalar mexanizmi.", "Один механизм правил дома, в школе и на работе.")],
            ].map(([i, h, p]) => <div key={h} className="sr-func"><span className="sr-func-ic"><Ico n={i} s={22} w={2.2} /></span><h3>{h}</h3><p>{p}</p></div>)}
          </div>
        </Sec>
        {/* No TopDesign section (EA 2026-12-09: not merging with TopDesign yet). */}
        <section className="sr-sec" id="contact"><div className="mx-wrap sr-narrow">
          <h2 className="sr-h2">{t("Talk to us.", "Bizimlə danışın.", "Свяжитесь с нами.")}</h2>
          <p className="sr-sub">{t("Schools, workplaces, investors and press.", "Məktəblər, iş yerləri, investorlar və mətbuat.", "Школы, компании, инвесторы и пресса.")}</p>
          <div className="sr-contact"><ContactForm initial="school" /></div>
        </div></section>
      </div>
    </MxLayout>
  );
}
