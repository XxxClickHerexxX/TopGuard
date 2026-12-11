import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useT } from "./i18n";
import { Ico } from "./mocks";

const TYPES: { value: string; label: [string, string, string] }[] = [
  { value: "family", label: ["Personal & family", "Şəxsi və ailə", "Личное и семья"] },
  { value: "school", label: ["School", "Məktəb", "Школа"] },
  { value: "university", label: ["University or college", "Universitet və ya kollec", "Вуз или колледж"] },
  { value: "industrial", label: ["Companies", "Şirkətlər", "Компании"] },
  { value: "other", label: ["Something else", "Başqa", "Другое"] },
];
const SIZES = ["1–5", "6–50", "51–200", "201–1,000", "1,001–5,000", "5,000+"];

/** "Book a Meeting" box. Goes to the TopGuard team (stored + emailed to the platform owner by the server). */
export function BookMeeting({ defaultType = "school", cta }: { defaultType?: string; cta?: string }) {
  const t = useT();
  const opt = <span className="muted small">{t("(optional)", "(istəyə görə)", "(необязательно)")}</span>;
  const [f, setF] = useState({ name: "", email: "", organization: "", org_type: defaultType, role: "", size: "", preferred: "", message: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    const { error } = await supabase.rpc("request_meeting", {
      p_name: f.name, p_email: f.email, p_organization: f.organization, p_org_type: f.org_type,
      p_role: f.role || null, p_size: f.size || null, p_preferred: f.preferred || null, p_message: f.message || null,
      p_website: f.website || null,
    });
    setBusy(false);
    if (error) setError(error.message || t("Something went wrong. Please try again.", "Nəsə alınmadı. Yenidən cəhd edin.", "Что-то пошло не так. Попробуйте ещё раз."));
    else setSentTo(f.name.split(" ")[0] || f.name);
  }

  if (sentTo) {
    return (
      <div className="site-book-card done">
        <div className="site-done-mark"><Ico n="check" s={24} w={2.6} /></div>
        <h3>{t(`Thanks, ${sentTo}. Your request is in.`, `Təşəkkürlər, ${sentTo}. Sorğunuz qəbul olundu.`, `Спасибо, ${sentTo}! Заявка отправлена.`)}</h3>
        <p className="muted">{t(<>Our team will email you at <b>{f.email}</b> to set a time. You can reply to that email with any questions.</>,
          <>Komandamız vaxt təyin etmək üçün <b>{f.email}</b> ünvanına yazacaq. Suallarınızı həmin məktuba cavab olaraq göndərə bilərsiniz.</>,
          <>Наша команда напишет вам на <b>{f.email}</b>, чтобы договориться о времени. На это письмо можно ответить с любыми вопросами.</>)}</p>
      </div>
    );
  }

  return (
    <form className="site-book-card" onSubmit={submit}>
      <div className="site-form-grid">
        <label>{t("Your name", "Adınız", "Ваше имя")}<input required value={f.name} onChange={set("name")} autoComplete="name" /></label>
        <label>{t("Email", "E-poçt", "Эл. почта")}<input required type="email" value={f.email} onChange={set("email")} autoComplete="email" /></label>
        {f.org_type === "family"
          ? <label>{t("Family name", "Ailə adı", "Фамилия семьи")} {opt}<input value={f.organization} onChange={set("organization")} placeholder={t("e.g. The Smiths", "məs. Məmmədovlar", "напр. Ивановы")} /></label>
          : <label>{t("Organization", "Təşkilat", "Организация")}<input required value={f.organization} onChange={set("organization")} autoComplete="organization"
              placeholder={f.org_type === "industrial" ? t("e.g. North Plant, Acme Manufacturing", "məs. Şimal zavodu, Acme İstehsalat", "напр. Северный завод, Acme Manufacturing")
                : t("e.g. Lincoln High School", "məs. 20 nömrəli məktəb", "напр. Школа № 20")} /></label>}
        <label>{t("I'm interested in", "Məni maraqlandırır", "Меня интересует")}
          <select value={f.org_type} onChange={set("org_type")}>{TYPES.map((x) => <option key={x.value} value={x.value}>{t(...x.label)}</option>)}</select>
        </label>
        <label>{t("Your role", "Vəzifəniz", "Ваша роль")} {opt}<input value={f.role} onChange={set("role")}
          placeholder={f.org_type === "family" ? t("e.g. Parent", "məs. Valideyn", "напр. Родитель")
            : f.org_type === "industrial" ? t("e.g. Site manager, HSE lead", "məs. Sahə rəhbəri, SƏTƏM rəhbəri", "напр. Начальник участка, руководитель по ОТ и ПБ")
            : t("e.g. Principal, IT lead", "məs. Direktor, İT rəhbəri", "напр. Директор, руководитель IT")} /></label>
        <label>{f.org_type === "family" ? t("People in your family", "Ailədəki insanlar", "Человек в семье") : t("Number of people", "İnsanların sayı", "Количество людей")} {opt}
          <select value={f.size} onChange={set("size")}><option value="">{t("Choose…", "Seçin…", "Выберите…")}</option>{SIZES.map((s) => <option key={s}>{s}</option>)}</select>
        </label>
        <label className="span2">{t("Best days and times for a call", "Zəng üçün uyğun gün və saatlar", "Удобные дни и время для звонка")} {opt}
          <input value={f.preferred} onChange={set("preferred")} placeholder={t("e.g. weekday evenings, Baku time", "məs. Çərşənbə axşamı və ya cümə axşamı səhər, Bakı vaxtı", "напр. вторник или четверг утром, по Москве")} /></label>
        <label className="span2">{t("Anything we should know?", "Bilməli olduğumuz başqa nəsə?", "Что нам стоит знать?")} {opt}
          <textarea rows={4} value={f.message} onChange={set("message")} placeholder={t("Your goals, timeline, questions…", "Məqsədləriniz, müddətlər, suallar…", "Ваши цели, сроки, вопросы…")} /></label>
        {/* Hidden from people; bots fill it in and are ignored. */}
        <label className="site-hp" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} /></label>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="row wrap" style={{ justifyContent: "space-between", gap: 14 }}>
        <p className="muted small">{t("Your request goes to the TopGuard team. We only use these details to contact you.",
          "Sorğunuz TopGuard komandasına göndərilir. Bu məlumatlardan yalnız sizinlə əlaqə üçün istifadə edirik.",
          "Заявка уходит команде TopGuard. Мы используем эти данные только для связи с вами.")}</p>
        <button disabled={busy} className="site-cta">{busy ? t("Sending…", "Göndərilir…", "Отправка…") : cta ?? t("Book a meeting", "Görüş təyin edin", "Записаться на встречу")}</button>
      </div>
    </form>
  );
}
