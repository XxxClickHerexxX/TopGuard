import { Fragment, Suspense, lazy, useEffect, type ComponentType } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useAuth, signOut, isPanelRole, isSchoolAdmin, isSchoolLead, dashboardPath } from "./lib/auth";
import { Shell } from "./components/Shell";
import { Login, FamilyLogin, CorporationsLogin } from "./pages/Login";
import { NotFound, Privacy, Terms } from "./site/Pages";
import { MxHome } from "./web/Home";
import { SiteLayout } from "./site/SiteLayout";
import { AfterLogin } from "./lib/afterLogin";
import { L, tri, useLang, type Lang } from "./site/i18n";
/** Lazy page. After a new deploy, an open tab may ask for a page file that no longer exists:
 *  reload once to fetch the new site instead of showing a blank page. */
function page<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) {
  return lazy(() => load().catch((err) => {
    const key = "tg.reloaded-for-update";
    if (!sessionStorage.getItem(key)) { sessionStorage.setItem(key, "1"); window.location.reload(); return new Promise<never>(() => {}); }
    throw err;
  }).then((m) => { sessionStorage.removeItem("tg.reloaded-for-update"); return m; }));
}
/** Website pages other than Home load when opened. */
const MxFamilies = page(() => import("./web/Families").then((m) => ({ default: m.MxFamilies })));
const MxInvestors = page(() => import("./web/Lines").then((m) => ({ default: m.MxInvestors })));
const MxSchools = page(() => import("./web/Lines").then((m) => ({ default: m.MxSchools })));
const MxWorkplaces = page(() => import("./web/Lines").then((m) => ({ default: m.MxWorkplaces })));
const MxAbout = page(() => import("./web/More").then((m) => ({ default: m.MxAbout })));
const MxHow = page(() => import("./web/More").then((m) => ({ default: m.MxHow })));
const MxResources = page(() => import("./web/More").then((m) => ({ default: m.MxResources })));
const MxSecurity = page(() => import("./web/More").then((m) => ({ default: m.MxSecurity })));
const MxPrivacy = page(() => import("./web/Privacy").then((m) => ({ default: m.MxPrivacy })));
const MxAccessibility = page(() => import("./web/Company").then((m) => ({ default: m.MxAccessibility })));
const MxDeleteAccount = page(() => import("./web/Company").then((m) => ({ default: m.MxDeleteAccount })));
const MxContact = page(() => import("./web/Company").then((m) => ({ default: m.MxContact })));
const MxCookies = page(() => import("./web/Company").then((m) => ({ default: m.MxCookies })));
const MxFaq = page(() => import("./web/Company").then((m) => ({ default: m.MxFaq })));
const MxHelp = page(() => import("./web/Company").then((m) => ({ default: m.MxHelp })));
const MxNews = page(() => import("./web/Company").then((m) => ({ default: m.MxNews })));
const MxPress = page(() => import("./web/Company").then((m) => ({ default: m.MxPress })));
const MxPricing = page(() => import("./web/Company").then((m) => ({ default: m.MxPricing })));
const MxStatus = page(() => import("./web/Company").then((m) => ({ default: m.MxStatus })));
/** School admin pages load only when opened, so website visitors skip the panel and map code. */
const Schools = page(() => import("./pages/Schools").then((m) => ({ default: m.Schools })));
const SchoolForm = page(() => import("./pages/SchoolForm").then((m) => ({ default: m.SchoolForm })));
const SchoolLayout = page(() => import("./pages/SchoolLayout").then((m) => ({ default: m.SchoolLayout })));
const Overview = page(() => import("./pages/Overview").then((m) => ({ default: m.Overview })));
const Students = page(() => import("./pages/Students").then((m) => ({ default: m.Students })));
const Approvals = page(() => import("./pages/Approvals").then((m) => ({ default: m.Approvals })));
const Schedule = page(() => import("./pages/Schedule").then((m) => ({ default: m.Schedule })));
const Violations = page(() => import("./pages/Violations").then((m) => ({ default: m.Violations })));
const Announcements = page(() => import("./pages/Announcements").then((m) => ({ default: m.Announcements })));
const Apps = page(() => import("./pages/Apps").then((m) => ({ default: m.Apps })));
const Settings = page(() => import("./pages/Settings").then((m) => ({ default: m.Settings })));
const Meetings = page(() => import("./pages/Meetings").then((m) => ({ default: m.Meetings })));
const Teachers = page(() => import("./pages/Teachers").then((m) => ({ default: m.Teachers })));
const Classes = page(() => import("./pages/Classes").then((m) => ({ default: m.Classes })));
const Notices = page(() => import("./pages/Notices").then((m) => ({ default: m.Notices })));
const Chats = page(() => import("./pages/Chats").then((m) => ({ default: m.Chats })));
const Teaching = page(() => import("./pages/Teaching").then((m) => ({ default: m.Teaching })));
const EarlyLeave = page(() => import("./pages/EarlyLeave").then((m) => ({ default: m.EarlyLeave })));
const Attendance = page(() => import("./pages/Attendance").then((m) => ({ default: m.Attendance })));
const Staff = page(() => import("./pages/Staff").then((m) => ({ default: m.Staff })));

function NoAccess({ email }: { email: string }) {
  return (
    <SiteLayout>
      <div className="site-login"><div className="card narrow stack">
        <h1 style={{ fontSize: 24 }}>{L("No access", "Giriş yoxdur", "Нет доступа")}</h1>
        <p>{L(<><strong>{email}</strong> isn't a school staff account. Sign out, then log in with the email address your school added.</>,
          <><strong>{email}</strong> məktəb əməkdaşı hesabı deyil. Çıxış edin, sonra məktəbinizin əlavə etdiyi e-poçt ünvanı ilə daxil olun.</>,
          <><strong>{email}</strong> не является аккаунтом сотрудника школы. Выйдите и войдите с адресом, который добавила ваша школа.</>)}</p>
        <button onClick={signOut}>{L("Sign out and switch account", "Çıxış edib hesabı dəyiş", "Выйти и сменить аккаунт")}</button>
      </div></div>
    </SiteLayout>
  );
}

/** Browser tab title for every page, website and panel. */
const SITE_TITLES: Record<string, string> = {
  "/": "TopGuard: calmer phones for the whole family",
  "/families": "Family · TopGuard", "/investors": "Investors · TopGuard",
  "/education": "Education · TopGuard", "/industrial": "Companies · TopGuard",
  "/how-it-works": "How it works · TopGuard", "/security": "Security · TopGuard", "/resources": "Resources · TopGuard",
  "/about": "About us · TopGuard", "/contact": "Contact · TopGuard", "/pricing": "Pricing · TopGuard", "/faq": "FAQ · TopGuard",
  "/help": "Help centre · TopGuard", "/press": "Press kit · TopGuard", "/whats-new": "What's new · TopGuard", "/status": "Status · TopGuard",
  "/accessibility": "Accessibility · TopGuard", "/delete-account": "Delete your account · TopGuard", "/cookies": "Cookies · TopGuard",
  "/privacy": "Privacy · TopGuard", "/terms": "Terms of service · TopGuard",
  "/login": "Log in · TopGuard", "/login/education": "Education log in · TopGuard",
  "/login/family": "Family · TopGuard", "/login/corporations": "Companies · TopGuard",
  "/schools": "All schools · TopGuard admin", "/schools/new": "Add a school · TopGuard admin",
  "/meetings": "Meeting requests · TopGuard admin",
};
/** Website titles in Azerbaijani and Russian (the admin panel stays English). */
const SITE_TITLES_LANG: Record<Exclude<Lang, "en">, Record<string, string>> = {
  az: {
    "/": "TopGuard: bütün ailə üçün sakit telefonlar",
    "/families": "Ailə · TopGuard", "/investors": "İnvestorlar · TopGuard", "/education": "Təhsil · TopGuard", "/industrial": "Şirkətlər · TopGuard",
    "/security": "Təhlükəsizlik · TopGuard", "/resources": "Resurslar · TopGuard", "/contact": "Əlaqə · TopGuard", "/pricing": "Qiymətlər · TopGuard",
    "/faq": "Suallar · TopGuard", "/help": "Yardım mərkəzi · TopGuard", "/press": "Mətbuat dəsti · TopGuard", "/whats-new": "Yeniliklər · TopGuard",
    "/status": "Status · TopGuard", "/accessibility": "Əlçatanlıq · TopGuard", "/delete-account": "Hesabınızı silin · TopGuard", "/cookies": "Kukilər · TopGuard",
    "/how-it-works": "Necə işləyir · TopGuard", "/about": "Haqqımızda · TopGuard",
    "/privacy": "Məxfilik · TopGuard", "/terms": "İstifadə şərtləri · TopGuard",
    "/login": "Daxil ol · TopGuard", "/login/education": "Təhsil girişi · TopGuard",
    "/login/family": "Ailə · TopGuard", "/login/corporations": "Şirkətlər · TopGuard",
  },
  ru: {
    "/": "TopGuard: спокойные телефоны для всей семьи",
    "/families": "Семья · TopGuard", "/investors": "Инвесторам · TopGuard", "/education": "Образование · TopGuard", "/industrial": "Компании · TopGuard",
    "/security": "Безопасность · TopGuard", "/resources": "Ресурсы · TopGuard", "/contact": "Контакты · TopGuard", "/pricing": "Цены · TopGuard",
    "/faq": "Вопросы · TopGuard", "/help": "Центр помощи · TopGuard", "/press": "Пресс-кит · TopGuard", "/whats-new": "Что нового · TopGuard",
    "/status": "Статус · TopGuard", "/accessibility": "Доступность · TopGuard", "/delete-account": "Удаление аккаунта · TopGuard", "/cookies": "Файлы cookie · TopGuard",
    "/how-it-works": "Как это работает · TopGuard", "/about": "О нас · TopGuard",
    "/privacy": "Конфиденциальность · TopGuard", "/terms": "Условия использования · TopGuard",
    "/login": "Вход · TopGuard", "/login/education": "Вход для образования · TopGuard",
    "/login/family": "Семья · TopGuard", "/login/corporations": "Компании · TopGuard",
  },
};
const PANEL_TITLES = tri<string>({
  overview: ["Today", "Bu gün", "Сегодня"], students: ["Students", "Şagirdlər", "Ученики"], approvals: ["Approve phones", "Telefonları təsdiqlə", "Одобрение телефонов"],
  violations: ["Violations", "Pozuntular", "Нарушения"], schedule: ["Schedule", "Cədvəl", "Расписание"],
  apps: ["Apps", "Tətbiqlər", "Приложения"], announcements: ["Announcements", "Elanlar", "Объявления"], teachers: ["Teachers", "Müəllimlər", "Учителя"],
  classes: ["Classes", "Siniflər", "Классы"], settings: ["School area & settings", "Məktəb ərazisi və ayarlar", "Территория школы и настройки"],
  teaching: ["My classes", "Siniflərim", "Мои классы"], notices: ["Notices", "Bildirişlər", "Уведомления"], setup: ["Owner setup", "Sahib ayarları", "Настройка владельца"],
  "early-leave": ["Early leave", "Erkən çıxış", "Ранний уход"], chats: ["Chats", "Söhbətlər", "Чаты"], attendance: ["Attendance", "Davamiyyət", "Посещаемость"], staff: ["Staff", "Heyət", "Сотрудники"],
});
function TitleSync() {
  const { pathname } = useLocation();
  const { lang } = useLang();
  useEffect(() => {
    const last = pathname.split("/").filter(Boolean).pop() ?? "";
    const notFound = { en: "Page not found", az: "Səhifə tapılmadı", ru: "Страница не найдена" }[lang];
    document.title = (lang !== "en" ? SITE_TITLES_LANG[lang][pathname] : undefined) ?? SITE_TITLES[pathname]
      ?? (pathname.startsWith("/s/") || pathname.startsWith("/schools/") ? `${PANEL_TITLES[last] ?? L("Admin", "İdarə", "Админ")} · TopGuard admin`
      : `${notFound} · TopGuard`);
  }, [pathname, lang]);
  return null;
}

const Loading = () => <div className="center-page"><p className="muted">{L("Loading…", "Yüklənir…", "Загрузка…")}</p></div>;

/** Admin pages need a signed-in school admin or the platform owner; everyone else goes to Log In. */
/** Redirect; `why` documents the reason in the code. */
function Go({ to }: { to: string; why: string }) {
  return <Navigate to={to} replace />;
}

function RequireAdmin({ ownerOnly = false }: { ownerOnly?: boolean }) {
  const { session, profile, loading } = useAuth();
  const { lang } = useLang();
  const location = useLocation();
  if (loading) return <Loading />;
  if (!session) return <Go to="/login/education" why="admin page, not signed in" />;
  if (!profile || !isPanelRole(profile.role)) return <NoAccess email={session.user.email ?? ""} />;
  // Everyone except the platform owner only uses their own school's pages.
  if (profile.role !== "platform_owner" && (ownerOnly || !location.pathname.startsWith(`/s/${profile.org_id}/`)))
    return <Go to={dashboardPath(profile.role, profile.org_id)} why="outside their school" />;
  if (ownerOnly && profile.role !== "platform_owner") return <Go to={dashboardPath(profile.role, profile.org_id)} why="owner-only page" />;
  // The panel is drawn again in the new language when it changes (its texts use L(...), not a hook).
  return <Fragment key={lang}><Outlet /></Fragment>;
}

/** School-admin pages (principal, IT admin, platform owner): other staff are sent to their own area. */
function AdminOnly() {
  const { profile } = useAuth();
  if (!isSchoolAdmin(profile?.role)) return <Go to={dashboardPath(profile?.role, profile?.org_id)} why="admin-only page" />;
  return <Outlet />;
}
/** Leadership pages (admins and the deputy director): the whole school, no setup. */
function LeadOnly() {
  const { profile } = useAuth();
  if (!isSchoolLead(profile?.role)) return <Go to={dashboardPath(profile?.role, profile?.org_id)} why="leadership page" />;
  return <Outlet />;
}
/** Teacher pages: teachers and school leadership. */
function TeacherPages() {
  const { profile } = useAuth();
  if (profile?.role === "security" || profile?.role === "reception") return <Go to={dashboardPath(profile.role, profile.org_id)} why="teacher-only page" />;
  return <Outlet />;
}

function LoginRoute({ variant = "admin" }: { variant?: "admin" | "education" }) {
  const { session, profile, loading } = useAuth();
  if (session && loading) return <Loading />;
  if (session && profile && isPanelRole(profile.role))
    return <Go to={dashboardPath(profile.role, profile.org_id)} why="already signed in as admin" />;
  // Signed in with an account that isn't an admin (e.g. a student account used for testing):
  // show Log In with a clear "switch account" step instead of a dead end.
  return <Login signedInAs={session?.user.email ?? null} variant={variant} />;
}

function DashboardRedirect() {
  const { profile } = useAuth();
  return <Go to={dashboardPath(profile?.role, profile?.org_id)} why="dashboard button" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AfterLogin />
      <TitleSync />
      <Suspense fallback={<div className="page-loading" aria-busy="true" />}><Routes>
        {/* Public website */}
        <Route path="/" element={<MxHome />} />
        <Route path="/families" element={<MxFamilies />} />
        <Route path="/education" element={<MxSchools />} />
        <Route path="/school-university" element={<Navigate to="/education" replace />} />
        <Route path="/how-it-works" element={<MxHow />} />
        <Route path="/security" element={<MxSecurity />} />
        <Route path="/resources" element={<MxResources />} />
        <Route path="/about" element={<MxAbout />} />
        <Route path="/compare" element={<Navigate to="/how-it-works#compare" replace />} />
        <Route path="/industrial" element={<MxWorkplaces />} />
        <Route path="/contact" element={<MxContact />} />
        <Route path="/pricing" element={<MxPricing />} />
        <Route path="/faq" element={<MxFaq />} />
        <Route path="/help" element={<MxHelp />} />
        <Route path="/press" element={<MxPress />} />
        <Route path="/whats-new" element={<MxNews />} />
        <Route path="/status" element={<MxStatus />} />
        <Route path="/accessibility" element={<MxAccessibility />} />
        <Route path="/delete-account" element={<MxDeleteAccount />} />
        <Route path="/support" element={<Navigate to="/help" replace />} />
        <Route path="/cookies" element={<MxCookies />} />
        <Route path="/investors" element={<MxInvestors />} />
        {/* Older addresses from earlier versions of the site */}
        <Route path="/personal" element={<Navigate to="/families#just-me" replace />} />
        <Route path="/preview/lock-screen" element={<Navigate to="/" replace />} />
        <Route path="/privacy" element={<MxPrivacy />} />
        <Route path="/privacy/schools" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/login" element={<LoginRoute />} />
        <Route path="/login/education" element={<LoginRoute variant="education" />} />
        <Route path="/login/family" element={<FamilyLogin />} />
        <Route path="/login/corporations" element={<CorporationsLogin />} />

        {/* Admin panel (after Log In) */}
        <Route element={<RequireAdmin />}>
          <Route path="/dashboard" element={<DashboardRedirect />} />
          <Route path="/s/:orgId" element={<SchoolLayout />}>
            <Route element={<LeadOnly />}>
              <Route path="overview" element={<Overview />} />
              <Route path="students" element={<Students />} />
              <Route path="violations" element={<Violations />} />
              <Route path="announcements" element={<Announcements />} />
              <Route path="classes" element={<Classes />} />
              <Route index element={<Navigate to="overview" replace />} />
            </Route>
            <Route element={<AdminOnly />}>
              <Route path="approvals" element={<Approvals />} />
              <Route path="schedule" element={<Schedule />} />
              <Route path="apps" element={<Apps />} />
              <Route path="teachers" element={<Teachers />} />
              <Route path="staff" element={<Staff />} />
              <Route path="settings" element={<Settings />} />
            </Route>
            <Route element={<TeacherPages />}>
              <Route path="teaching" element={<Teaching />} />
              <Route path="notices" element={<Notices />} />
              <Route path="chats" element={<Chats />} />
            </Route>
            <Route path="early-leave" element={<EarlyLeave />} />
            <Route path="attendance" element={<Attendance />} />
          </Route>
        </Route>
        <Route element={<RequireAdmin ownerOnly />}>
          <Route path="/schools" element={<Shell><Schools /></Shell>} />
          <Route path="/schools/new" element={<Shell><SchoolForm /></Shell>} />
          <Route path="/schools/:orgId/setup" element={<Shell><SchoolForm /></Shell>} />
          <Route path="/meetings" element={<Shell><Meetings /></Shell>} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes></Suspense>
    </BrowserRouter>
  );
}
