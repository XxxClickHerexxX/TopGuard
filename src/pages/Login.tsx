import { useState } from "react";
import { Logo } from "../components/Logo";
import { Link } from "react-router-dom";
import { db } from "../lib/data";
import { SiteLayout } from "../site/SiteLayout";
import { markLoginStarted } from "../lib/afterLogin";
import { useT } from "../site/i18n";
import { Ico, ParentHome } from "../site/mocks";

/** Shared log-in page frame (website look, 2026-12-04): the form or info card on the left, an optional picture on the right. */
function AuthShell({ eyebrow, icon, art, points, children }: { eyebrow: string; icon: string; art?: React.ReactNode; points: string[]; children: React.ReactNode }) {
  return (
    <SiteLayout>
      <section className="fk-auth">
        <div className="fk-wrap fk-auth-grid" style={art ? undefined : { gridTemplateColumns: "minmax(0, 520px)", justifyContent: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div className="fk-auth-card">{children}</div>
            <ul className="fk-hero-notes" style={{ marginTop: 0 }}>{points.map((p) => <li key={p}><Ico n="check" s={16} w={2.6} /> {p}</li>)}</ul>
          </div>
          {art && <div className="fk-auth-art">{art}</div>}
        </div>
      </section>
    </SiteLayout>
  );
}

/** Log In for admins and plan owners. `signedInAs`: someone is signed in with a non-admin account. */
export function Login({ signedInAs = null, variant = "admin" }: { signedInAs?: string | null; variant?: "admin" | "education" }) {
  const t = useT();
  const copy = variant === "education"
    ? { title: t("Education log in", "Təhsil: daxil olun", "Вход для образования"),
        text: t("For school admins and teachers. Sign in with the email your school added; we'll email you a 6-digit code.",
          "Məktəb adminləri və müəllimlər üçün. Məktəbinizin əlavə etdiyi e-poçtla daxil olun; sizə 6 rəqəmli kod göndərəcəyik.",
          "Для администраторов школ и учителей. Войдите с почтой, которую добавила ваша школа, — мы пришлём 6-значный код."),
        field: t("School email", "Məktəb e-poçtu", "Школьная почта"),
        wrong: t("isn't a school admin or teacher account.", "məktəb admini və ya müəllim hesabı deyil.", "— это не аккаунт администратора школы или учителя.") }
    : { title: t("Admin log in", "Admin girişi", "Вход для администраторов"),
        text: t("For the TopGuard team and plan owners. We'll email you a 6-digit code.",
          "TopGuard komandası və plan sahibləri üçün. Sizə 6 rəqəmli kod göndərəcəyik.",
          "Для команды TopGuard и владельцев тарифов. Мы пришлём 6-значный код на почту."),
        field: t("Work email", "İş e-poçtu", "Рабочая почта"),
        wrong: t("isn't an admin account.", "admin hesabı deyil.", "— это не аккаунт администратора.") };
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code" | "password">("email");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    markLoginStarted();   // so the email link (which lands on the homepage) still ends on the dashboard
    const { error } = await db.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { shouldCreateUser: true, emailRedirectTo: window.location.origin },
    });
    setBusy(false);
    if (error) setError(error.message); else setStep("code");
  }
  async function verify(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    const { error } = await db.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.trim(), type: "email" });
    setBusy(false);
    if (error) setError(error.message);
  }

  /** Email + password . Only accounts that were given a password, such as the demo accounts, can use it. */
  async function signInWithPassword(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    markLoginStarted();
    const { error } = await db.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    setBusy(false);
    if (error) setError(/invalid/i.test(error.message)
      ? t("Wrong email or password. Most accounts sign in with an email code instead.", "E-poçt və ya şifrə səhvdir. Əksər hesablar e-poçt kodu ilə daxil olur.", "Неверная почта или пароль. Большинство аккаунтов входят по коду из письма.")
      : error.message);
  }

  return (
    <AuthShell eyebrow={variant === "education" ? "TopGuard Edu" : t("Admin", "Admin", "Администратор")} icon={variant === "education" ? "book" : "shield"} 
      points={variant === "education"
        ? t(["Live dashboard", "Approve phones", "Violations and notices"], ["Canlı panel", "Telefonları təsdiqləyin", "Pozuntular və bildirişlər"], ["Панель в реальном времени", "Одобрение телефонов", "Нарушения и уведомления"])
        : t(["Schools and plans", "Live status", "Secure email codes"], ["Məktəblər və planlar", "Canlı status", "Təhlükəsiz e-poçt kodları"], ["Школы и тарифы", "Статус в реальном времени", "Безопасные коды по почте"])}>
        <div className="row" style={{ marginBottom: 6, gap: 10 }}><Logo /><h1 className="auth-title">{copy.title}</h1></div>
        <p className="muted" style={{ marginBottom: 18 }}>{copy.text}</p>
        {signedInAs && (
          <div className="notice" style={{ gap: 10 }}>
            <p>{t("You're signed in as", "Siz bu hesabla daxil olmusunuz:", "Вы вошли как")} <strong>{signedInAs}</strong>{t(", ", " — ", " ")}{copy.wrong}</p>
            <button type="button" className="fk-btn ghost sm" onClick={() => db.auth.signOut()}>{t("Sign out and use another email", "Çıxın və başqa e-poçtdan istifadə edin", "Выйти и войти с другой почтой")}</button>
          </div>
        )}
        {signedInAs ? null : step === "email" ? (
          <form onSubmit={sendCode} className="stack">
            <label>{copy.field}<input type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <button className="fk-btn" disabled={busy}>{busy ? t("Sending…", "Göndərilir…", "Отправка…") : t("Email me a sign-in code", "Mənə giriş kodu göndərin", "Прислать код для входа")}</button>
            <button type="button" className="link" onClick={() => { setStep("password"); setError(null); }}>{t("Sign in with a password instead", "Əvəzində şifrə ilə daxil olun", "Войти с паролем")}</button>
          </form>
        ) : step === "password" ? (
          <form onSubmit={signInWithPassword} className="stack">
            <label>{copy.field}<input type="email" required autoFocus={!email} autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <label>{t("Password", "Şifrə", "Пароль")}<input type="password" required autoFocus={!!email} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
            <button className="fk-btn" disabled={busy || !password}>{busy ? t("Checking…", "Yoxlanılır…", "Проверка…") : t("Sign in", "Daxil ol", "Войти")}</button>
            <button type="button" className="link" onClick={() => { setStep("email"); setPassword(""); setError(null); }}>{t("Email me a code instead", "Əvəzində kod göndərin", "Прислать код вместо пароля")}</button>
          </form>
        ) : (
          <form onSubmit={verify} className="stack">
            <p>{t(<>We emailed a sign-in code to <strong>{email}</strong>. Enter it below. (You can also click the link in the email, if you open it on this computer.)</>,
              <><strong>{email}</strong> ünvanına giriş kodu göndərdik. Onu aşağıya daxil edin. (Məktubu bu kompüterdə açsanız, ondakı linkə də klikləyə bilərsiniz.)</>,
              <>Мы отправили код для входа на <strong>{email}</strong>. Введите его ниже. (Можно также нажать ссылку в письме, если открыть его на этом компьютере.)</>)}</p>
            <label>{t("Code", "Kod", "Код")}<input inputMode="numeric" autoFocus value={code} onChange={(e) => setCode(e.target.value)} placeholder="123456" /></label>
            <button className="fk-btn" disabled={busy || code.trim().length < 6}>{busy ? t("Checking…", "Yoxlanılır…", "Проверка…") : t("Sign in", "Daxil ol", "Войти")}</button>
            <button type="button" className="link" onClick={() => { setStep("email"); setCode(""); }}>{t("Use a different email", "Başqa e-poçtdan istifadə edin", "Другая почта")}</button>
          </form>
        )}
        {error && <p className="error">{error}</p>}
        {signedInAs ? null : <button type="button" className="fk-btn ghost" style={{ marginTop: 12 }} onClick={() => { markLoginStarted(); db.auth.openExample("admin"); }}>{t("Open the example school", "Nümunə məktəbi açın", "Открыть пример школы")}</button>}
        <p className="muted small" style={{ marginTop: 14 }}>
          {variant === "education" ? t("Students: sign in in the TopGuard app on your phone. ", "Şagirdlər: telefonunuzdakı TopGuard tətbiqində daxil olun. ", "Ученики: входите в приложении TopGuard на телефоне. ") : null}
          {t("Not a customer yet?", "Hələ müştəri deyilsiniz?", "Ещё не клиент?")} <Link to="/contact" className="fk-link">{t("Contact us", "Bizimlə əlaqə", "Связаться с нами")}</Link>.</p>
    </AuthShell>
  );
}

/** Family / Personal: there is no website log-in; everything happens in the TopGuard app. */
export function FamilyLogin() {
  const t = useT();
  const title = t("Family", "Ailə", "Семья");
  return (
    <AuthShell eyebrow={title} icon="users" art={<ParentHome />}
      points={t(["Parents stay in charge", "Calls always work", "Kids can ask for time"], ["Nəzarət valideynlərdədir", "Zənglər həmişə işləyir", "Uşaqlar əlavə vaxt istəyə bilər"], ["Решают родители", "Звонки работают всегда", "Дети могут попросить время"])}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}><Logo /><h1>{title}</h1></div>
      <p className="muted">{t(<>There's no website log-in for families. Your family lives in the <strong>TopGuard</strong> app on iPhone, iPad and Android.</>,
        <>Ailələr üçün saytda giriş yoxdur. Ailəniz iPhone, iPad və Android üçün <strong>TopGuard</strong> tətbiqindədir.</>,
        <>Для семей вход на сайте не нужен. Ваша семья — в приложении <strong>TopGuard</strong> для iPhone, iPad и Android.</>)}</p>
      <div className="fk-auth-opts">
        <div className="fk-auth-opt"><span className="fk-ico"><Ico n="users" s={18} /></span><div><b>{t("Family", "Ailə", "Семья")}</b><p>{t("Family time, rules, car trips, the family map and chat.", "Ailə vaxtı, qaydalar, avtomobil səfərləri, ailə xəritəsi və çat.", "Семейное время, правила, поездки, семейная карта и чат.")}</p></div></div>
        <div className="fk-auth-opt"><span className="fk-ico"><Ico n="lock" s={18} /></span><div><b>{t("My focus", "Mənim fokusum", "Мой фокус")}</b><p>{t("Focus profiles for yourself, in the same app, with timers, schedules, NFC tags or QR codes.", "Eyni tətbiqdə özünüz üçün fokus profilləri: taymer, cədvəl, NFC etiketi və ya QR kod ilə.", "Профили фокуса для себя в том же приложении: таймер, расписание, NFC-метка или QR-код.")}</p></div></div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 6 }}>
        <Link to="/#download" className="fk-btn">{t("Download the app", "Tətbiqi yükləyin", "Скачать приложение")}</Link>
        <Link to="/how-it-works" className="fk-btn ghost">{t("How it works", "Necə işləyir", "Как это работает")}</Link>
      </div>
    </AuthShell>
  );
}

/** Corporations: TopGuard for workplaces is not available yet. */
export function CorporationsLogin() {
  const t = useT();
  const title = t("Companies", "Şirkətlər", "Компании");
  return (
    <AuthShell eyebrow={title} icon="laptop"
      points={t(["Coming soon", "Calls always work"], ["Tezliklə", "Zənglər həmişə işləyir"], ["Скоро", "Звонки работают всегда"])}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}><Logo /><h1>{title}</h1></div>
      <p className="muted">{t("TopGuard for companies is coming soon. Company log-in opens when it launches.",
        "Şirkətlər üçün TopGuard tezliklə. Şirkət girişi istifadəyə veriləndə açılacaq.",
        "TopGuard для компаний скоро. Вход для компаний откроется при запуске.")}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 6 }}>
        <Link to="/industrial" className="fk-btn">{t("Keep me posted", "Xəbərdar edin", "Сообщите мне")}</Link>
        <Link to="/" className="fk-btn ghost">{t("See the family app", "Ailə tətbiqinə baxın", "Семейное приложение")}</Link>
      </div>
    </AuthShell>
  );
}
