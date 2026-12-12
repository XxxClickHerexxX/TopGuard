import type { ReactNode } from "react";
import { CarTripCard, FamilyTimeWindow, Ico, JoinCheckCard, LockScreenPhone, PersonalScreen } from "../site/mocks";
import { useT } from "../site/i18n";
import { Check, Faq, Fk, GetApp, MxLayout, Plate, ProductHero, Section, StoreButtons } from "./Layout";
import { AppShot } from "./pro";

type T = ReturnType<typeof useT>;
type DayStop = { time: string; title: string; text: string; points: string[]; art: ReactNode };

/* An evening with the example family. Where the real app has a screenshot in every language (public/app/shots),
   the page shows it; the drawn cards stay for the moments without one (EA 2026-12-11 "all pages need translation
   and update"). */
const day = (t: T): DayStop[] => [
  { time: t("Day one", "Birinci gün", "Первый день"), title: t("Every phone joins with a QR code.", "Hər telefon QR kodla qoşulur.", "Каждый телефон подключается по QR-коду."),
    text: t("A parent sets up the family once. Each phone joins by scanning a QR code, or with a 6-digit code, and the parent sees the exact phone before adding it.",
      "Valideyn ailəni bir dəfə qurur. Hər telefon QR kodu skan edərək və ya 6 rəqəmli kodla qoşulur, valideyn isə əlavə etməzdən əvvəl məhz hansı telefon olduğunu görür.",
      "Родитель создаёт семью один раз. Каждый телефон подключается по QR-коду или 6-значному коду, и родитель видит, какой именно это телефон, прежде чем добавить его."),
    points: [t("Two parents can run the family together", "İki valideyn ailəni birlikdə idarə edə bilər", "Двое родителей могут вести семью вместе"),
      t("Children, grandparents and other adults can all join", "Uşaqlar, nənə-babalar və digər böyüklər qoşula bilər", "Подключиться могут дети, бабушки, дедушки и другие взрослые"),
      t("Sign in with an email code, Google or Apple", "E-poçt kodu, Google və ya Apple ilə daxil olun", "Вход по коду на почту, через Google или Apple")],
    art: <div className="card-art"><JoinCheckCard /></div> },
  { time: "16:30", title: t("Rules run on time, by themselves.", "Qaydalar vaxtında, özü-özünə işləyir.", "Правила срабатывают вовремя, сами."),
    text: t("Dinner, Bedtime, Homework: pick the days, the hours and the people. Rules start and stop on each phone, even with TopGuard closed.",
      "Şam yeməyi, Yuxu vaxtı, Ev tapşırığı: günləri, saatları və insanları seçin. Qaydalar hər telefonda, TopGuard bağlı olsa belə, başlayır və bitir.",
      "Ужин, Отбой, Домашка: выберите дни, часы и людей. Правила включаются и выключаются на каждом телефоне, даже когда TopGuard закрыт."),
    points: [t("Different rules for different people", "Fərqli insanlar üçün fərqli qaydalar", "Разные правила для разных людей"),
      t("Holiday mode and “pause the rules tonight”", "Tətil rejimi və «bu axşam qaydalara fasilə»", "Режим каникул и «пауза правил на вечер»"),
      t("Lock everyone at a place, from 50 m to 2 km", "Məkanda hamını kilidləyin, 50 m-dən 2 km-ə qədər", "Блокировка всех в одном месте, от 50 м до 2 км")],
    art: <AppShot src="parent-rules" alt={t("The family's rules in the app", "Tətbiqdə ailə qaydaları", "Правила семьи в приложении")} /> },
  { time: "18:45", title: t("Car trip: only the people in the car.", "Avtomobil səfəri: yalnız maşındakılar.", "Поездка на машине: только те, кто в машине."),
    text: t("Save groups like “Car trip” or “Little ones” and lock just them, until you end it.",
      "«Avtomobil səfəri» və ya «Kiçiklər» kimi qruplar saxlayın və yalnız onları kilidləyin, siz bitirənə qədər.",
      "Сохраните группы вроде «Поездка на машине» или «Малыши» и блокируйте только их, пока не отмените."),
    points: [t("Lock or unlock one person or a group", "Bir nəfəri və ya qrupu kilidləyin, ya da açın", "Блокируйте и разблокируйте одного человека или группу"),
      t("Lock and unlock alerts only go to the people involved", "Kilid bildirişləri yalnız aidiyyəti olanlara gedir", "Уведомления о блокировке получают только те, кого она касается")],
    art: <div className="card-art"><CarTripCard /></div> },
  { time: "19:00", title: t("Dinner. Phones rest, calls still ring.", "Şam yeməyi. Telefonlar dincəlir, zənglər gəlir.", "Ужин. Телефоны отдыхают, звонки проходят."),
    text: t("On the child's phone, a clear card says what is paused and when it opens. Phone, Messages to family and SOS stay open.",
      "Uşağın telefonunda aydın kart nəyin dayandığını və nə vaxt açılacağını göstərir. Telefon, ailəyə mesajlar və SOS açıq qalır.",
      "На телефоне ребёнка понятная карточка показывает, что на паузе и когда откроется. Телефон, сообщения семье и SOS остаются открыты."),
    points: [t("The parent sees who is resting at a glance", "Valideyn kimin dincəldiyini bir baxışda görür", "Родитель сразу видит, чей телефон отдыхает"),
      t("A big SOS button on every screen", "Hər ekranda böyük SOS düyməsi", "Большая кнопка SOS на каждом экране"),
      t("Allowed websites keep working", "İcazəli saytlar işləməyə davam edir", "Разрешённые сайты продолжают работать")],
    art: <div className="pair" style={{ display: "flex", gap: 18 }}>
      <AppShot src="parent-family" alt={t("The parent's Family screen", "Valideynin Ailə ekranı", "Экран «Семья» у родителя")} />
      <AppShot src="child-home" alt={t("The child's phone during dinner", "Şam yeməyi zamanı uşağın telefonu", "Телефон ребёнка во время ужина")} /></div> },
  { time: "19:10", title: t("Aysel asks for 15 minutes.", "Aysel 15 dəqiqə istəyir.", "Айсель просит 15 минут."),
    text: t("Children ask instead of sneaking: the whole phone, five minutes, or one app, with a reason. It lands in the parent's Inbox.",
      "Uşaqlar gizlicə yox, soruşaraq istəyir: bütün telefon, beş dəqiqə və ya bir tətbiq, səbəbi ilə. Sorğu valideynin Gələnlər bölməsinə düşür.",
      "Дети не хитрят, а просят: весь телефон, пять минут или одно приложение, с причиной. Запрос приходит родителю во «Входящие»."),
    points: [t("Approve or decline with one swipe", "Bir sürüşdürmə ilə təsdiqləyin və ya rədd edin", "Одобрить или отклонить одним свайпом"),
      t("Ask for access to an app or a website", "Tətbiqə və ya sayta giriş istəyin", "Запрос доступа к приложению или сайту"),
      t("Notices to the family, marked Urgent when it matters", "Ailəyə bildirişlər, vacib olanda Təcili işarəsi ilə", "Уведомления для семьи, с пометкой «Срочно», когда это важно")],
    art: <div className="pair" style={{ display: "flex", gap: 18 }}>
      <AppShot src="child-ask" alt={t("Aysel asks for more time", "Aysel əlavə vaxt istəyir", "Айсель просит больше времени")} />
      <AppShot src="parent-inbox" alt={t("The parent's Inbox", "Valideynin Gələnlər bölməsi", "«Входящие» у родителя")} /></div> },
  { time: "19:12", title: t("Family time, with a countdown everywhere.", "Ailə vaxtı, hər yerdə geri sayımla.", "Семейное время, с обратным отсчётом везде."),
    text: t("Start family time and the phones near you pause. The countdown lives on the Lock Screen and in the Dynamic Island.",
      "Ailə vaxtını başladın, yaxınlığınızdakı telefonlar dayansın. Geri sayım kilid ekranında və Dynamic Island-da görünür.",
      "Включите семейное время, и телефоны рядом с вами встанут на паузу. Обратный отсчёт виден на экране блокировки и в Dynamic Island."),
    points: [t("Add or take away 10 minutes", "10 dəqiqə əlavə edin və ya azaldın", "Добавьте или уберите 10 минут"),
      t("Shrink the window to a pill", "Pəncərəni kiçik düyməyə çevirin", "Сверните окно в небольшую плашку"),
      t("Buttons on the Lock Screen: ask for time, lock again", "Kilid ekranında düymələr: vaxt istə, yenidən kilidlə", "Кнопки на экране блокировки: попросить время, заблокировать снова")],
    art: <div className="pair" style={{ display: "flex", gap: 18 }}><FamilyTimeWindow /><LockScreenPhone /></div> },
  { time: "19:30", title: t("Talk like a family, not a group of strangers.", "Yad qrup kimi yox, ailə kimi danışın.", "Общайтесь как семья, а не как чат незнакомцев."),
    text: t("A family chat with photos, voice notes, polls, reactions and replies, plus private chats and extra groups.",
      "Şəkillər, səsli mesajlar, sorğular, reaksiyalar və cavablarla ailə çatı, üstəlik şəxsi çatlar və əlavə qruplar.",
      "Семейный чат с фото, голосовыми, опросами, реакциями и ответами, а ещё личные чаты и дополнительные группы."),
    points: [t("Seen-by ticks, pins and search", "Kim gördü işarələri, sancaqlar və axtarış", "Отметки о прочтении, закрепы и поиск"),
      t("View-once photos and “where I am” cards", "Bir dəfəlik şəkillər və «Mən haradayam» kartları", "Одноразовые фото и карточки «Где я»"),
      t("Profile pictures for everyone", "Hər kəs üçün profil şəkli", "Фото профиля у каждого")],
    art: <AppShot src="parent-chat" alt={t("Family chats", "Ailə çatları", "Семейные чаты")} /> },
  { time: "20:30", title: t("Where everyone is, right now.", "Hamı indi haradadır.", "Где все прямо сейчас."),
    text: t("The family map shows each phone's latest position, “At Home” or “Out of zone”, and when people arrive or leave.",
      "Ailə xəritəsi hər telefonun son mövqeyini, «Evdə» və ya «Zonadan kənarda» olduğunu, kimin gəlib-getdiyini göstərir.",
      "Карта семьи показывает последнее местоположение каждого телефона, «Дома» или «Вне зоны», и когда кто пришёл или ушёл."),
    points: [t("Latest position only, no history", "Yalnız son mövqe, tarixçə yoxdur", "Только последнее местоположение, без истории"),
      t("Only your family sees it, and every phone says so", "Onu yalnız ailəniz görür və hər telefon bunu bildirir", "Её видит только ваша семья, и каждый телефон об этом сообщает"),
      t("A parent is told if TopGuard is removed or a phone goes quiet for a day", "TopGuard silinsə və ya telefon bir gün əlaqəyə çıxmasa, valideynə bildirilir", "Родитель узнает, если TopGuard удалят или телефон сутки не выйдет на связь")],
    art: <AppShot src="parent-map" alt={t("The family map", "Ailə xəritəsi", "Карта семьи")} /> },
];

const index = (t: T): [string, [string, string][]][] => [
  [t("Pausing phones", "Telefonları dayandırmaq", "Пауза для телефонов"), [
    [t("Family time", "Ailə vaxtı", "Семейное время"), t("Pause phones near the parent, with −10 / +10 minutes", "Valideynin yanındakı telefonları dayandırın, −10 / +10 dəqiqə ilə", "Пауза для телефонов рядом с родителем, с −10 / +10 минут")],
    [t("Lock now", "İndi kilidlə", "Заблокировать"), t("One person, a group, or everyone, until you end it", "Bir nəfər, qrup və ya hamı, siz bitirənə qədər", "Один человек, группа или все, пока вы не отмените")],
    [t("Rules", "Qaydalar", "Правила"), t("Dinner, Bedtime, Homework: days, hours and people", "Şam yeməyi, Yuxu vaxtı, Ev tapşırığı: günlər, saatlar və insanlar", "Ужин, Отбой, Домашка: дни, часы и люди")],
    [t("Places", "Məkanlar", "Места"), t("Lock everyone inside a place, 50 m to 2 km", "Məkanın içində hamını kilidləyin, 50 m-dən 2 km-ə qədər", "Блокировка всех внутри места, от 50 м до 2 км")],
    [t("Groups and car trips", "Qruplar və avtomobil səfərləri", "Группы и поездки на машине"), t("Save groups and lock only them", "Qrupları saxlayın və yalnız onları kilidləyin", "Сохраняйте группы и блокируйте только их")],
    [t("Holiday mode", "Tətil rejimi", "Режим каникул"), t("Pause the rules tonight, for 3 days or a week", "Qaydalara bu axşam, 3 günlük və ya bir həftəlik fasilə verin", "Пауза правил на вечер, на 3 дня или на неделю")],
  ]],
  [t("Asking and answering", "Soruşmaq və cavab vermək", "Просьбы и ответы"), [
    [t("Ask for time", "Vaxt istə", "Попросить время"), t("Whole phone, 5 minutes or one app, with a reason", "Bütün telefon, 5 dəqiqə və ya bir tətbiq, səbəbi ilə", "Весь телефон, 5 минут или одно приложение, с причиной")],
    [t("Ask for access", "Giriş istə", "Запросить доступ"), t("An app or a website, approved by a parent", "Tətbiq və ya sayt, valideynin təsdiqi ilə", "Приложение или сайт, с одобрения родителя")],
    [t("Inbox", "Gələnlər", "Входящие"), t("Every request and update in one list", "Bütün sorğular və yeniliklər bir siyahıda", "Все запросы и новости в одном списке")],
    [t("Notices", "Bildirişlər", "Уведомления"), t("Family announcements, Urgent when it matters, with “OK” receipts", "Ailə elanları, vacib olanda Təcili, «Oldu» cavabları ilə", "Объявления для семьи, «Срочно», когда важно, с ответом «Ок»")],
  ]],
  [t("Together", "Birlikdə", "Вместе"), [
    [t("Family map", "Ailə xəritəsi", "Карта семьи"), t("Latest position, At Home or Out of zone, arrive and leave", "Son mövqe, Evdə və ya Zonadan kənarda, gəliş və gediş", "Последнее местоположение, Дома или Вне зоны, приход и уход")],
    [t("Family chat", "Ailə çatı", "Семейный чат"), t("Groups and private chats, photos, voice notes, polls, reactions, replies", "Qruplar və şəxsi çatlar, şəkillər, səsli mesajlar, sorğular, reaksiyalar, cavablar", "Группы и личные чаты, фото, голосовые, опросы, реакции, ответы")],
    [t("Profile pictures", "Profil şəkilləri", "Фото профиля"), t("For everyone in the family", "Ailədə hər kəs üçün", "У каждого в семье")],
  ]],
  [t("On the phone", "Telefonda", "На телефоне"), [
    [t("Lock Screen and Dynamic Island", "Kilid ekranı və Dynamic Island", "Экран блокировки и Dynamic Island"), t("A live countdown with buttons for each role", "Hər rol üçün düymələri olan canlı geri sayım", "Живой отсчёт с кнопками для каждой роли")],
    [t("Allowed websites", "İcazəli saytlar", "Разрешённые сайты"), t("Websites that keep working during a lock", "Kilid zamanı işləməyə davam edən saytlar", "Сайты, которые работают во время блокировки")],
    [t("This week", "Bu həftə", "На этой неделе"), t("Minutes locked and tries to open paused apps", "Kilidli dəqiqələr və dayandırılmış tətbiqləri açma cəhdləri", "Минуты блокировки и попытки открыть приложения на паузе")],
  ]],
  [t("Safety", "Təhlükəsizlik", "Безопасность"), [
    [t("Open during locks", "Kilid zamanı açıq", "Открыто при блокировке"), t("Phone, Messages to family and Emergency SOS", "Telefon, ailəyə mesajlar və təcili SOS", "Телефон, сообщения семье и экстренный SOS")],
    [t("Emergency screen", "Təcili ekran", "Экран экстренной помощи"), t("Parents' numbers and the emergency number, one tap away", "Valideynlərin nömrələri və təcili nömrə, bir toxunuşla", "Номера родителей и экстренный номер в одно касание")],
    [t("Removal alerts", "Silinmə bildirişləri", "Оповещения об удалении"), t("Parents hear if TopGuard is removed or a phone goes quiet", "TopGuard silinsə və ya telefon susarsa, valideynlər xəbər tutur", "Родители узнают, если TopGuard удалят или телефон замолчит")],
    [t("Leaving needs a parent", "Çıxmaq üçün valideyn lazımdır", "Выход только с разрешения родителя"), t("A phone can't quietly leave the family", "Telefon ailədən xəbərsiz çıxa bilməz", "Телефон не может тихо выйти из семьи")],
  ]],
  [t("Setting up", "Quraşdırma", "Настройка"), [
    [t("Join with a QR code", "QR kodla qoşulma", "Подключение по QR-коду"), t("The parent confirms the exact phone", "Valideyn məhz hansı telefon olduğunu təsdiqləyir", "Родитель подтверждает, какой это телефон")],
    [t("Two parents", "İki valideyn", "Двое родителей"), t("Run the family together", "Ailəni birlikdə idarə edin", "Ведите семью вместе")],
    [t("Sign in your way", "İstədiyiniz kimi daxil olun", "Вход как удобно"), t("Email code, Google or Sign in with Apple", "E-poçt kodu, Google və ya Apple ilə giriş", "Код на почту, Google или вход с Apple")],
    [t("Welcome back", "Yenidən xoş gəlmisiniz", "С возвращением"), t("A reinstalled phone rejoins its family", "Yenidən quraşdırılan telefon öz ailəsinə qayıdır", "Переустановленный телефон возвращается в свою семью")],
  ]],
];

export function MxFamilies() {
  const t = useT();
  const strategies: [string, string][] = [["clock", t("Timer", "Taymer", "Таймер")], ["calendar", t("Schedule", "Cədvəl", "Расписание")], ["nfc", t("NFC tag", "NFC etiketi", "NFC-метка")],
    ["sparkle", t("QR code", "QR kod", "QR-код")], ["pause", t("Breaks", "Fasilələr", "Перерывы")], ["globe", t("Website blocking", "Saytların bloklanması", "Блокировка сайтов")], ["sos", t("Emergency unlocks", "Təcili kilid açmalar", "Экстренные разблокировки")]];
  return (
    <MxLayout>
      <ProductHero
        tag={<Plate status="now">{t("Families · on iPhone and Android", "Ailələr · iPhone və Android-də", "Семьи · на iPhone и Android")}</Plate>}
        title={<>{t("Calmer evenings.", "Sakit axşamlar.", "Спокойные вечера.")} <span className="tone">{t("Every phone.", "Hər telefonda.", "На каждом телефоне.")}</span></>}
        lead={t("Rules that run on time, family time with one tap, a family map and chat. Kids ask, parents decide.",
          "Vaxtında işləyən qaydalar, bir toxunuşla ailə vaxtı, ailə xəritəsi və çat. Uşaqlar istəyir, valideynlər qərar verir.",
          "Правила, которые срабатывают вовремя, семейное время в одно касание, карта семьи и чат. Дети просят, родители решают.")}
        phones={[<AppShot key="a" src="parent-family" alt={t("A parent's TopGuard", "Valideynin TopGuard-ı", "TopGuard у родителя")} />,
          <AppShot key="b" src="child-home" alt={t("A child's TopGuard during dinner", "Şam yeməyi zamanı uşağın TopGuard-ı", "TopGuard ребёнка во время ужина")} />,
          <AppShot key="c" src="child-ask" alt={t("A child asks for more time", "Uşaq əlavə vaxt istəyir", "Ребёнок просит больше времени")} />]}>
        <div className="mx-actions"><StoreButtons /><a href="#day" className="mx-more">{t("See a family evening", "Ailə axşamına baxın", "Посмотреть семейный вечер")} <Ico n="arrow" s={16} /></a></div>
      </ProductHero>

      <Section id="day" title={t("An evening with the Məmmədovs.", "Məmmədovlarla bir axşam.", "Вечер с Мамедовыми.")}
        intro={t("Example family: the Məmmədovs. Screens from the real app, with example names and data.", "Nümunə ailə: Məmmədovlar. Ekranlar real tətbiqdəndir, adlar və məlumatlar nümunədir.", "Пример семьи: Мамедовы. Экраны из настоящего приложения, имена и данные примерные.")}>
        <div className="mx-day">
          {day(t).map((d) => (
            <div key={d.time} className="mx-day-stop">
              <span className="mx-day-time">{d.time}</span>
              <span className="mx-day-dot" aria-hidden="true" />
              <div className="mx-day-copy">
                <h3>{d.title}</h3>
                <p>{d.text}</p>
                <ul>{d.points.map((p) => <li key={p}><Check s={17} /><span>{p}</span></li>)}</ul>
              </div>
              <div className="mx-day-art"><Fk>{d.art}</Fk></div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="features" alt title={t("Everything families get.", "Ailələrin aldığı hər şey.", "Всё, что получает семья.")} center intro={t("All of this is in the app today.", "Bunların hamısı bu gün tətbiqdə var.", "Всё это уже есть в приложении.")}>
        <div className="mx-index">
          {index(t).map(([g, items]) => (
            <div key={g} className="mx-index-group">
              <h3>{g}</h3>
              <ul>{items.map(([b, s]) => <li key={b}><b>{b}</b><span>{s}</span></li>)}</ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="just-me">
        <div className="mx-branch">
          <div>
            <Plate status="now">{t("My focus · in the same app", "Mənim fokusum · eyni tətbiqdə", "Мой фокус · в том же приложении")}</Plate>
            <h2 style={{ marginTop: 16 }}>{t("Focus on your own terms.", "Öz qaydalarınızla fokuslanın.", "Фокус на ваших условиях.")}</h2>
            <p className="mx-lead" style={{ marginTop: 18 }}>{t("Not everyone needs a family. Build focus profiles for yourself and choose how hard they are to stop.",
              "Hər kəsə ailə lazım deyil. Özünüz üçün fokus profilləri qurun və onları dayandırmağın nə qədər çətin olacağını seçin.",
              "Не всем нужна семья. Создайте профили фокуса для себя и выберите, насколько сложно их остановить.")}</p>
            <div className="mx-strategies">
              {strategies.map(([i, s]) => <span key={i}><Ico n={i} s={16} />{s}</span>)}
            </div>
            <ul style={{ listStyle: "none", padding: 0, margin: "22px 0 0", display: "flex", flexDirection: "column", gap: 10 }}>
              {[t("Start and stop a lock by tapping an NFC tag or scanning a QR code", "Kilidi NFC etiketinə toxunaraq və ya QR kodu skan edərək başladın və bitirin", "Включайте и выключайте блокировку касанием NFC-метки или сканированием QR-кода"),
                t("Timed breaks and a few emergency unlocks every four weeks", "Vaxtlı fasilələr və hər dörd həftədə bir neçə təcili kilid açma", "Перерывы по времени и несколько экстренных разблокировок раз в четыре недели"),
                t("Lost your tag? A 24-hour wait ends the lock safely", "Etiketi itirmisiniz? 24 saat gözlədikdən sonra kilid təhlükəsiz bitir", "Потеряли метку? Через 24 часа ожидания блокировка безопасно закончится")].map((p) => (
                <li key={p} style={{ display: "grid", gridTemplateColumns: "22px 1fr", gap: 8, color: "var(--mx-muted)" }}><span style={{ color: "var(--mx-green-text)" }}><Check s={17} /></span>{p}</li>
              ))}
            </ul>
          </div>
          <div className="mx-branch-art"><Fk><PersonalScreen /></Fk></div>
        </div>
      </Section>

      <Section title={t("Family questions", "Ailə sualları", "Вопросы семей")}>
        <Faq items={[
          [t("Do the children need their own phone?", "Uşaqların öz telefonu olmalıdırmı?", "Нужен ли детям свой телефон?"),
            t("Yes, each person who should be locked needs an iPhone or Android phone with TopGuard. Parents use the same app on their own phones.",
              "Bəli, kilidlənməli olan hər kəsin TopGuard quraşdırılmış iPhone və ya Android telefonu olmalıdır. Valideynlər eyni tətbiqi öz telefonlarında istifadə edir.",
              "Да, каждому, чей телефон нужно блокировать, нужен iPhone или Android с TopGuard. Родители пользуются тем же приложением на своих телефонах.")],
          [t("Can a child turn it off?", "Uşaq bunu söndürə bilərmi?", "Может ли ребёнок это отключить?"),
            t("During a family lock a phone can't switch out of the family, and leaving the family needs a parent's OK. If TopGuard is removed from a phone, or a phone goes quiet for a day, the parents get a notification.",
              "Ailə kilidi zamanı telefon ailədən çıxa bilməz, ailədən çıxmaq üçün isə valideynin icazəsi lazımdır. TopGuard telefondan silinərsə və ya telefon bir gün əlaqəyə çıxmazsa, valideynlərə bildiriş gəlir.",
              "Во время семейной блокировки телефон не может выйти из семьи, а для выхода из семьи нужно согласие родителя. Если TopGuard удалят с телефона или телефон сутки не выходит на связь, родители получат уведомление.")],
          [t("Does TopGuard read messages or track browsing?", "TopGuard mesajları oxuyur və ya baxılan saytları izləyirmi?", "Читает ли TopGuard сообщения или следит за сайтами?"),
            t("No. TopGuard pauses apps and never sees what is inside them. The family chat stays inside your family.",
              "Xeyr. TopGuard tətbiqləri dayandırır, amma onların içində nə olduğunu heç vaxt görmür. Ailə çatı yalnız ailənizin daxilində qalır.",
              "Нет. TopGuard ставит приложения на паузу и никогда не видит, что внутри них. Семейный чат остаётся внутри семьи.")],
          [t("What happens in an emergency?", "Təcili vəziyyətdə nə olur?", "Что будет в экстренной ситуации?"),
            t("Calls, Messages to family and Emergency SOS keep working. The Emergency screen lists the parents' numbers and the local emergency number.",
              "Zənglər, ailəyə mesajlar və təcili SOS həmişə işləyir. Təcili ekranda valideynlərin nömrələri və yerli təcili yardım nömrəsi var.",
              "Звонки, сообщения семье и экстренный SOS работают. На экране экстренной помощи есть номера родителей и местный экстренный номер.")],
        ]} />
      </Section>

      <GetApp />
    </MxLayout>
  );
}
