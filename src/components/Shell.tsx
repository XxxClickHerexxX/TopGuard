import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Logo } from "./Logo";
import { useAuth, signOut } from "../lib/auth";
import { Icon } from "./Icon";
import { ToastProvider } from "./Toast";
import { applyTheme, navigateWithTransition, notifyPageRendered, storedTheme, toggleTheme, type PanelTheme } from "../lib/motion";
import { initialsOf } from "../lib/live";
import type { Organization, StaffRole } from "../lib/types";
import { staffRoleName, terms, EDU_TYPE_NAME } from "../lib/types";
import { L, LANGS, useLang } from "../site/i18n";

interface Props { org?: Organization | null; pending?: number; alerts?: number; children: React.ReactNode }

interface NavDef { to: string; icon: string; label: string; badge?: number }
interface NavGroup { group: string; icon: string; items: NavDef[] }
type Pill = NavDef | NavGroup;
const isGroup = (p: Pill): p is NavGroup => "group" in p;

/** Top bar with pill menu (planner layout) + page area. With a school selected, shows that school's pages. */
export function Shell({ org, pending = 0, alerts = 0, children }: Props) {
  const { profile } = useAuth();
  const isOwner = profile?.role === "platform_owner";
  const isTeacher = profile?.role === "teacher";
  const isGateOnly = profile?.role === "security" || profile?.role === "reception";
  const isDeputy = profile?.role === "deputy";
  const eduType = org?.edu_type ?? "school";
  const t = terms(eduType);
  const staffWord = L("Staff", "Əməkdaş", "Сотрудник");
  const roleName = isOwner ? L("Platform owner", "Platforma sahibi", "Владелец платформы") : profile?.role ? staffRoleName(profile.role as StaffRole, eduType) ?? staffWord : staffWord;
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);            // phones/tablets: the menu is a drawer
  // Computers: the same menu is a sidebar that is always there (brand book panel, EA 2026-12-09).
  const [narrow, setNarrow] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 900px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px)");
    const on = () => setNarrow(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const [theme, setTheme] = useState<PanelTheme>(storedTheme);
  useEffect(() => { applyTheme(theme); }, []);                 // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { window.scrollTo(0, 0); setMenuOpen(false); }, [pathname]);   // each page starts at the top
  useLayoutEffect(() => { notifyPageRendered(); }, [pathname]);                     // lets the page cross-fade finish

  // ---------- The menu, as data (one source for the top bar and the phone drawer) ----------
  const s = org ? `/s/${org.id}` : "";
  let pills: Pill[] = [];
  const N = { attendance: L("Attendance", "Davamiyyət", "Посещаемость"), early: L("Early leave", "Erkən çıxış", "Ранний уход"), notices: L("Notices", "Bildirişlər", "Уведомления"), chats: L("Chats", "Söhbətlər", "Чаты") };
  if (org && isTeacher) pills = [
    { to: `${s}/teaching`, icon: "book", label: L(`My ${t.groups.toLowerCase()}`, t.groups + (t.groups.endsWith("lar") ? "ım" : "im"), `Мои ${t.groups.toLowerCase()}`) },
    { to: `${s}/attendance`, icon: "check", label: N.attendance },
    { to: `${s}/early-leave`, icon: "clock", label: N.early },
    { to: `${s}/notices`, icon: "bell", label: N.notices },
    { to: `${s}/chats`, icon: "message", label: N.chats },
  ];
  else if (org && isGateOnly) pills = [
    { to: `${s}/early-leave`, icon: "clock", label: N.early },
    { to: `${s}/attendance`, icon: "check", label: N.attendance },
  ];
  else if (org) {
    pills = [
      { to: `${s}/overview`, icon: "home", label: L("Today", "Bu gün", "Сегодня") },
      { to: `${s}/classes`, icon: "book", label: org.uses_classes === false ? L("Live", "Canlı", "Сейчас") : t.groups },
      { to: `${s}/students`, icon: "users", label: t.students, badge: alerts },
      { to: `${s}/attendance`, icon: "check", label: N.attendance },
      { to: `${s}/early-leave`, icon: "clock", label: N.early },
      { to: `${s}/violations`, icon: "alert", label: L("Violations", "Pozuntular", "Нарушения") },
    ];
    if (!isDeputy) pills.push({ to: `${s}/schedule`, icon: "calendar", label: L("Schedule", "Cədvəl", "Расписание") });
    pills.push({ group: L("Messages", "Mesajlar", "Сообщения"), icon: "message", items: [
      { to: `${s}/chats`, icon: "message", label: N.chats },
      { to: `${s}/notices`, icon: "bell", label: N.notices },
      { to: `${s}/announcements`, icon: "megaphone", label: L("Announcements", "Elanlar", "Объявления") },
    ] });
    if (!isDeputy) pills.push({ group: L("Setup", "Ayarlar", "Настройка"), icon: "sliders", items: [
      { to: `${s}/approvals`, icon: "phone", label: L("Approve phones", "Telefonları təsdiqlə", "Одобрить телефоны"), badge: pending },
      { to: `${s}/apps`, icon: "grid", label: L("Apps", "Tətbiqlər", "Приложения") },
      { to: `${s}/staff`, icon: "teacher", label: L("Staff", "Heyət", "Сотрудники") },
      { to: `${s}/settings`, icon: "settings", label: L(`${t.school} area & settings`, `${t.school} ərazisi və ayarlar`, `Территория и настройки`) },
      ...(isOwner ? [{ to: `/schools/${org.id}/setup`, icon: "map", label: L("Owner setup", "Sahib ayarları", "Настройка владельца") }] : []),
    ] });
  } else if (isOwner) pills = [
    { to: "/schools", icon: "school", label: L("All schools", "Bütün məktəblər", "Все школы") },
    { to: "/meetings", icon: "clock", label: L("Meeting requests", "Görüş sorğuları", "Запросы на встречу") },
  ];

  const go = (to: string) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;   // new tab etc.: let the browser do it
    e.preventDefault();
    if (to === pathname) return;
    navigateWithTransition(navigate, to);
  };
  const active = (to: string) => pathname === to || pathname.startsWith(to + "/");
  const homeTo = isOwner ? "/schools" : pills[0] && !isGroup(pills[0]) ? pills[0].to : "/";
  const attention = alerts + pending;
  const lightWord = L("Light mode", "Açıq rejim", "Светлая тема"), darkWord = L("Dark mode", "Qaranlıq rejim", "Тёмная тема");
  const flipTheme = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTheme(toggleTheme(theme, r.left + r.width / 2, r.top + r.height / 2));
  };

  const link = (d: NavDef, cls = "tb-pill") => (
    <NavLink key={d.to} to={d.to} onClick={go(d.to)} title={d.label}
      className={() => cls + (active(d.to) ? " active" : "")}>
      <Icon name={d.icon} size={17} /><span className="tb-label">{d.label}</span>
      {d.badge ? <span className="nav-badge">{d.badge}</span> : null}
    </NavLink>
  );

  return (
    <ToastProvider>
      <div className={"shell" + (menuOpen ? " menu-open" : "")}>
        <header className="topbar">
          <Link to={homeTo} onClick={go(homeTo)} className="tb-brand">
            <Logo size={38} />
            <span className="tb-brand-text"><b>{org?.name ?? "TopGuard"}</b>
              <small>{org ? (isTeacher || isGateOnly || isDeputy ? roleName : org.email_domain ? `@${org.email_domain}` : EDU_TYPE_NAME[eduType]) : L("TopGuard admin", "TopGuard idarə paneli", "TopGuard админ")}</small></span>
          </Link>

          {pills.length > 0 && <nav className="tb-nav" aria-label={L("Main", "Əsas", "Главное")}>
            {pills.map((p) => isGroup(p)
              ? <Dropdown key={p.group} g={p} active={p.items.some((d) => active(d.to))} render={(d) => link(d, "tb-menu-item")} />
              : link(p))}
          </nav>}

          <div className="tb-right">
            {isOwner && org && <Link to="/schools" onClick={go("/schools")} className="tb-round" title={L("All schools", "Bütün məktəblər", "Все школы")}><Icon name="school" size={18} /></Link>}
            <button type="button" className="tb-round tb-theme" title={theme === "dark" ? lightWord : darkWord} aria-label={L("Switch light or dark mode", "Açıq və ya qaranlıq rejim", "Светлая или тёмная тема")}
              onClick={flipTheme}><Icon name={theme === "dark" ? "sun" : "moon"} size={18} /></button>
            <PanelLang />
            {org && !isTeacher && !isGateOnly && <AttentionBell alerts={alerts} pending={isDeputy ? 0 : pending} base={s} go={go} />}
            <ProfileMenu initials={initialsOf(profile?.full_name || profile?.email || "?")} email={profile?.email ?? ""} role={roleName} isOwner={isOwner} go={go} />
            <button type="button" className="tb-menu-btn" aria-label={menuOpen ? L("Close menu", "Menyunu bağla", "Закрыть меню") : L("Open menu", "Menyunu aç", "Открыть меню")} aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}>
              <Icon name={menuOpen ? "x" : "list"} size={18} />{attention > 0 && <span className="nav-badge">{attention}</span>}</button>
          </div>
        </header>

        {/* Phones and tablets: the same menu as a slide-in drawer */}
        {menuOpen && <div className="menu-scrim" onClick={() => setMenuOpen(false)} />}
        <aside className="drawer" aria-hidden={narrow && !menuOpen} inert={narrow && !menuOpen} aria-label={L("Menu", "Menyu", "Меню")}>
          <Link to={homeTo} onClick={go(homeTo)} className="side-brand">
            <Logo size={34} />
            <span className="tb-brand-text"><b>{org?.name ?? "TopGuard"}</b>
              <small>{org ? (isTeacher || isGateOnly || isDeputy ? roleName : org.email_domain ? `@${org.email_domain}` : EDU_TYPE_NAME[eduType]) : L("TopGuard admin", "TopGuard idarə paneli", "TopGuard админ")}</small></span>
          </Link>
          {pills.map((p) => isGroup(p)
            ? <div key={p.group}><div className="nav-label">{p.group}</div>{p.items.map((d) => link(d, "drawer-item"))}</div>
            : link(p, "drawer-item"))}
          <div className="drawer-foot">
            <div>{profile?.email}<br /><small>{roleName}</small></div>
            <button type="button" className="drawer-item" onClick={flipTheme}><Icon name={theme === "dark" ? "sun" : "moon"} size={16} /> {theme === "dark" ? lightWord : darkWord}</button>
            <PanelLang wide />
            <a href="/" className="drawer-item"><Icon name="external" size={16} /> {L("Website", "Sayt", "Сайт")}</a>
            <button onClick={signOut} className="secondary"><Icon name="logout" size={16} /> {L("Sign out", "Çıxış", "Выйти")}</button>
          </div>
        </aside>

        <main className="main"><div key={pathname} className="page-enter">{children}</div></main>
      </div>
    </ToastProvider>
  );
}

/** Closes a popover on outside click, Escape, or page change. */
function usePopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const click = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", click); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", click); document.removeEventListener("keydown", key); };
  }, [open]);
  return { open, setOpen, ref };
}

function Dropdown({ g, active, render }: { g: NavGroup; active: boolean; render: (d: NavDef) => React.ReactNode }) {
  const { open, setOpen, ref } = usePopover();
  const badge = g.items.reduce((n, d) => n + (d.badge ?? 0), 0);
  return (
    <div className="tb-drop" ref={ref}>
      <button type="button" className={"tb-pill" + (active ? " active" : "")} aria-expanded={open} aria-haspopup="menu" title={g.group}
        onClick={() => setOpen(!open)}>
        <Icon name={g.icon} size={17} /><span className="tb-label">{g.group}</span>
        {badge > 0 && <span className="nav-badge">{badge}</span>}
        <span className={"tb-chev" + (open ? " up" : "")}><Icon name="chev-down" size={14} /></span>
      </button>
      {open && <div className="tb-pop" role="menu">{g.items.map(render)}</div>}
    </div>
  );
}

function AttentionBell({ alerts, pending, base, go }: { alerts: number; pending: number; base: string; go: (to: string) => (e: React.MouseEvent) => void }) {
  const { open, setOpen, ref } = usePopover();
  const n = alerts + pending;
  return (
    <div className="tb-drop" ref={ref}>
      <button type="button" className="tb-round ink" aria-label={L(`${n} things need attention`, `${n} şey diqqət tələb edir`, `Требует внимания: ${n}`)} title={L("Needs attention", "Diqqət tələb edir", "Требует внимания")} onClick={() => setOpen(!open)}>
        <Icon name="bell" size={18} />{n > 0 && <span className="tb-count">{n}</span>}</button>
      {open && <div className="tb-pop right" role="menu">
        <div className="tb-pop-head">{L("Needs attention", "Diqqət tələb edir", "Требует внимания")}</div>
        {n === 0 && <p className="muted small" style={{ padding: "6px 12px 10px" }}>{L("All clear right now.", "Hazırda hər şey qaydasındadır.", "Сейчас всё в порядке.")}</p>}
        {alerts > 0 && <Link to={`${base}/students`} onClick={go(`${base}/students`)} className="tb-menu-item">
          <Icon name="users" size={17} /><span>{L(`${alerts} student${alerts === 1 ? "" : "s"} with an open issue`, `Açıq problemi olan şagird: ${alerts}`, `Учеников с открытой проблемой: ${alerts}`)}</span></Link>}
        {pending > 0 && <Link to={`${base}/approvals`} onClick={go(`${base}/approvals`)} className="tb-menu-item">
          <Icon name="phone" size={17} /><span>{L(`${pending} phone${pending === 1 ? "" : "s"} waiting for approval`, `Təsdiq gözləyən telefon: ${pending}`, `Телефонов ждут одобрения: ${pending}`)}</span></Link>}
      </div>}
    </div>
  );
}

function ProfileMenu({ initials, email, role, isOwner, go }: { initials: string; email: string; role: string; isOwner: boolean; go: (to: string) => (e: React.MouseEvent) => void }) {
  const { open, setOpen, ref } = usePopover();
  return (
    <div className="tb-drop tb-profile" ref={ref}>
      <button type="button" className="tb-round ink tb-avatar" aria-label={L("Account", "Hesab", "Аккаунт")} aria-expanded={open} onClick={() => setOpen(!open)}>{initials}</button>
      {open && <div className="tb-pop right" role="menu">
        <div className="tb-pop-head">{email}<small>{role}</small></div>
        {isOwner && <>
          <Link to="/schools" onClick={go("/schools")} className="tb-menu-item"><Icon name="school" size={17} /><span>{L("All schools", "Bütün məktəblər", "Все школы")}</span></Link>
          <Link to="/meetings" onClick={go("/meetings")} className="tb-menu-item"><Icon name="clock" size={17} /><span>{L("Meeting requests", "Görüş sorğuları", "Запросы на встречу")}</span></Link>
        </>}
        <a href="/" className="tb-menu-item"><Icon name="external" size={17} /><span>{L("Website", "Sayt", "Сайт")}</span></a>
        <button type="button" className="tb-menu-item" onClick={signOut}><Icon name="logout" size={17} /><span>{L("Sign out", "Çıxış", "Выйти")}</span></button>
      </div>}
    </div>
  );
}

/** EN · AZ · RU for the panel (same choice as the website, remembered in this browser). */
function PanelLang({ wide = false }: { wide?: boolean }) {
  const { lang, setLang } = useLang();
  return (
    <div className={"tb-lang" + (wide ? " wide" : "")} role="group" aria-label="Language / Dil / Язык">
      {LANGS.map((l) => (
        <button key={l.code} type="button" lang={l.code} aria-pressed={lang === l.code} title={l.name} aria-label={l.name}
          onClick={() => setLang(l.code)}>{l.label}</button>
      ))}
    </div>
  );
}
