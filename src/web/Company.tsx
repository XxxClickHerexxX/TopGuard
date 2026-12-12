/* Company pages for the Day clock site (2026-12-05): Contact, Pricing, FAQ, Help centre, Press kit, What's new, Status,
   Accessibility, Cookies. In EN/AZ/RU since 2026-12-11 (t(en, az, ru), app terms from ios/scripts/l10n). Facts only from
   the project notes; no invented prices, people, numbers, addresses or emails. */
import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Logo, Wordmark } from "../components/Logo";
import { Ico } from "../site/mocks";
import { useT } from "../site/i18n";
import { ContactForm, Faq, MxLayout, StoreButtons } from "./Layout";
import { PageTop, StatusList } from "./blocks";
import { milestones } from "./day";
import "./showroom.css";

function Band({ id, title, sub, children, tone }: { id?: string; title?: string; sub?: string; children?: ReactNode; tone?: "stone" | "dark" }) {
  return (
    <section id={id} className={"sr-sec" + (tone ? " " + tone : "")}>
      <div className="mx-wrap">
        {title && <h2 className="sr-h2">{title}</h2>}
        {sub && <p className="sr-sub">{sub}</p>}
        {children}
      </div>
    </section>
  );
}
type T = ReturnType<typeof useT>;
function Updated() {
  const t = useT();
  return <p className="dy-updated">{t("Last updated 11 December 2026", "Son yeniləmə: 11 dekabr 2026", "Обновлено 11 декабря 2026")}</p>;
}

/* ---------------- Contact ---------------- */
export function MxContact() {
  const t = useT();
  const ways: [string, string, string, string][] = [
    ["#family", "users", t("Families", "Ailələr", "Семьи"), t("Download TopGuard on iPhone or Android.", "TopGuard-ı iPhone və ya Android-ə yükləyin.", "Скачайте TopGuard на iPhone или Android.")],
    ["#meeting", "book", t("Schools and universities", "Məktəblər və universitetlər", "Школы и вузы"), t("Tell us about your school and we'll set it up with you.", "Məktəbiniz haqqında yazın, onu sizinlə birlikdə quraq.", "Расскажите о школе, и мы настроим всё вместе с вами.")],
    ["#meeting", "nav", t("Investors", "İnvestorlar", "Инвесторам"), t("Book a conversation about what is built and what comes next.", "Nə qurulduğu və sonra nə gələcəyi haqqında görüş təyin edin.", "Договоритесь о разговоре: что уже сделано и что дальше.")],
    ["#meeting", "megaphone", t("Press", "Mətbuat", "Пресса"), t("Questions, interviews and the press kit.", "Suallar, müsahibələr və mətbuat dəsti.", "Вопросы, интервью и пресс-кит.")],
  ];
  return (
    <MxLayout>
      <div className="sr">
        <PageTop title={t("Talk to us.", "Bizimlə əlaqə.", "Свяжитесь с нами.")} lead={t("Pick the line that fits. Every message reaches the TopGuard team and we reply by email.", "Sizə uyğun olanı seçin. Hər mesaj TopGuard komandasına çatır, biz e-poçtla cavab veririk.", "Выберите, что вам подходит. Каждое сообщение попадает в команду TopGuard, мы отвечаем по почте.")}
          motif={<div className="dy-cards">{ways.map(([to, i, h, p]) => <a key={h} href={to} className="dy-card"><Ico n={i} s={20} w={2.2} /><b>{h}</b><small>{p}</small></a>)}</div>} />
        <Band id="family" title={t("Families", "Ailələr", "Семьи")} sub={t("Download TopGuard on iPhone or Android and set up your family in a few minutes.", "TopGuard-ı iPhone və ya Android-ə yükləyin və ailənizi bir neçə dəqiqəyə qurun.", "Скачайте TopGuard на iPhone или Android и настройте семью за пару минут.")} tone="stone"><StoreButtons className="spaced" /></Band>
        <Band id="meeting" title={t("Schools, workplaces, investors and press", "Məktəblər, iş yerləri, investorlar və mətbuat", "Школы, предприятия, инвесторы и пресса")} sub={t("Choose who you are, add a few words, and we'll reply by email.", "Kim olduğunuzu seçin, bir neçə söz yazın, biz e-poçtla cavab verəcəyik.", "Выберите, кто вы, напишите пару слов, и мы ответим по почте.")}>
          <div className="dy-form wide"><ContactForm initial="school" /></div>
        </Band>
      </div>
    </MxLayout>
  );
}

/* ---------------- Pricing ---------------- */
export function MxPricing() {
  const t = useT();
  const plans: [string, string, string, string[], ReactNode][] = [
    [t("Family", "Ailə", "Семья"), t("Free to use today", "Bu gün pulsuzdur", "Сейчас бесплатно"), "#F0483E",
      [t("Every feature in the family app", "Ailə tətbiqinin bütün funksiyaları", "Все функции семейного приложения"), t("Every phone in your family", "Ailənizdəki bütün telefonlar", "Все телефоны в семье"), t("On iPhone and Android", "iPhone və Android-də", "На iPhone и Android")],
      <Link to="/#download" className="sr-btn">{t("Download the app", "Tətbiqi yükləyin", "Скачать приложение")}</Link>],
    [t("Education", "Təhsil", "Образование"), t("Available now", "İndi mövcuddur", "Уже доступно"), "#333333",
      [t("Lesson locks from the timetable", "Cədvələ görə dərs kilidləri", "Блокировка на уроках по расписанию"), t("Phone approval and early leave", "Telefon təsdiqi və erkən çıxış", "Подтверждение телефонов и ранний уход"), t("Admin panel for staff", "Əməkdaşlar üçün idarə paneli", "Панель управления для сотрудников")],
      <Link to="/contact#meeting" className="sr-btn line">{t("Book a meeting", "Görüş təyin edin", "Записаться на встречу")}</Link>],
    [t("Companies", "Şirkətlər", "Компании"), t("Coming soon", "Tezliklə", "Скоро"), "#B8B0A3",
      [t("Rules by site and shift", "Obyektə və növbəyə görə qaydalar", "Правила по объекту и смене"), t("Calls and SOS always open", "Zənglər və SOS həmişə açıq", "Звонки и SOS всегда открыты"), t("Shape it with us", "Bizimlə birlikdə formalaşdırın", "Создайте это вместе с нами")],
      <Link to="/contact#meeting" className="sr-btn line">{t("Tell us about your site", "Obyektiniz haqqında yazın", "Расскажите о вашем объекте")}</Link>],
  ];
  return (
    <MxLayout>
      <div className="sr">
        <PageTop title={t("Pricing.", "Qiymətlər.", "Цены.")} lead={t("There is no price yet, and nothing is charged today.", "Hələ qiymət yoxdur və bu gün heç bir ödəniş alınmır.", "Цены пока нет, и сейчас ничего не списывается.")} />
        <Band>
          <div className="dy-plans">
            {plans.map(([n, s, c, pts, cta]) => (
              <div key={c} className="dy-plan" style={{ ["--c" as string]: c }}>
                <span className="sr-chip"><i style={{ background: c }} />{n}</span>
                <b>{s}</b>
                <ul>{pts.map((x) => <li key={x}><Ico n="check" s={16} w={2.6} />{x}</li>)}</ul>
                {cta}
              </div>
            ))}
          </div>
        </Band>
        <Band title={t("Pricing questions", "Qiymət sualları", "Вопросы о ценах")} tone="stone">
          <Faq items={[
            [t("Will the family app stay free?", "Ailə tətbiqi pulsuz qalacaq?", "Семейное приложение останется бесплатным?"), t("Prices aren't set yet. Nothing is charged today.", "Qiymətlər hələ müəyyən edilməyib. Bu gün heç bir ödəniş alınmır.", "Цены ещё не установлены. Сейчас ничего не списывается.")],
            [t("How will schools pay?", "Məktəblər necə ödəyəcək?", "Как будут платить школы?"), t("School pricing isn't set yet. Book a meeting and we'll talk it through.", "Məktəblər üçün qiymət hələ müəyyən edilməyib. Görüş təyin edin, birlikdə danışaq.", "Цены для школ ещё не установлены. Запишитесь на встречу, и мы всё обсудим.")],
            [t("Do I need to buy any hardware?", "Hansısa avadanlıq almalıyam?", "Нужно ли покупать оборудование?"), t("No. TopGuard works on the phones you already have. There are no pouches, lockers or unlock stations.", "Xeyr. TopGuard sizdə olan telefonlarda işləyir. Kisə, şkaf və ya açma stansiyası yoxdur.", "Нет. TopGuard работает на ваших телефонах. Никаких чехлов, шкафчиков и станций разблокировки.")],
          ]} />
        </Band>
      </div>
    </MxLayout>
  );
}

/* ---------------- FAQ ---------------- */
const faqGroups = (t: T): [string, string, [string, string][]][] => [
  ["families", t("Families", "Ailələr", "Семьи"), [
    [t("Can my child still call me during a lock?", "Kilid zamanı uşağım mənə zəng edə bilərmi?", "Сможет ли ребёнок позвонить мне во время блокировки?"), t("Yes. Phone calls, Messages to family and Emergency SOS always stay open, whatever rule is running.", "Bəli. Hansı qayda işləsə də, telefon zəngləri, ailəyə mesajlar və təcili SOS həmişə açıq qalır.", "Да. Звонки, сообщения семье и экстренный SOS всегда открыты, какое бы правило ни действовало.")],
    [t("Can parents see where we have been?", "Valideynlər harada olduğumuzu görə bilərmi?", "Видят ли родители, где мы были?"), t("No. The family map shows each phone's latest position only, inside the family. No history is kept.", "Xeyr. Ailə xəritəsi ailə daxilində hər telefonun yalnız son mövqeyini göstərir. Tarixçə saxlanmır.", "Нет. Карта семьи показывает только последнее местоположение каждого телефона, внутри семьи. История не хранится.")],
    [t("Can my child ask for more time?", "Uşağım əlavə vaxt istəyə bilərmi?", "Может ли ребёнок попросить больше времени?"), t("Yes. They ask in the app with a short reason, and a parent answers in one tap.", "Bəli. O, tətbiqdə qısa səbəb yazaraq istəyir, valideyn isə bir toxunuşla cavab verir.", "Да. Ребёнок просит в приложении с короткой причиной, а родитель отвечает в одно касание.")],
    [t("Can both parents manage the family?", "Hər iki valideyn ailəni idarə edə bilərmi?", "Могут ли оба родителя управлять семьёй?"), t("Yes. A second parent joins with a QR code and sees the same rules, requests and map.", "Bəli. İkinci valideyn QR kodla qoşulur və eyni qaydaları, sorğuları və xəritəni görür.", "Да. Второй родитель подключается по QR-коду и видит те же правила, запросы и карту.")],
    [t("Does it work without internet?", "İnternetsiz işləyirmi?", "Работает ли без интернета?"), t("Yes. Rules live on the phone, so a lock starts and ends on time even without a connection.", "Bəli. Qaydalar telefonda saxlanır, ona görə kilid internetsiz də vaxtında başlayır və bitir.", "Да. Правила хранятся на телефоне, поэтому блокировка начинается и заканчивается вовремя даже без связи.")],
  ]],
  ["schools", t("Schools and universities", "Məktəblər və universitetlər", "Школы и вузы"), [
    [t("How is this different from pouches or lockers?", "Bunun kisə və ya şkafdan fərqi nədir?", "Чем это отличается от чехлов и шкафчиков?"), t("The phone stays with its owner and can always call or use SOS. Locks start by place and timetable, so nobody collects, seals or unlocks anything.", "Telefon sahibində qalır və həmişə zəng edə və ya SOS-dan istifadə edə bilər. Kilidlər yerə və cədvələ görə başlayır, heç kim nəyisə yığmır, bağlamır və açmır.", "Телефон остаётся у владельца, и с него всегда можно позвонить или вызвать SOS. Блокировка включается по месту и расписанию, никто ничего не собирает, не запечатывает и не открывает.")],
    [t("When can our school start?", "Məktəbimiz nə vaxt başlaya bilər?", "Когда наша школа может начать?"), t("Now. Book a meeting and we'll set up your school with you.", "İndi. Görüş təyin edin, məktəbinizi sizinlə birlikdə quraq.", "Сейчас. Запишитесь на встречу, и мы вместе настроим вашу школу.")],
    [t("What do staff see?", "Əməkdaşlar nə görür?", "Что видят сотрудники?"), t("A live list of phones that are locked, outside the school zone or offline, plus requests for early leave and new phones.", "Kilidli, məktəb ərazisindən kənarda və ya oflayn olan telefonların canlı siyahısı, həmçinin erkən çıxış və yeni telefon sorğuları.", "Живой список телефонов: заблокированы, вне территории школы или офлайн, а также запросы на ранний уход и новые телефоны.")],
  ]],
  ["app", t("The app", "Tətbiq", "Приложение"), [
    [t("Which phones does it work on?", "Hansı telefonlarda işləyir?", "На каких телефонах работает?"), t("iPhone and Android.", "iPhone və Android.", "iPhone и Android.")],
    [t("Where do I download it?", "Haradan yükləyim?", "Где скачать?"), t("From the App Store on iPhone and from Google Play on Android.", "iPhone-da App Store-dan, Android-də Google Play-dən.", "В App Store на iPhone и в Google Play на Android.")],
    [t("Which languages does it speak?", "Hansı dillərdədir?", "На каких языках?"), t("Azerbaijani, Russian and English. You can switch in the app's Settings.", "Azərbaycan, rus və ingilis dillərində. Dili tətbiqin Parametrlərində dəyişə bilərsiniz.", "Азербайджанский, русский и английский. Язык меняется в Настройках приложения.")],
    [t("What does it cost?", "Neçəyədir?", "Сколько стоит?"), t("There is no price yet, and it's free to use today.", "Hələ qiymət yoxdur, bu gün pulsuzdur.", "Цены пока нет, сейчас бесплатно.")],
  ]],
];
export function MxFaq() {
  const t = useT();
  const groups = faqGroups(t);
  return (
    <MxLayout>
      <div className="sr">
        <PageTop title={t("Questions, answered.", "Suallara cavablar.", "Ответы на вопросы.")} lead={t("The short answers people ask for first. For set-up steps and fixes, see the Help centre.", "İnsanların ilk soruşduğu qısa cavablar. Quraşdırma addımları və həllər üçün Yardım mərkəzinə baxın.", "Короткие ответы на самые частые вопросы. Шаги настройки и решения — в Центре помощи.")}
          motif={<div className="dy-cards">{groups.map(([id, k, items]) => <a key={id} href={"#" + id} className="dy-card"><Ico n="help" s={20} w={2.2} /><b>{k}</b><small>{t(`${items.length} questions`, `${items.length} sual`, `Вопросов: ${items.length}`)}</small></a>)}</div>} />
        {groups.map(([id, k, items], i) => (
          <Band key={id} id={id} title={k} tone={i % 2 ? "stone" : undefined}><Faq items={items} /></Band>
        ))}
      </div>
    </MxLayout>
  );
}

/* ---------------- Help centre ---------------- */
const articles = (t: T): { cat: string; title: string; steps: string[] }[] => {
  const start = t("Getting started", "Başlanğıc", "Начало работы"), rules = t("Rules", "Qaydalar", "Правила"), req = t("Requests", "Sorğular", "Запросы"),
    safety = t("Safety", "Təhlükəsizlik", "Безопасность"), privacy = t("Privacy", "Məxfilik", "Приватность");
  return [
    { cat: start, title: t("Install TopGuard", "TopGuard-ı quraşdırın", "Установите TopGuard"), steps: [
      t("Open the App Store on iPhone, or Google Play on Android.", "iPhone-da App Store-u, Android-də Google Play-i açın.", "Откройте App Store на iPhone или Google Play на Android."),
      t("Search for TopGuard.", "TopGuard axtarın.", "Найдите TopGuard."),
      t("Install it on every phone in your family.", "Onu ailənizdəki hər telefona quraşdırın.", "Установите его на каждый телефон в семье.")] },
    { cat: start, title: t("Create your family", "Ailənizi yaradın", "Создайте семью"), steps: [
      t("Open TopGuard on the parent's phone and choose to create a family.", "Valideynin telefonunda TopGuard-ı açın və ailə yaratmağı seçin.", "Откройте TopGuard на телефоне родителя и выберите «создать семью»."),
      t("Give your family a name. That's all you need to start.", "Ailənizə ad verin. Başlamaq üçün bu kifayətdir.", "Дайте семье название. Для начала этого достаточно."),
      t("Add each phone by scanning its QR code, or by typing its 6-digit code.", "Hər telefonu onun QR kodunu skan edərək və ya 6 rəqəmli kodunu yazaraq əlavə edin.", "Добавьте каждый телефон, отсканировав его QR-код или введя 6-значный код."),
      t("You see the exact phone before you add it. Not the phone you expect? Don't add it.", "Əlavə etməzdən əvvəl dəqiq hansı telefon olduğunu görürsünüz. Gözlədiyiniz telefon deyil? Əlavə etməyin.", "Перед добавлением вы видите, какой именно это телефон. Не тот, что вы ждёте? Не добавляйте его.")] },
    { cat: start, title: t("Allow access on each phone", "Hər telefonda icazə verin", "Разрешите доступ на каждом телефоне"), steps: [
      t("On iPhone, TopGuard uses Apple's Screen Time to pause apps. Allow it when the iPhone asks.", "iPhone-da TopGuard tətbiqləri dayandırmaq üçün Apple Screen Time-dan istifadə edir. iPhone soruşanda icazə verin.", "На iPhone TopGuard ставит приложения на паузу через «Экранное время» Apple. Разрешите, когда iPhone спросит."),
      t("On Android, allow the access TopGuard asks for during set-up.", "Android-də quraşdırma zamanı TopGuard-ın istədiyi icazələri verin.", "На Android разрешите доступ, который TopGuard попросит при настройке."),
      t("The list of chosen apps stays on the phone.", "Seçilmiş tətbiqlərin siyahısı telefonda qalır.", "Список выбранных приложений остаётся на телефоне.")] },
    { cat: start, title: t("Change the app's language", "Tətbiqin dilini dəyişin", "Смените язык приложения"), steps: [
      t("Open Settings in TopGuard.", "TopGuard-da Parametrləri açın.", "Откройте Настройки в TopGuard."),
      t("Tap Language and choose Azərbaycan, Русский or English.", "Dil bölməsinə toxunun və Azərbaycan, Русский və ya English seçin.", "Нажмите «Язык» и выберите Azərbaycan, Русский или English.")] },
    { cat: rules, title: t("Make your first rule", "İlk qaydanızı yaradın", "Создайте первое правило"), steps: [
      t("Pick a place: home, a school zone or where the parent is (50 m to 2 km).", "Yer seçin: ev, məktəb ərazisi və ya valideynin olduğu yer (50 m-dən 2 km-ə qədər).", "Выберите место: дом, территорию школы или место, где родитель (от 50 м до 2 км)."),
      t("Pick the days and hours.", "Günləri və saatları seçin.", "Выберите дни и часы."),
      t("Pick who it is for: one person, a group or everyone.", "Kimin üçün olduğunu seçin: bir nəfər, qrup və ya hamı.", "Выберите, для кого: один человек, группа или все.")] },
    { cat: rules, title: t("Start family time", "Ailə vaxtını başladın", "Начните семейное время"), steps: [
      t("Tap Family time to rest every phone in the family at once.", "Ailədəki bütün telefonları birdən dincəltmək üçün Ailə vaxtına toxunun.", "Нажмите «Семейное время», чтобы все телефоны в семье отдохнули сразу."),
      t("Everyone sees when it ends.", "Hamı onun nə vaxt bitdiyini görür.", "Все видят, когда оно закончится."),
      t("Add 10 minutes or end it early from the parent's phone.", "Valideynin telefonundan 10 dəqiqə əlavə edin və ya tez bitirin.", "Добавьте 10 минут или завершите раньше с телефона родителя.")] },
    { cat: req, title: t("Ask for more time (children)", "Əlavə vaxt istəyin (uşaqlar)", "Попросите больше времени (дети)"), steps: [
      t("Tap Ask for time during a lock.", "Kilid zamanı Vaxt istə düyməsinə toxunun.", "Во время блокировки нажмите «Попросить время»."),
      t("Add a short reason.", "Qısa səbəb yazın.", "Добавьте короткую причину."),
      t("You'll see the answer on your phone as soon as a parent replies.", "Valideyn cavab verən kimi cavabı telefonunuzda görəcəksiniz.", "Ответ появится на телефоне, как только родитель ответит.")] },
    { cat: req, title: t("Answer a request (parents)", "Sorğuya cavab verin (valideynlər)", "Ответьте на запрос (родители)"), steps: [
      t("Open the request from the notification or the Inbox.", "Sorğunu bildirişdən və ya Gələnlər bölməsindən açın.", "Откройте запрос из уведомления или из «Входящих»."),
      t("Tap Approve or Decline.", "Təsdiqlə və ya Rədd et düyməsinə toxunun.", "Нажмите «Одобрить» или «Отклонить»."),
      t("Approved time ends on its own, then the rule continues.", "Təsdiqlənmiş vaxt özü bitir, sonra qayda davam edir.", "Одобренное время заканчивается само, потом правило продолжается.")] },
    { cat: safety, title: t("Calls and SOS during a lock", "Kilid zamanı zənglər və SOS", "Звонки и SOS во время блокировки"), steps: [
      t("Phone, Messages to family and Emergency SOS stay open during every lock.", "Telefon, ailəyə Mesajlar və təcili SOS hər kilid zamanı açıq qalır.", "Телефон, Сообщения семье и экстренный SOS открыты во время любой блокировки."),
      t("Nothing needs to be set up for this.", "Bunun üçün heç nə qurmaq lazım deyil.", "Для этого ничего не нужно настраивать.")] },
    { cat: privacy, title: t("What the family map shows", "Ailə xəritəsi nəyi göstərir", "Что показывает карта семьи"), steps: [
      t("The map shows each phone's latest position only.", "Xəritə hər telefonun yalnız son mövqeyini göstərir.", "Карта показывает только последнее местоположение каждого телефона."),
      t("No location history is kept.", "Məkan tarixçəsi saxlanmır.", "История перемещений не хранится."),
      t("Only your family sees it, and each phone says when it is shared.", "Onu yalnız ailəniz görür və hər telefon paylaşıldığını bildirir.", "Её видит только ваша семья, и каждый телефон показывает, когда он делится местоположением.")] },
  ];
};
export function MxHelp() {
  const t = useT();
  const [q, setQ] = useState("");
  const all = articles(t);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? all.filter((a) => (a.title + " " + a.steps.join(" ")).toLowerCase().includes(s)) : all;
  }, [q, all]);
  const cats = Array.from(new Set(list.map((a) => a.cat)));
  return (
    <MxLayout>
      <div className="sr">
        <PageTop title={t("Help centre.", "Yardım mərkəzi.", "Центр помощи.")} lead={t("Set-up steps and answers for the TopGuard family app.", "TopGuard ailə tətbiqi üçün quraşdırma addımları və cavablar.", "Шаги настройки и ответы по семейному приложению TopGuard.")}
          motif={<label className="dy-search"><Ico n="help" s={20} /><span className="sr-vh">{t("Search help articles", "Yardım məqalələrində axtarın", "Поиск по статьям помощи")}</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search: install, rules, calls…", "Axtarış: quraşdırma, qaydalar, zənglər…", "Поиск: установка, правила, звонки…")} /></label>} />
        <Band>
          {list.length === 0 && <p className="dy-empty">{t(`Nothing matches “${q}”. Try another word, or`, `«${q}» üçün heç nə tapılmadı. Başqa söz yoxlayın və ya`, `По запросу «${q}» ничего нет. Попробуйте другое слово или`)} <Link to="/contact">{t("ask us", "bizə yazın", "напишите нам")}</Link>.</p>}
          {cats.map((c) => (
            <div key={c} className="dy-help-cat">
              <h2 className="dy-h3">{c}</h2>
              <div className="dy-list">
                {list.filter((a) => a.cat === c).map((a) => (
                  <details key={a.title} className="dy-article">
                    <summary><b>{a.title}</b><Ico n="plus" s={18} /></summary>
                    <ol>{a.steps.map((s) => <li key={s}>{s}</li>)}</ol>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </Band>
        <Band title={t("Still stuck?", "Hələ də çətinlik var?", "Всё ещё не получается?")} sub={t("Tell us what happened and we'll reply by email.", "Nə baş verdiyini yazın, biz e-poçtla cavab verəcəyik.", "Расскажите, что случилось, и мы ответим по почте.")} tone="stone"><Link to="/contact" className="sr-btn">{t("Contact us", "Bizimlə əlaqə", "Связаться с нами")}</Link></Band>
      </div>
    </MxLayout>
  );
}

/* ---------------- Press kit ---------------- */
function downloadLogo() {
  // The concept brand book's horizontal logo (2026-12-09): graphite letters, the red lock mascot as the "o".
  const a = document.createElement("a"); a.href = "/brand/topguard-mascot-horizontal.svg"; a.download = "topguard-horizontal.svg"; a.click();
}
export function MxPress() {
  const t = useT();
  const colors: [string, string][] = [[t("Cream", "Krem", "Кремовый"), "#FFF9F4"], [t("Peach", "Şaftalı", "Персиковый"), "#FFE0D2"], [t("Red", "Qırmızı", "Красный"), "#F0483E"],
    [t("Graphite", "Qrafit", "Графит"), "#333333"], [t("Green (open only)", "Yaşıl (yalnız «açıq»)", "Зелёный (только «открыто»)"), "#2FA86A"], [t("Stone", "Daş", "Каменный"), "#B8B0A3"]];
  return (
    <MxLayout>
      <div className="sr">
        <PageTop title={t("Press kit.", "Mətbuat dəsti.", "Пресс-кит.")} lead={t("Our name, logo, colours and the facts about TopGuard, ready to use.", "Adımız, loqomuz, rənglərimiz və TopGuard haqqında faktlar, istifadəyə hazır.", "Наше имя, логотип, цвета и факты о TopGuard, готовые к использованию.")}
          motif={<div className="dy-press-logo"><Wordmark height={84} /></div>} />
        <Band title={t("About TopGuard", "TopGuard haqqında", "О TopGuard")}>
          <div className="dy-boiler">
            <p>{t("TopGuard pauses distracting apps by place, time and role, while calls, family messages and Emergency SOS always stay open. Parents set rules once; children can ask for more time, and parents answer in one tap. The family map shows the latest position only and keeps no history.",
              "TopGuard diqqəti yayındıran tətbiqləri yerə, vaxta və rola görə dayandırır, zənglər, ailə mesajları və təcili SOS isə həmişə açıq qalır. Valideynlər qaydaları bir dəfə qurur; uşaqlar əlavə vaxt istəyə bilər, valideynlər isə bir toxunuşla cavab verir. Ailə xəritəsi yalnız son mövqeyi göstərir və tarixçə saxlamır.",
              "TopGuard ставит на паузу отвлекающие приложения по месту, времени и роли, а звонки, сообщения семье и экстренный SOS всегда открыты. Родители задают правила один раз; дети могут попросить больше времени, а родители отвечают в одно касание. Карта семьи показывает только последнее местоположение и не хранит историю.")}</p>
            <p>{t("Work on TopGuard started on 8 November 2026. The app is available on iPhone and Android for families and schools, in Azerbaijani, Russian and English, with a web admin panel for school staff. TopGuard for companies is coming soon.",
              "TopGuard üzərində iş 8 noyabr 2026-da başlayıb. Tətbiq ailələr və məktəblər üçün iPhone və Android-də, Azərbaycan, rus və ingilis dillərində mövcuddur, məktəb əməkdaşları üçün isə veb idarə paneli var. Şirkətlər üçün TopGuard tezliklə.",
              "Работа над TopGuard началась 8 ноября 2026 года. Приложение доступно на iPhone и Android для семей и школ, на азербайджанском, русском и английском, а для сотрудников школ есть веб-панель управления. TopGuard для компаний скоро.")}</p>
          </div>
        </Band>
        <Band title={t("Logo and colours", "Loqo və rənglər", "Логотип и цвета")} tone="stone">
          <div className="dy-brand">
            <div className="dy-brand-logo"><Logo size={88} /><Wordmark height={48} /><button type="button" className="sr-btn" onClick={downloadLogo}><Ico n="arrow" s={16} />{t("Download the logo (SVG)", "Loqonu yükləyin (SVG)", "Скачать логотип (SVG)")}</button></div>
            <div className="dy-swatches">{colors.map(([n, c]) => <div key={c}><i style={{ background: c }} /><b>{n}</b><code>{c}</code></div>)}</div>
          </div>
          <p className="dy-fine">{t("Type: Nunito (Google Fonts, SIL Open Font License). Please don't stretch, recolour, rotate or retype the logo. The lock in the logo is our mascot, Top: its four faces show a phone's status.",
            "Şrift: Nunito (Google Fonts, SIL Open Font License). Zəhmət olmasa loqonu dartmayın, rəngini dəyişməyin, fırlatmayın və yenidən yazmayın. Loqodakı kilid maskotumuz Top-dur: onun dörd üzü telefonun vəziyyətini göstərir.",
            "Шрифт: Nunito (Google Fonts, SIL Open Font License). Пожалуйста, не растягивайте, не перекрашивайте, не поворачивайте и не перенабирайте логотип. Замок в логотипе — наш маскот Топ: его четыре лица показывают состояние телефона.")}</p>
        </Band>
        <Band title={t("Press questions", "Mətbuat sualları", "Вопросы прессы")} sub={t("Interviews, facts and screenshots: write to us and we'll reply by email.", "Müsahibələr, faktlar və ekran şəkilləri: bizə yazın, e-poçtla cavab verəcəyik.", "Интервью, факты и скриншоты: напишите нам, и мы ответим по почте.")}><Link to="/contact#meeting" className="sr-btn">{t("Contact us", "Bizimlə əlaqə", "Связаться с нами")}</Link></Band>
      </div>
    </MxLayout>
  );
}

/* ---------------- What's new ---------------- */
export function MxNews() {
  const t = useT();
  const steps = milestones(t);
  return (
    <MxLayout>
      <div className="sr">
        <PageTop title={t("What's new.", "Yeniliklər.", "Что нового.")} lead={t("Every step TopGuard has taken so far, newest first.", "TopGuard-ın indiyə qədər atdığı bütün addımlar, ən yenisi əvvəldə.", "Все шаги TopGuard на сегодня, сначала новые.")}
          motif={<div className="dy-news-dots" aria-hidden="true">{steps.map((m) => <i key={m[0]} />)}</div>} />
        <Band>
          <ol className="dy-log">
            {[...steps].reverse().map(([iso, d, s, note]) => (
              <li key={iso}><time dateTime={iso}>{d.includes("2026") ? d : d + " 2026"}</time><div><b>{s}</b><p>{note}</p></div></li>
            ))}
          </ol>
        </Band>
      </div>
    </MxLayout>
  );
}

/* ---------------- Status ---------------- */
export function MxStatus() {
  const t = useT();
  return (
    <MxLayout>
      <div className="sr">
        <PageTop title={t("Status.", "Status.", "Статус.")} lead={t("What is live, what is built and what is next. We keep this page honest rather than optimistic.", "Nə işləyir, nə hazırdır və sonra nə gəlir. Bu səhifəni nikbin yox, dürüst saxlayırıq.", "Что работает, что готово и что дальше. Мы держим эту страницу честной, а не оптимистичной.")} />
        <Band><StatusList /><Updated /></Band>
        <Band title={t("Something not working?", "Nəsə işləmir?", "Что-то не работает?")} sub={t("If the app or this website isn't behaving, tell us what you saw.", "Tətbiq və ya bu sayt düzgün işləmirsə, nə gördüyünüzü yazın.", "Если приложение или сайт ведут себя странно, расскажите, что вы увидели.")} tone="stone"><Link to="/contact" className="sr-btn">{t("Report a problem", "Problem bildirin", "Сообщить о проблеме")}</Link></Band>
      </div>
    </MxLayout>
  );
}

/* ---------------- Accessibility ---------------- */
export function MxAccessibility() {
  const t = useT();
  const items: [string, string][] = [
    [t("Keyboard", "Klaviatura", "Клавиатура"), t("Every link, button, menu and form on this website works with a keyboard, with a visible focus ring.", "Bu saytdakı hər keçid, düymə, menyu və forma klaviatura ilə işləyir, fokus halqası görünür.", "Все ссылки, кнопки, меню и формы на сайте работают с клавиатуры, с видимой рамкой фокуса.")],
    [t("Screen readers", "Ekran oxuyucuları", "Экранные дикторы"), t("Pictures of the app have text descriptions, and the language switch, menus and forms are labelled.", "Tətbiqin şəkillərinin mətn təsviri var, dil seçimi, menyular və formalar işarələnib.", "У изображений приложения есть текстовые описания, а переключатель языка, меню и формы подписаны.")],
    [t("Reduced motion", "Az hərəkət", "Меньше движения"), t("If your device asks for reduced motion, the moving pictures and the reveal animations stay still.", "Cihazınız az hərəkət istəyirsə, hərəkətli şəkillər və görünmə animasiyaları dayanır.", "Если устройство просит меньше движения, анимации и плавные появления останавливаются.")],
    [t("Three languages", "Üç dil", "Три языка"), t("The app and this website are in Azerbaijani, Russian and English. The Privacy Policy and Terms are in English for now.", "Tətbiq və bu sayt Azərbaycan, rus və ingilis dillərindədir. Məxfilik siyasəti və Şərtlər hələlik ingilis dilindədir.", "Приложение и сайт доступны на азербайджанском, русском и английском. Политика конфиденциальности и Условия пока на английском.")],
    [t("Readable text", "Oxunaqlı mətn", "Читаемый текст"), t("We aim for WCAG 2.2 AA contrast and text that can be zoomed to 200%.", "WCAG 2.2 AA kontrastına və 200%-ə qədər böyüdülə bilən mətnə çalışırıq.", "Мы стремимся к контрасту WCAG 2.2 AA и тексту, который можно увеличить до 200%.")],
  ];
  return (
    <MxLayout>
      <div className="sr">
        <PageTop title={t("Accessibility.", "Əlçatanlıq.", "Доступность.")} lead={t("TopGuard is for every family, school and workplace. This is how we build the website for everyone, and how to tell us when we miss.", "TopGuard hər ailə, məktəb və iş yeri üçündür. Saytı hər kəs üçün belə qururuq və nəyisə qaçırdıqda bizə belə yaza bilərsiniz.", "TopGuard для каждой семьи, школы и компании. Вот как мы делаем сайт для всех и как сообщить нам, если что-то упустили.")} />
        <Band><div className="dy-list two">{items.map(([h, p]) => <div key={h} className="dy-item"><b>{h}</b><p>{p}</p></div>)}</div><Updated /></Band>
        <Band title={t("Found a barrier?", "Maneə tapdınız?", "Нашли барьер?")} sub={t("Tell us the page and what got in the way. We'll reply by email.", "Hansı səhifə olduğunu və nəyin mane olduğunu yazın. E-poçtla cavab verəcəyik.", "Укажите страницу и что помешало. Мы ответим по почте.")} tone="stone"><Link to="/contact" className="sr-btn">{t("Contact us", "Bizimlə əlaqə", "Связаться с нами")}</Link></Band>
      </div>
    </MxLayout>
  );
}

/* ---------------- Delete account (the app stores link here) ---------------- */
export function MxDeleteAccount() {
  const t = useT();
  const steps = [
    t("Open TopGuard on your phone and open the parent pages with your PIN.", "Telefonunuzda TopGuard-ı açın və PIN ilə valideyn səhifələrinə keçin.", "Откройте TopGuard на телефоне и войдите на страницы родителя с помощью PIN."),
    t("Go to Settings, then Delete account.", "Parametrlər, sonra Hesabı sil bölməsinə keçin.", "Откройте «Настройки», затем «Удалить аккаунт»."),
    t("Read what will be deleted, type DELETE, then tap Delete my account and family.", "Nəyin silinəcəyini oxuyun, DELETE yazın, sonra Hesabımı və ailəmi sil düyməsinə toxunun.", "Прочитайте, что будет удалено, введите DELETE и нажмите «Удалить мой аккаунт и семью»."),
    t("Type your TopGuard PIN to confirm.", "Təsdiq üçün TopGuard PIN-inizi yazın.", "Введите PIN TopGuard для подтверждения."),
  ];
  const rows: [string, string][] = [
    [t("Your account, your family, its rules, places, activity, notices and the children's phones.", "Hesabınız, ailəniz, onun qaydaları, yerləri, fəaliyyəti, bildirişləri və uşaqların telefonları.", "Ваш аккаунт, семья, её правила, места, история, уведомления и телефоны детей."),
      t("Our database provider keeps a restore history for 6 hours. Deleted data drops out of it after that.", "Verilənlər bazası təminatçımız 6 saatlıq bərpa tarixçəsi saxlayır. Silinmiş məlumat bundan sonra oradan da çıxır.", "Наш провайдер базы данных хранит историю восстановления 6 часов. После этого удалённые данные исчезают и из неё.")],
    [t("What TopGuard saved about your family on your phone.", "TopGuard-ın telefonunuzda ailəniz haqqında saxladıqları.", "То, что TopGuard сохранил о вашей семье на телефоне."),
      t("The app and its access stay on each child's phone until you remove them there.", "Tətbiq və onun icazələri hər uşağın telefonunda siz oradan silənə qədər qalır.", "Приложение и его доступ остаются на телефоне каждого ребёнка, пока вы не удалите их там.")],
    [t("At a school a child's phone joined: the parents' names and phone numbers.", "Uşağın telefonunun qoşulduğu məktəbdə: valideynlərin adları və telefon nömrələri.", "В школе, к которой подключён телефон ребёнка: имена и номера телефонов родителей."),
      t("The school keeps its lesson reports with the child's first name. To ask for these to be removed, email us or ask the school.", "Məktəb dərs hesabatlarını uşağın adı ilə saxlayır. Onların silinməsi üçün bizə yazın və ya məktəbə müraciət edin.", "Школа хранит отчёты об уроках с именем ребёнка. Чтобы их удалили, напишите нам или обратитесь в школу.")],
  ];
  return (
    <MxLayout>
      <div className="sr">
        <PageTop title={t("Delete your account.", "Hesabınızı silin.", "Удаление аккаунта.")} lead={t("You can delete your TopGuard account and your family's data in the app. If you cannot open the app, email us and we will delete it for you.", "TopGuard hesabınızı və ailənizin məlumatlarını tətbiqdə silə bilərsiniz. Tətbiqi aça bilmirsinizsə, bizə yazın, biz silərik.", "Вы можете удалить аккаунт TopGuard и данные семьи в приложении. Если приложение не открывается, напишите нам, и мы удалим их за вас.")} />
        <Band id="in-the-app" title={t("In the app", "Tətbiqdə", "В приложении")} sub={t("Deleting cannot be undone.", "Silinmə geri qaytarıla bilməz.", "Удаление нельзя отменить.")}>
          <div className="dy-list">{steps.map((x, i) => <div key={i} className="dy-item"><b>{i + 1}</b><p>{x}</p></div>)}</div>
        </Band>
        <Band id="by-email" title={t("Ask us by email", "E-poçtla müraciət edin", "Запрос по почте")} sub={t("Write from the address you sign in with, with the subject \"Delete my TopGuard account\". We may ask a question to check the account is yours. We delete the account within 30 days and tell you when it is done.", "Daxil olduğunuz ünvandan \"Delete my TopGuard account\" mövzusu ilə yazın. Hesabın sizə aid olduğunu yoxlamaq üçün sual verə bilərik. Hesabı 30 gün ərzində silir və bitəndə sizə xəbər veririk.", "Напишите с адреса, с которым вы входите, с темой «Delete my TopGuard account». Мы можем задать вопрос, чтобы убедиться, что аккаунт ваш. Мы удаляем аккаунт в течение 30 дней и сообщаем, когда это сделано.")}>
          <p className="dy-fine"><a href="mailto:support@topguard.io?subject=Delete%20my%20TopGuard%20account">support@topguard.io</a></p>
        </Band>
        <Band id="what-is-deleted" title={t("What is deleted and what stays", "Nə silinir və nə qalır", "Что удаляется и что остаётся")}>
          <div className="dy-table">
            <div className="h"><span>{t("Deleted", "Silinir", "Удаляется")}</span><span>{t("What can stay, and why", "Nə qala bilər və niyə", "Что может остаться и почему")}</span></div>
            {rows.map(([a, b]) => <div key={a}><b>{a}</b><span>{b}</span></div>)}
          </div>
          <p className="dy-fine">{t("Read more in our", "Ətraflı:", "Подробнее в нашей")} <Link to="/privacy">{t("Privacy Policy", "Məxfilik siyasəti", "Политике конфиденциальности")}</Link>.</p>
          <Updated />
        </Band>
      </div>
    </MxLayout>
  );
}

/* ---------------- Cookies ---------------- */
export function MxCookies() {
  const t = useT();
  const browser = t("Your browser, until you clear it", "Brauzerinizdə, siz silənə qədər", "В вашем браузере, пока вы не очистите");
  const rows: [string, string, string][] = [
    [t("Language", "Dil", "Язык"), t("Remembers AZ, RU or EN.", "AZ, RU və ya EN seçiminizi yadda saxlayır.", "Запоминает AZ, RU или EN."), browser],
    [t("Top, our helper", "Top, köməkçimiz", "Топ, наш помощник"), t("Remembers where you moved Top and that you've already met.", "Top-u hara apardığınızı və artıq tanış olduğunuzu yadda saxlayır.", "Запоминает, куда вы передвинули Топа и что вы уже знакомы."), browser],
    [t("Sign-in (staff only)", "Giriş (yalnız əməkdaşlar)", "Вход (только сотрудники)"), t("Keeps school staff signed in to the admin panel, and remembers the panel's look.", "Məktəb əməkdaşlarını idarə panelində daxil olmuş saxlayır və panelin görünüşünü yadda saxlayır.", "Сохраняет вход сотрудников школы в панель управления и запоминает её вид."), t("Your browser, until you sign out", "Brauzerinizdə, çıxış edənə qədər", "В вашем браузере, пока вы не выйдете")],
    [t("Page history", "Səhifə tarixçəsi", "История страниц"), t("The last 40 pages opened here, used only to fix sign-in problems.", "Burada açılan son 40 səhifə, yalnız giriş problemlərini həll etmək üçün.", "Последние 40 открытых здесь страниц, только для решения проблем со входом."), t("Your browser only; never sent to us", "Yalnız brauzerinizdə; bizə göndərilmir", "Только в вашем браузере; нам не отправляется")],
  ];
  return (
    <MxLayout>
      <div className="sr">
        <PageTop title={t("Cookies.", "Kukilər.", "Файлы cookie.")} lead={t("This website uses no advertising or tracking cookies. It only remembers a few choices, in your own browser.", "Bu sayt reklam və ya izləmə kukilərindən istifadə etmir. O, yalnız bir neçə seçiminizi öz brauzerinizdə yadda saxlayır.", "Сайт не использует рекламные и отслеживающие cookie. Он лишь запоминает несколько ваших настроек в вашем браузере.")}
          motif={<div className="dy-zero"><b>0</b><span>{t("advertising or tracking cookies", "reklam və ya izləmə kukisi", "рекламных и отслеживающих cookie")}</span></div>} />
        <Band>
          <div className="dy-table">
            <div className="h"><span>{t("What", "Nə", "Что")}</span><span>{t("Why", "Niyə", "Зачем")}</span><span>{t("Where it stays", "Harada qalır", "Где хранится")}</span></div>
            {rows.map(([a, b, c]) => <div key={a}><b>{a}</b><span>{b}</span><span>{c}</span></div>)}
          </div>
          <p className="dy-fine">{t("You can clear these at any time in your browser's settings. See also our", "Bunları istənilən vaxt brauzerin parametrlərində silə bilərsiniz. Həmçinin baxın:", "Вы можете очистить их в любое время в настройках браузера. См. также нашу")} <Link to="/privacy">{t("Privacy Policy", "Məxfilik siyasəti", "Политику конфиденциальности")}</Link>.</p>
          <Updated />
        </Band>
      </div>
    </MxLayout>
  );
}
