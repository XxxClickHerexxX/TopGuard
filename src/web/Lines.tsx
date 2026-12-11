import type { ReactNode } from "react";
import { Ico, LockScreenPhone } from "../site/mocks";
import { useT } from "../site/i18n";
import { PanelWindow, StaffToday, StudentEarlyLeave, StudentLesson, WorkShiftConcept } from "./screens";
import { Check, ContactForm, Dot, Faq, Fk, MxLayout, Plate, ProductHero, Section } from "./Layout";
import { AppShot } from "./pro";
import { DashboardPeek } from "./blocks";

function PageHero({ status, statusText, title, lead, cta, ctaHref = "#contact", second, phones }: {
  status: "now" | "next" | "later" | "build"; statusText: string; title: ReactNode; lead: ReactNode; cta: string; ctaHref?: string; second?: [string, string]; phones: ReactNode[];
  photo?: string; alt?: string; focus?: string;
}) {
  return (
    <ProductHero tag={<Plate status={status}>{statusText}</Plate>} title={title} lead={lead} phones={phones}>
      <div className="mx-actions">
        <a href={ctaHref} className="mx-btn">{cta}</a>
        {second && <a href={second[1]} className="mx-more">{second[0]} <Ico n="arrow" s={16} /></a>}
      </div>
    </ProductHero>
  );
}

function DayLine({ stops }: { stops: { time: string; title: string; text: string; points: string[]; art: ReactNode }[] }) {
  return (
    <div className="mx-day">
      {stops.map((d) => (
        <div key={d.time} className="mx-day-stop">
          <span className="mx-day-time">{d.time}</span>
          <span className="mx-day-dot" aria-hidden="true" />
          <div className="mx-day-copy">
            <h3>{d.title}</h3><p>{d.text}</p>
            <ul>{d.points.map((p) => <li key={p}><Check s={17} /><span>{p}</span></li>)}</ul>
          </div>
          <div className="mx-day-art">{d.art}</div>
        </div>
      ))}
    </div>
  );
}

/* ===================== Schools ===================== */
export function MxSchools() {
  const t = useT();
  return (
    <MxLayout>
      <PageHero status="now" statusText={t("Schools · available now", "Məktəblər · artıq mövcuddur", "Школы · уже доступно")}
        title={<>{t("Lessons without phones.", "Telefonsuz dərslər.", "Уроки без телефонов.")} <span className="tone">{t("No pouches.", "Kisəsiz.", "Без чехлов.")}</span></>}
        lead={t("Phones rest in lessons, inside the school zone. Calls home always work.", "Telefonlar dərslərdə, məktəb ərazisində dincəlir. Evə zənglər həmişə işləyir.", "Телефоны отдыхают на уроках, на территории школы. Звонки домой работают всегда.")}
        cta={t("Book a meeting", "Görüş təyin edin", "Записаться на встречу")} second={[t("See a school day", "Məktəb gününə baxın", "Посмотреть школьный день"), "#day"]} phones={[<StaffToday key="a" />, <StudentLesson key="b" />, <StudentEarlyLeave key="c" />]} />

      <Section id="day" title={t("A school day with TopGuard.", "TopGuard ilə bir məktəb günü.", "Школьный день с TopGuard.")}
        intro={t("Example school and names. Screens are drawn from the student, staff and admin panel screens that are built today.", "Nümunə məktəb və adlar. Ekranlar bu gün hazır olan şagird, əməkdaş və idarə paneli ekranlarından çəkilib.", "Пример школы и имён. Экраны нарисованы по уже готовым экранам ученика, сотрудника и панели управления.")}>
        <DayLine stops={[
          { time: t("Week one", "Birinci həftə", "Первая неделя"), title: t("Every phone is approved in person.", "Hər telefon üzbəüz təsdiqlənir.", "Каждый телефон подтверждают лично."),
            text: t("A student signs in with the school email. The phone shows a 6-digit code, and a staff member approves it face to face. That phone then stays bound to that student.",
              "Şagird məktəb e-poçtu ilə daxil olur. Telefon 6 rəqəmli kod göstərir, əməkdaş onu üzbəüz təsdiqləyir. Bundan sonra həmin telefon həmin şagirdə bağlı qalır.",
              "Ученик входит со школьной почтой. Телефон показывает 6-значный код, и сотрудник подтверждает его лично. После этого телефон закреплён за учеником."),
            points: [t("One approved phone per student", "Hər şagirdə bir təsdiqli telefon", "Один подтверждённый телефон на ученика"),
              t("Only staff can unbind a lost or replaced phone", "İtirilmiş və ya dəyişdirilmiş telefonu yalnız əməkdaş ayıra bilər", "Отвязать потерянный или заменённый телефон может только сотрудник"),
              t("Leaving the school needs the school's release", "Məktəbdən çıxmaq üçün məktəbin icazəsi lazımdır", "Чтобы выйти из школы, нужно разрешение школы")],
            art: <Fk><StaffToday /></Fk> },
          { time: "08:30", title: t("Lessons start. Phones rest.", "Dərslər başlayır. Telefonlar dincəlir.", "Уроки начались. Телефоны отдыхают."),
            text: t("The lock runs only in lesson times and only inside the school zone. A daily check confirms TopGuard is still on every phone, with nothing for the student to do.",
              "Kilid yalnız dərs saatlarında və yalnız məktəb ərazisində işləyir. Gündəlik yoxlama TopGuard-ın hər telefonda olduğunu təsdiqləyir, şagirdin heç nə etməsinə ehtiyac yoxdur.",
              "Блокировка работает только во время уроков и только на территории школы. Ежедневная проверка подтверждает, что TopGuard стоит на каждом телефоне, ученику ничего делать не нужно."),
            points: [t("Lesson times per class or group", "Hər sinif və ya qrup üçün dərs saatları", "Расписание уроков для каждого класса или группы"),
              t("School apps and web apps stay open", "Məktəb tətbiqləri və veb tətbiqlər açıq qalır", "Школьные приложения и веб-приложения остаются открыты"),
              t("Breaks open apps again, on time", "Tənəffüsdə tətbiqlər vaxtında yenidən açılır", "На переменах приложения вовремя открываются")],
            art: <Fk><StudentLesson /></Fk> },
          { time: "11:02", title: t("Staff see the whole school, live.", "Əməkdaşlar bütün məktəbi canlı görür.", "Сотрудники видят всю школу в реальном времени."),
            text: t("The admin panel shows every class: locked, outside the zone, no signal. Issues get 15 minutes to fix before anything is recorded.",
              "İdarə paneli hər sinfi göstərir: kilidli, ərazidən kənarda, siqnal yoxdur. Nəsə qeydə alınmazdan əvvəl problemi həll etmək üçün 15 dəqiqə verilir.",
              "Панель управления показывает каждый класс: заблокирован, вне зоны, нет сигнала. На исправление даётся 15 минут, прежде чем что-то запишется."),
            points: [t("A dead battery shows as “battery was 3%”, not cheating", "Boş batareya fırıldaq kimi yox, «batareya 3% idi» kimi göstərilir", "Севшая батарея показывается как «батарея была 3%», а не как обман"),
              t("Violations move from Open to Parent notified to Resolved", "Pozuntular Açıq → Valideynə bildirildi → Həll olundu yolunu keçir", "Нарушения проходят путь: Открыто → Родитель уведомлён → Решено"),
              t("Students can say “This is a mistake” from their phone", "Şagird telefonundan «Bu səhvdir» deyə bilər", "Ученик может нажать «Это ошибка» на своём телефоне")],
            art: <PanelWindow /> },
          { time: "12:40", title: t("Early leave, with a code at the gate.", "Erkən çıxış, darvazada kodla.", "Ранний уход с кодом на проходной."),
            text: t("Staff approve a reason and a time. The student shows a short code at the gate, security checks it, and no violation is recorded.",
              "Əməkdaş səbəbi və vaxtı təsdiqləyir. Şagird darvazada qısa kod göstərir, mühafizə onu yoxlayır və heç bir pozuntu yazılmır.",
              "Сотрудник подтверждает причину и время. Ученик показывает короткий код на проходной, охрана проверяет его, и нарушение не записывается."),
            points: [t("Attendance marks per lesson", "Hər dərs üçün davamiyyət qeydi", "Отметки посещаемости на каждом уроке"),
              t("Notices to the whole school or one class", "Bütün məktəbə və ya bir sinfə bildirişlər", "Уведомления для всей школы или одного класса"),
              t("Students see changes as notices on their phone", "Şagirdlər dəyişiklikləri telefonlarında bildiriş kimi görür", "Ученики видят изменения как уведомления на телефоне")],
            art: <Fk><StudentEarlyLeave /></Fk> },
        ]} />
      </Section>

      <Section title={t("Roles that match a real school.", "Real məktəbə uyğun rollar.", "Роли, как в настоящей школе.")}
        intro={t("Each person signs in to the same app or the web panel and sees only what their role needs.", "Hər kəs eyni tətbiqə və ya veb panelə daxil olur və yalnız öz roluna lazım olanı görür.", "Каждый входит в одно и то же приложение или веб-панель и видит только то, что нужно его роли.")}>
        <div className="mx-roles">
          {[
            [t("Principal", "Direktor", "Директор"), t("The whole school, staff, settings and the school zone.", "Bütün məktəb, əməkdaşlar, parametrlər və məktəb ərazisi.", "Вся школа, сотрудники, настройки и территория школы.")],
            [t("Deputy director", "Direktor müavini", "Заместитель директора"), t("The whole school day without the setup screens.", "Quraşdırma ekranları olmadan bütün məktəb günü.", "Весь школьный день без экранов настройки.")],
            [t("IT admin", "İT administratoru", "ИТ-администратор"), t("Phone approvals, allowed apps, schedules and staff accounts.", "Telefon təsdiqləri, icazəli tətbiqlər, cədvəllər və əməkdaş hesabları.", "Подтверждение телефонов, разрешённые приложения, расписания и аккаунты сотрудников.")],
            [t("Teachers and homeroom teachers", "Müəllimlər və sinif rəhbərləri", "Учителя и классные руководители"), t("Their classes live, attendance and notices.", "Öz sinifləri canlı, davamiyyət və bildirişlər.", "Свои классы в реальном времени, посещаемость и уведомления.")],
            [t("Security", "Mühafizə", "Охрана"), t("Early-leave passes at the gate.", "Darvazada erkən çıxış icazələri.", "Пропуска на ранний уход на проходной.")],
            [t("Reception", "Qəbul", "Ресепшен"), t("Early leave and attendance at the front desk.", "Qəbulda erkən çıxış və davamiyyət.", "Ранний уход и посещаемость на стойке.")],
          ].map(([b, p]) => <div key={b} className="mx-role"><b>{b}</b><p>{p}</p></div>)}
        </div>
      </Section>

      {/* The working panel demo moved here from How it works (2026-12-11): that page is for families now. */}
      <div className="sr"><section className="sr-sec dark" id="dashboard"><div className="mx-wrap">
        <h2 className="sr-h2">{t("One panel for the whole school.", "Bütün məktəb üçün bir panel.", "Одна панель для всей школы.")}</h2>
        <p className="sr-sub">{t("Staff see who is locked, who is outside the zone, and what needs an answer.", "İşçilər kimin kilidli, kimin zonadan kənar olduğunu və nəyə cavab lazım olduğunu görür.", "Сотрудники видят, кто заблокирован, кто вне зоны и что ждёт ответа.")}</p>
        <DashboardPeek />
      </div></section></div>

      <Section alt title={t("Everything schools get.", "Məktəblərin aldığı hər şey.", "Всё, что получает школа.")} intro={t("In the app and the web panel today.", "Bu gün tətbiqdə və veb paneldə.", "Уже сегодня в приложении и веб-панели.")}>
        <div className="mx-index">
          {([
            [t("Where and when", "Harada və nə vaxt", "Где и когда"), [
              [t("School zone", "Məktəb ərazisi", "Территория школы"), t("Drawn on a map; admins can grow or shrink it", "Xəritədə çəkilir; adminlər onu böyüdə və ya kiçildə bilər", "Рисуется на карте; администраторы могут её расширить или сузить")],
              [t("Lesson times", "Dərs saatları", "Время уроков"), t("Per class or group, with breaks", "Hər sinif və ya qrup üçün, tənəffüslərlə", "Для каждого класса или группы, с переменами")],
              [t("Schools, universities, course centres", "Məktəblər, universitetlər, kurs mərkəzləri", "Школы, вузы, учебные центры"), t("Each with its own structure", "Hər birinin öz quruluşu ilə", "У каждого своя структура")]]],
            [t("Phones", "Telefonlar", "Телефоны"), [
              [t("In-person approval", "Üzbəüz təsdiq", "Подтверждение лично"), t("A 6-digit code, one phone per student", "6 rəqəmli kod, hər şagirdə bir telefon", "6-значный код, один телефон на ученика")],
              [t("Daily check", "Gündəlik yoxlama", "Ежедневная проверка"), t("Confirms TopGuard is still installed, silently", "TopGuard-ın quraşdırılı qaldığını səssizcə təsdiqləyir", "Тихо подтверждает, что TopGuard всё ещё установлен")],
              [t("Always Allowed check", "«Həmişə icazəli» yoxlaması", "Проверка «Всегда разрешено»"), t("A screenshot check that nothing extra stays open", "Artıq heç nəyin açıq qalmadığını ekran şəkli ilə yoxlama", "Проверка по скриншоту, что лишнего ничего не открыто")]]],
            [t("Fairness", "Ədalət", "Справедливость"), [
              [t("15 minutes to fix", "Düzəltmək üçün 15 dəqiqə", "15 минут на исправление"), t("Before leaving the zone or turning off Screen Time counts", "Ərazidən çıxmaq və ya Screen Time-ı söndürmək sayılmazdan əvvəl", "Прежде чем уход из зоны или отключение «Экранного времени» засчитается")],
              [t("Battery and Low Power", "Batareya və enerjiyə qənaət", "Батарея и режим энергосбережения"), t("So a dead phone isn't treated as cheating", "Batareyası bitmiş telefon fırıldaq sayılmasın deyə", "Чтобы севший телефон не считался обманом")],
              [t("Disputes", "Etirazlar", "Оспаривание"), t("Students can say “This is a mistake”", "Şagird «Bu səhvdir» deyə bilər", "Ученик может нажать «Это ошибка»")]]],
            [t("The school day", "Məktəb günü", "Школьный день"), [
              [t("Attendance", "Davamiyyət", "Посещаемость"), t("Marks per lesson", "Hər dərs üçün qeydlər", "Отметки на каждом уроке")],
              [t("Early leave", "Erkən çıxış", "Ранний уход"), t("Approved passes with a gate code", "Darvaza kodu ilə təsdiqli icazələr", "Одобренные пропуска с кодом для проходной")],
              [t("Notices", "Bildirişlər", "Уведомления"), t("To the whole school or one class", "Bütün məktəbə və ya bir sinfə", "Для всей школы или одного класса")]]],
            [t("Apps", "Tətbiqlər", "Приложения"), [
              [t("Allowed apps", "İcazəli tətbiqlər", "Разрешённые приложения"), t("Phone and Messages, plus what the school adds", "Telefon və Mesajlar, üstəlik məktəbin əlavə etdikləri", "Телефон и Сообщения, плюс то, что добавит школа")],
              [t("School web apps", "Məktəb veb tətbiqləri", "Школьные веб-приложения"), t("Classroom, Desmos and more, inside TopGuard", "Classroom, Desmos və başqaları, TopGuard-ın içində", "Classroom, Desmos и другие, внутри TopGuard")],
              [t("Per-student extras", "Şagirdə görə əlavələr", "Дополнения для отдельных учеников"), t("For students who need a specific app", "Müəyyən tətbiqə ehtiyacı olan şagirdlər üçün", "Для учеников, которым нужно особое приложение")]]],
            [t("Staff", "Əməkdaşlar", "Сотрудники"), [
              [t("Admin panel", "İdarə paneli", "Панель управления"), t("Live classes, students, violations, staff", "Canlı siniflər, şagirdlər, pozuntular, əməkdaşlar", "Классы онлайн, ученики, нарушения, сотрудники")],
              [t("Staff in the app", "Tətbiqdə əməkdaşlar", "Сотрудники в приложении"), t("Today, students, early leave", "Bu gün, şagirdlər, erkən çıxış", "Сегодня, ученики, ранний уход")],
              [t("Roles", "Rollar", "Роли"), t("Principal, deputy, IT, teachers, security, reception", "Direktor, müavin, İT, müəllimlər, mühafizə, qəbul", "Директор, заместитель, ИТ, учителя, охрана, ресепшен")]]],
          ] as [string, [string, string][]][]).map(([g, items]) => (
            <div key={g} className="mx-index-group"><h3>{g}</h3><ul>{items.map(([b, s]) => <li key={b}><b>{b}</b><span>{s}</span></li>)}</ul></div>
          ))}
        </div>
      </Section>

      <Section title={t("One phone, a family and a school.", "Bir telefon, ailə və məktəb.", "Один телефон, семья и школа.")}>
        <div className="mx-principles">
          <div className="mx-principle"><Ico n="book" s={24} /><div><h3>{t("The school decides in lessons", "Dərsdə məktəb qərar verir", "На уроках решает школа")}</h3>
            <p>{t("When a student's phone is in both a family and a school, the school's lock and lesson apps win during lesson times. Outside lessons, family rules apply.",
              "Şagirdin telefonu həm ailədə, həm də məktəbdə olduqda, dərs saatlarında məktəbin kilidi və dərs tətbiqləri üstündür. Dərsdən kənarda ailə qaydaları işləyir.",
              "Если телефон ученика есть и в семье, и в школе, во время уроков действуют блокировка и учебные приложения школы. Вне уроков работают семейные правила.")}</p></div></div>
          <div className="mx-principle"><Ico n="shield" s={24} /><div><h3>{t("Each side sees only its own", "Hər tərəf yalnız özününkünü görür", "Каждая сторона видит только своё")}</h3>
            <p>{t("The school never sees family data. Calls, Messages and SOS stay open for everyone, always.", "Məktəb ailə məlumatlarını heç vaxt görmür. Zənglər, Mesajlar və SOS hər kəs üçün həmişə açıqdır.", "Школа никогда не видит данные семьи. Звонки, Сообщения и SOS всегда открыты для всех.")}</p></div></div>
        </div>
      </Section>

      <Section alt title={t("School questions", "Məktəb sualları", "Вопросы школ")}>
        <Faq items={[
          [t("When can we start?", "Nə vaxt başlaya bilərik?", "Когда можно начать?"), t("Now. Book a meeting and we'll set up your school with you.", "İndi. Görüş təyin edin, məktəbinizi sizinlə birlikdə quraq.", "Сейчас. Запишитесь на встречу, и мы вместе настроим вашу школу.")],
          [t("Does every student need an iPhone?", "Hər şagirdin iPhone-u olmalıdırmı?", "Нужен ли каждому ученику iPhone?"), t("No. TopGuard works on iPhone and Android.", "Xeyr. TopGuard iPhone və Android-də işləyir.", "Нет. TopGuard работает на iPhone и Android.")],
          [t("Can students still call home?", "Şagirdlər evə zəng edə bilərmi?", "Смогут ли ученики позвонить домой?"), t("Yes. The Phone app and Messages are never paused, and Emergency SOS always works.", "Bəli. Telefon və Mesajlar heç vaxt dayandırılmır, təcili SOS isə həmişə işləyir.", "Да. Телефон и Сообщения никогда не ставятся на паузу, а экстренный SOS работает всегда.")],
          [t("Do we need new hardware?", "Yeni avadanlıq lazımdırmı?", "Нужно ли новое оборудование?"), t("No pouches, lockers or scanners. Students use their own phones and staff use the app and the web panel.", "Kisə, şkaf və ya skaner lazım deyil. Şagirdlər öz telefonlarından, əməkdaşlar isə tətbiqdən və veb paneldən istifadə edir.", "Никаких чехлов, шкафчиков и сканеров. Ученики пользуются своими телефонами, сотрудники — приложением и веб-панелью.")],
        ]} />
      </Section>
      <section id="contact" className="mx-section alt"><div className="mx-wrap"><ContactForm initial="school" /></div></section>
    </MxLayout>
  );
}

/* ===================== Workplaces ===================== */
export function MxWorkplaces() {
  const t = useT();
  return (
    <MxLayout>
      <PageHero status="later" statusText={t("Companies · coming soon", "Şirkətlər · tezliklə", "Компании · скоро")}
        title={<>{t("Phones rest where", "Telefonlar orada dincəlir ki,", "Телефоны отдыхают там, где")} <span className="tone">{t("attention keeps people safe.", "diqqət insanları qoruyur.", "внимание бережёт людей.")}</span></>}
        lead={t("Sites, wards and secure floors: phones rest by place and shift. Coming soon. Shape it with us.", "Obyektlər, palatalar və qorunan mərtəbələr: telefonlar yerə və növbəyə görə dincəlir. Tezliklə. Bizimlə birlikdə formalaşdırın.", "Объекты, отделения и охраняемые этажи: телефоны отдыхают по месту и смене. Скоро. Создайте это вместе с нами.")}
        cta={t("Tell us about your site", "Obyektiniz haqqında yazın", "Расскажите о вашем объекте")} phones={[<WorkShiftConcept key="a" />]} />

      <Section>
        <div className="mx-day-stop">
          <div className="mx-day-copy">
            <h2>{t("A shift is a place, a time and a crew.", "Növbə yer, vaxt və komandadır.", "Смена — это место, время и команда.")}</h2>
            <p>{t("TopGuard already runs places, schedules and roles for families and schools. A workplace is the same idea, applied to a site and a shift. The phone picture shows TopGuard Work, which is coming soon.",
              "TopGuard artıq ailələr və məktəblər üçün məkanları, cədvəlləri və rolları idarə edir. İş yeri eyni ideyadır, sadəcə obyektə və növbəyə tətbiq olunur. Telefon şəkli tezliklə gələcək TopGuard Work-ü göstərir.",
              "TopGuard уже управляет местами, расписаниями и ролями для семей и школ. Предприятие — та же идея, применённая к объекту и смене. На изображении телефона — TopGuard Work, который скоро появится.")}</p>
          </div>
          <div className="mx-day-art"><Fk><WorkShiftConcept /></Fk></div>
        </div>
      </Section>

      <Section alt title={t("Where it could help first.", "İlk növbədə harada kömək edə bilər.", "Где это поможет в первую очередь.")}
        intro={t("Each one is a set of places, shifts and roles. Tell us which matters to you.", "Hər biri məkanlar, növbələr və rollar toplusudur. Hansının sizin üçün vacib olduğunu yazın.", "Каждый случай — это набор мест, смен и ролей. Расскажите, что важно для вас.")}>
        <div className="mx-principles">
          {[
            ["shield", t("Construction sites", "Tikinti obyektləri", "Стройплощадки"), t("Lock phones inside the site and near cranes during a shift; open them in the cabin at lunch.", "Növbə zamanı obyektdə və kranların yanında telefonları kilidləyin; nahar vaxtı kabinədə açın.", "Блокируйте телефоны на площадке и у кранов во время смены; открывайте их в бытовке на обеде.")],
            ["sos", t("Hospitals", "Xəstəxanalar", "Больницы"), t("Quiet phones in theatres and on ward rounds, while on-call calls always ring.", "Əməliyyatxanalarda və palata gəzişlərində telefonlar susur, növbətçi zənglər isə həmişə gəlir.", "Тишина в операционных и на обходах, а звонки дежурным всегда проходят.")],
            ["lock", t("Banking and secure floors", "Bank və qorunan mərtəbələr", "Банки и охраняемые этажи"), t("Rest personal phones on trading floors and in secure rooms, by place and hours.", "Ticarət zallarında və qorunan otaqlarda şəxsi telefonları yerə və saata görə dincəldin.", "Личные телефоны отдыхают в торговых залах и защищённых комнатах, по месту и часам.")],
            ["settings", t("Manufacturing", "İstehsalat", "Производство"), t("Keep attention on the line during shifts, with breaks that open phones on time.", "Növbə zamanı diqqət xəttdə qalsın, fasilələrdə telefonlar vaxtında açılsın.", "Внимание на линии во время смены, а на перерывах телефоны открываются вовремя.")],
          ].map(([i, h, p]) => <div key={i} className="mx-principle"><Ico n={i} s={22} /><div><h3>{h}</h3><p>{p}</p></div></div>)}
        </div>
      </Section>

      <Section title={t("What already carries over.", "Artıq nə hazırdır.", "Что уже готово.")}
        intro={t("These parts are built and running for families and schools today.", "Bu hissələr bu gün ailələr və məktəblər üçün qurulub və işləyir.", "Эти части уже работают для семей и школ.")}>
        <div className="mx-principles">
          {[
            ["pin", t("Places and zones", "Məkanlar və zonalar", "Места и зоны"), t("Locks inside a circle on a map, checked on the phone itself.", "Xəritədə dairənin içində kilid, telefonun özündə yoxlanılır.", "Блокировка внутри круга на карте, проверяется на самом телефоне.")],
            ["clock", t("Times and schedules", "Vaxtlar və cədvəllər", "Время и расписания"), t("Shifts, breaks and exceptions, running even offline.", "Növbələr, fasilələr və istisnalar, internet olmadan da işləyir.", "Смены, перерывы и исключения, работают даже без интернета.")],
            ["users", t("Roles and approvals", "Rollar və təsdiqlər", "Роли и подтверждения"), t("Different people see different things; phones are approved in person.", "Fərqli insanlar fərqli şeylər görür; telefonlar üzbəüz təsdiqlənir.", "Разные люди видят разное; телефоны подтверждают лично.")],
            ["phone", t("Calls always work", "Zənglər həmişə işləyir", "Звонки работают всегда"), t("Phone calls and Emergency SOS stay open during every lock.", "Hər kilid zamanı telefon zəngləri və təcili SOS açıq qalır.", "Звонки и экстренный SOS открыты во время любой блокировки.")],
          ].map(([i, h, p]) => <div key={i} className="mx-principle"><Ico n={i} s={24} /><div><h3>{h}</h3><p>{p}</p></div></div>)}
        </div>
      </Section>
      <section id="contact" className="mx-section alt"><div className="mx-wrap"><ContactForm initial="industrial" /></div></section>
    </MxLayout>
  );
}

/* ===================== Investors ===================== */
export function MxInvestors() {
  const t = useT();
  return (
    <MxLayout>
      <PageHero status="now" statusText={t("Investors · open to conversations", "İnvestorlar · söhbətə açığıq", "Инвесторам · открыты к разговору")}
        title={<>{t("One app for", "Telefonların dincəlməli olduğu", "Одно приложение для мест,")} <span className="tone">{t("where phones should rest.", "yerlər üçün bir tətbiq.", "где телефонам стоит отдыхать.")}</span></>}
        lead={t("Places, times and roles, turned into locks that run on each phone. Families and schools today, workplaces soon.", "Hər telefonda işləyən kilidlərə çevrilmiş məkanlar, vaxtlar və rollar. Bu gün ailələr və məktəblər, tezliklə iş yerləri.", "Места, время и роли, превращённые в блокировки, которые работают на каждом телефоне. Сегодня семьи и школы, скоро предприятия.")}
        cta={t("Book a conversation", "Görüş təyin edin", "Договориться о разговоре")} second={[t("See what is built", "Nə hazır olduğuna baxın", "Посмотреть, что готово"), "#built"]}
        phones={[<AppShot key="a" src="parent-family" alt={t("A parent's TopGuard", "Valideynin TopGuard-ı", "TopGuard у родителя")} />, <LockScreenPhone key="b" />, <StudentLesson key="c" />]} />

      <Section title={t("The thesis.", "Əsas fikir.", "Главная идея.")}>
        <div className="mx-thesis">
          <div><h3>{t("Rules beat willpower", "Qaydalar iradədən güclüdür", "Правила сильнее силы воли")}</h3><p>{t("People don't need another reminder. They need phones that rest on their own at dinner, in lessons and on site, with a clear end.", "İnsanlara daha bir xatırlatma lazım deyil. Onlara şam yeməyində, dərsdə və obyektdə özü dincələn, aydın bitmə vaxtı olan telefonlar lazımdır.", "Людям не нужно ещё одно напоминание. Им нужны телефоны, которые сами отдыхают за ужином, на уроках и на объекте, с понятным концом.")}</p></div>
          <div><h3>{t("One app, every role", "Bir tətbiq, bütün rollar", "Одно приложение, все роли")}</h3><p>{t("Parents, children, students, teachers and staff use the same app. Each new market reuses the same app and backend, not a new product.", "Valideynlər, uşaqlar, şagirdlər, müəllimlər və əməkdaşlar eyni tətbiqdən istifadə edir. Hər yeni bazar yeni məhsul yox, eyni tətbiq və server deməkdir.", "Родители, дети, ученики, учителя и сотрудники пользуются одним приложением. Каждый новый рынок использует то же приложение и сервер, а не новый продукт.")}</p></div>
          <div><h3>{t("Trust is the product", "Etimad məhsulun özüdür", "Доверие и есть продукт")}</h3><p>{t("Calls and SOS never close, children ask instead of sneak, and the map keeps no history. That is what lets families and schools say yes.", "Zənglər və SOS heç vaxt bağlanmır, uşaqlar gizlicə yox, soruşaraq istəyir, xəritə isə tarixçə saxlamır. Ailələrin və məktəblərin «hə» deməsinin səbəbi budur.", "Звонки и SOS никогда не закрываются, дети просят, а не хитрят, а карта не хранит историю. Поэтому семьи и школы говорят «да».")}</p></div>
        </div>
      </Section>

      <Section id="built" title={t("What is built.", "Nə hazırdır.", "Что готово.")} intro={t("Status as of December 2026. Nothing here is a mock-up unless it says so.", "2026-cı ilin dekabrına olan vəziyyət. Ayrıca deyilməyibsə, burada heç nə maket deyil.", "Состояние на декабрь 2026 года. Здесь нет макетов, если не сказано иное.")}>
        <table className="mx-table">
          <thead><tr><th>{t("Part", "Hissə", "Часть")}</th><th>{t("Status", "Status", "Статус")}</th><th>{t("Detail", "Ətraflı", "Подробно")}</th></tr></thead>
          <tbody>
            {([
              [t("iPhone app", "iPhone tətbiqi", "Приложение для iPhone"), "now", t("Available", "Mövcuddur", "Доступно"), t("One app for families, My focus, students and school staff.", "Ailələr, «Mənim fokusum», şagirdlər və məktəb əməkdaşları üçün bir tətbiq.", "Одно приложение для семей, «Моего фокуса», учеников и сотрудников школ.")],
              [t("Android app", "Android tətbiqi", "Приложение для Android"), "now", t("Available", "Mövcuddur", "Доступно"), t("The same app for Android phones.", "Android telefonlar üçün eyni tətbiq.", "То же приложение для телефонов на Android.")],
              [t("Family features", "Ailə funksiyaları", "Семейные функции"), "now", t("Available", "Mövcuddur", "Доступно"), t("Rules, places, family time, groups, requests, Inbox, family map, chat and notifications.", "Qaydalar, məkanlar, ailə vaxtı, qruplar, sorğular, Gələnlər, ailə xəritəsi, çat və bildirişlər.", "Правила, места, семейное время, группы, запросы, «Входящие», карта семьи, чат и уведомления.")],
              [t("Lock Screen and Dynamic Island", "Kilid ekranı və Dynamic Island", "Экран блокировки и Dynamic Island"), "now", t("Available", "Mövcuddur", "Доступно"), t("Live countdowns with buttons for each role.", "Hər rol üçün düymələri olan canlı geri sayımlar.", "Живые отсчёты с кнопками для каждой роли.")],
              [t("Apple Screen Time access", "Apple Screen Time icazəsi", "Доступ к «Экранному времени» Apple"), "now", t("In place", "Var", "Есть"), t("The Family Controls permission Apple requires for distribution.", "Apple-ın yayım üçün tələb etdiyi Family Controls icazəsi.", "Разрешение Family Controls, которое Apple требует для распространения.")],
              [t("Backend", "Server", "Сервер"), "now", t("Live", "İşləyir", "Работает"), t("Database with per-family and per-school privacy rules, live updates and push notifications.", "Hər ailə və hər məktəb üçün məxfilik qaydaları olan verilənlər bazası, canlı yeniləmələr və push bildirişlər.", "База данных с правилами приватности для каждой семьи и школы, живые обновления и push-уведомления.")],
              [t("School features and admin panel", "Məktəb funksiyaları və idarə paneli", "Школьные функции и панель управления"), "now", t("Available", "Mövcuddur", "Доступно"), t("Approval, lesson locks, attendance, early leave, roles and a web admin panel.", "Təsdiq, dərs kilidləri, davamiyyət, erkən çıxış, rollar və veb idarə paneli.", "Подтверждение, блокировка на уроках, посещаемость, ранний уход, роли и веб-панель управления.")],
              [t("Companies", "Şirkətlər", "Компании"), "later", t("Coming soon", "Tezliklə", "Скоро"), t("Same building blocks.", "Eyni tikinti blokları.", "Те же строительные блоки.")],
            ] as [string, "now" | "next" | "later" | "build", string, string][]).map(([a, st, s, n]) => (
              <tr key={a}><td>{a}</td><td><Plate status={st}>{s}</Plate></td><td className="note">{n}</td></tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section alt title={t("Why families, then schools, then workplaces.", "Niyə əvvəl ailələr, sonra məktəblər, sonra iş yerləri.", "Почему сначала семьи, потом школы, потом предприятия.")}>
        <div className="mx-sequence">
          <div><h3>{t("Families", "Ailələr", "Семьи")}</h3><Plate status="now">{t("Now", "İndi", "Сейчас")}</Plate><p>{t("Parents feel the problem every evening and decide on their own. Fast feedback, and every family that uses it hardens the core for the next market.", "Valideynlər problemi hər axşam hiss edir və qərarı özləri verir. Sürətli rəy gəlir və istifadə edən hər ailə növbəti bazar üçün nüvəni möhkəmləndirir.", "Родители чувствуют проблему каждый вечер и решают сами. Быстрая обратная связь, и каждая семья укрепляет основу для следующего рынка.")}</p></div>
          <div><h3>{t("Schools", "Məktəblər", "Школы")}</h3><Plate status="now">{t("Now", "İndi", "Сейчас")}</Plate><p>{t("Phone rules in lessons are a live debate. Schools turn a family product into an institution product.", "Dərsdə telefon qaydaları aktual mövzudur. Məktəblər ailə məhsulunu müəssisə məhsuluna çevirir.", "Правила для телефонов на уроках — живая тема. Школы превращают семейный продукт в продукт для организаций.")}</p></div>
          <div><h3>{t("Companies", "Şirkətlər", "Компании")}</h3><Plate status="later">{t("Soon", "Tezliklə", "Скоро")}</Plate><p>{t("Sites, wards and secure floors need the same place, time and role logic, with stricter roles and reporting.", "Obyektlərə, palatalara və qorunan mərtəbələrə eyni yer, vaxt və rol məntiqi lazımdır, sadəcə daha sərt rollar və hesabatlarla.", "Объектам, отделениям и охраняемым этажам нужна та же логика места, времени и ролей, только со строгими ролями и отчётами.")}</p></div>
        </div>
      </Section>

      <Section title={t("What is hard to copy.", "Nəyi kopyalamaq çətindir.", "Что сложно повторить.")}>
        <div className="mx-principles">
          {[
            ["lock", t("Locks that run on the phone", "Telefonda işləyən kilidlər", "Блокировки, которые работают на телефоне"), t("Schedules and zones run on the device itself, so they hold even offline and with the app closed.", "Cədvəllər və zonalar cihazın özündə işləyir, ona görə internet olmadan və tətbiq bağlı olanda da qüvvədə qalır.", "Расписания и зоны работают на самом устройстве, поэтому действуют даже без интернета и при закрытом приложении.")],
            ["users", t("Roles and approvals across markets", "Bazarlar üzrə rollar və təsdiqlər", "Роли и подтверждения для разных рынков"), t("Two-parent families, schools with principals, security and reception, and phones approved in person, on one data model.", "İki valideynli ailələr, direktoru, mühafizəsi və qəbulu olan məktəblər, üzbəüz təsdiqlənən telefonlar, hamısı bir məlumat modelində.", "Семьи с двумя родителями, школы с директором, охраной и ресепшеном, телефоны, подтверждённые лично, — всё на одной модели данных.")],
            ["shield", t("Privacy built into the rules", "Qaydalara qurulmuş məxfilik", "Приватность, встроенная в правила"), t("Families and schools are walled off from each other in the database, and location is latest-position only.", "Verilənlər bazasında ailələr və məktəblər bir-birindən ayrılıb, məkan isə yalnız son mövqedir.", "Семьи и школы отделены друг от друга в базе данных, а местоположение — только последнее.")],
            ["sparkle", t("Built end to end", "Başdan-başa qurulub", "Сделано целиком"), t("iPhone and Android apps, web admin panel and backend, designed together since November 2026.", "iPhone və Android tətbiqləri, veb idarə paneli və server, 2026-cı ilin noyabrından birlikdə hazırlanır.", "Приложения для iPhone и Android, веб-панель и сервер, которые создаются вместе с ноября 2026 года.")],
          ].map(([i, h, p]) => <div key={i} className="mx-principle"><Ico n={i} s={24} /><div><h3>{h}</h3><p>{p}</p></div></div>)}
        </div>
      </Section>

      <Section alt title={t("What comes next.", "Növbəti addımlar.", "Что дальше.")}>
        <div className="mx-status">
          {([
            ["#F0483E", t("More families", "Daha çox ailə", "Больше семей"), t("Grow the family app on iPhone and Android.", "Ailə tətbiqini iPhone və Android-də böyütmək.", "Развивать семейное приложение на iPhone и Android.")],
            ["#333333", t("More schools", "Daha çox məktəb", "Больше школ"), t("Bring schools that book a meeting onto the panel.", "Görüş təyin edən məktəbləri panelə qoşmaq.", "Подключать к панели школы, которые записались на встречу.")],
            ["#B8B0A3", t("Workplace discovery", "İş yerlərini öyrənmək", "Изучение предприятий"), t("Talk to sites, hospitals and banks about what a shift needs.", "Obyektlər, xəstəxanalar və banklarla növbəyə nə lazım olduğunu danışmaq.", "Говорить с объектами, больницами и банками о том, что нужно смене.")],
          ] as [string, string, string][]).map(([c, b, p]) => (
            <div key={c} className="mx-status-row" style={{ gridTemplateColumns: "24px minmax(0, 4fr) minmax(0, 7fr)" }}>
              <Dot color={c} /><b>{b}</b><p>{p}</p>
            </div>
          ))}
        </div>
      </Section>
      <section id="contact" className="mx-section"><div className="mx-wrap"><ContactForm initial="investor" /></div></section>
    </MxLayout>
  );
}
