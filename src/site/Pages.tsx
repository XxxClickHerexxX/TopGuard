import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { BookMeeting } from "./BookMeeting";
import { Checks, Reveal, Section, SiteLayout } from "./SiteLayout";
import { tone } from "./Home";
import { ChildLocked, FamilyTimeWindow, Ico, LockScreenPhone, type Tone } from "./mocks";
import { useT } from "./i18n";

/* Website inner pages, 2026-12-04 redesign. Privacy and Terms keep their 10 November 2026 draft text word for word
   (only the look changed); both still need updating for the family app (see the note on the Privacy page). */

/** Date shown on the Privacy and Terms drafts. Change it whenever either page's text changes. */
const LEGAL_UPDATED = "10 November 2026";

/** Inner-page opening: title, lead, an optional status line (draft dates, "planned"), then any actions. */
function PageHero({ meta, title, lead, children, t = "brand" }: { meta?: string; title: ReactNode; lead?: ReactNode; children?: ReactNode; t?: Tone }) {
  return (
    <section className="fk-page-hero" style={tone(t)}>
      <div className="fk-wrap">
        <Reveal>
          <h1>{title}</h1>
          {lead && <p className="lead">{lead}</p>}
          {meta && <p className="fk-meta"><span className="fk-status">{meta}</span></p>}
          {children}
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- How it works ---------- */

export function HowItWorks() {
  return (
    <SiteLayout>
      <PageHero title={<>From a join code to a <span style={{ color: "var(--fk-brand-text)" }}>calmer evening</span></>}
        lead="TopGuard runs on Apple's Screen Time. A parent decides when apps rest; the phone pauses them by itself, even with TopGuard closed, and opens them again on time." />

      <Section title="Three steps, once">
        <ol className="fk-steps">
          {([
            ["Make your family", "A parent signs in, creates the family and gets a join code. A second parent can join as a parent too."],
            ["Add everyone", "Each person enters the code on their own iPhone or iPad. Before you add a phone, you see its model and iOS version, so you know it's the right one."],
            ["Allow Screen Time and location", "Each phone allows Screen Time once, so TopGuard can pause apps. Location lets family time find who is nearby and shows each phone on the family map."],
          ] as [string, string][]).map(([h, p], i) => (
            <Reveal as="li" key={h} className="fk-card fk-step" delay={i * 70}><span className="num">{i + 1}</span><h3>{h}</h3><p>{p}</p></Reveal>
          ))}
        </ol>
      </Section>

      <Section alt title="Same app, different powers"
        intro="Everyone sees the same TopGuard, so switching between a parent's and a child's phone feels familiar. What you can do depends on your role.">
        <div className="fk-grid three fk-roles">
          {([
            ["users", "family", "Parents", ["Start family time or a car trip", "Make rules, places and groups", "Lock, unlock or add time for anyone", "Approve requests, send notices", "Add and remove family members"]],
            ["user", "meals", "Children", ["See what's paused and when it opens", "Ask for more time, with a reason", "Chat with the family and see the map", "Call a parent at any time"]],
            ["home", "places", "Other adults", ["Grandparents and other relatives", "Join the family chat and map", "Can't change rules or lock others"]],
          ] as [string, Tone, string, string[]][]).map(([i, t, h, items], k) => (
            <Reveal key={h} className="fk-card" delay={k * 70} style={tone(t)}>
              <span className="fk-ico solid"><Ico n={i} s={19} /></span><h3>{h}</h3><Checks items={items} />
            </Reveal>
          ))}
        </div>
      </Section>

      <Section title="Pick the one that fits the moment">
        <div className="fk-grid two">
          {([
            ["users", "family", "Family time", "For everyone near you, right now. Ends when you end it or when the time is up."],
            ["lock", "danger", "Lock now", "For one person, wherever they are. Unlock or add 10 minutes at any time."],
            ["calendar", "meals", "Rules", "Dinner, Bedtime, Homework: repeat on the days and times you pick, for the people you pick."],
            ["pin", "places", "Places", "Home, School, a club: a circle from 50 m to 2 km. Lock everyone who is there."],
            ["car", "family", "Car trip", "Only the group in the car rests, until you end the trip."],
            ["sun", "bedtime", "Holiday mode", "Pause school-night and homework rules for a while."],
          ] as [string, Tone, string, string][]).map(([i, t, h, p], k) => (
            <Reveal key={h} className="fk-card" delay={(k % 2) * 60} style={{ ...tone(t), display: "flex", gap: 18, alignItems: "flex-start" }}>
              <span className="fk-ico lg solid"><Ico n={i} s={22} /></span>
              <div><h3 style={{ marginTop: 2 }}>{h}</h3><p>{p}</p></div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section alt title="What a resting phone looks like">
        <div className="fk-feature" style={tone("meals")}>
          <Reveal className="fk-feature-copy">
            <Checks items={[
              "Paused apps show a TopGuard screen instead of opening",
              "Phone calls, Emergency SOS and Messages to your family keep working",
              "A parent can choose more apps to keep open",
              "The countdown shows on the Lock Screen and in the Dynamic Island",
              "Children can ask for more time; parents get a notification",
            ]} />
          </Reveal>
          <Reveal className="fk-feature-art" delay={80}><div className="pair"><ChildLocked /><LockScreenPhone /></div></Reveal>
        </div>
      </Section>

      <Section center title="Try it with your family">
        <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
          <Link to="/contact" className="fk-btn">Join the family test <Ico n="arrow" s={17} w={2.5} /></Link>
          <Link to="/#faq" className="fk-btn ghost">Read the questions</Link>
        </div>
      </Section>
    </SiteLayout>
  );
}

/* ---------- About ---------- */

export function About() {
  return (
    <SiteLayout>
      <PageHero title="Phones are great. Just not all the time."
        lead="TopGuard helps people put phones down at the moments that matter, without fights and without spying. We start with families, then bring the same idea to schools and workplaces." />
      <Section title="Three promises">
        <div className="fk-grid three">
          {([
            ["clock", "brand", "Rest, then open on time", "A pause should have a clear end. Everyone can see when apps open again."],
            ["phone", "places", "Never cut off", "Calls and Emergency SOS always work. A parent is always reachable."],
            ["users", "family", "Ask, don't sneak", "Kids can ask for more time with a reason. Parents decide, openly."],
          ] as [string, Tone, string, string][]).map(([i, t, h, p], k) => (
            <Reveal key={h} className="fk-card" delay={k * 70} style={tone(t)}><span className="fk-ico solid"><Ico n={i} s={19} /></span><h3>{h}</h3><p>{p}</p></Reveal>
          ))}
        </div>
      </Section>
      <Section alt title="One group at a time">
        <div className="fk-road">
          {([
            ["users", "brand", "1 · Families", "Testing now on iPhone."],
            ["book", "school", "2 · Schools and universities", "Next. School rules will take priority over family rules in school hours."],
            ["laptop", "meals", "3 · Workplaces", "Later."],
          ] as [string, Tone, string, string][]).map(([i, t, h, p], k) => (
            <Reveal key={h} className={"fk-card" + (k === 0 ? " now" : "")} delay={k * 70} style={tone(t)}><span className="fk-ico"><Ico n={i} s={19} /></span><h3>{h}</h3><p>{p}</p></Reveal>
          ))}
        </div>
      </Section>
      <Section center title="Talk to us" intro="Questions, ideas or a school that wants to be early? Send us a note.">
        <div style={{ maxWidth: 760, margin: "0 auto" }}><BookMeeting defaultType="family" cta="Send" /></div>
      </Section>
    </SiteLayout>
  );
}

/* ---------- Later: schools and workplaces ---------- */

export function LaterPage({ kind }: { kind: "school" | "work" }) {
  const school = kind === "school";
  return (
    <SiteLayout>
      <PageHero t={school ? "school" : "meals"} meta={school ? "Planned · not available yet" : "Later · not available yet"}
        title={school ? "TopGuard for schools comes next" : "TopGuard for workplaces comes later"}
        lead={school
          ? "We're finishing the family app first. Then the same TopGuard will work for schools, colleges and course centres, with rules for lessons and breaks, run by the school."
          : "Focus rules for work sites, shifts and safety-critical areas, built on the same TopGuard. We'll start once families and schools are running."}>
        <div className="fk-actions">
          <a href="#talk" className="fk-btn">{school ? "Tell us about your school" : "Tell us about your workplace"}</a>
          <Link to="/" className="fk-btn ghost">See the family app</Link>
        </div>
      </PageHero>
      {school && (
        <Section title="What schools will get" tight>
          <div className="fk-grid three">
            {([
              ["calendar", "Lesson rules", "Apps rest during lessons and open in breaks, from the school's timetable."],
              ["shield", "School comes first", "In school hours, school rules take priority over family rules."],
              ["users", "One app for families", "Students use the same TopGuard their family uses."],
            ] as [string, string, string][]).map(([i, h, p], k) => (
              <Reveal key={h} className="fk-card" delay={k * 70} style={tone("school")}><span className="fk-ico"><Ico n={i} s={19} /></span><h3>{h}</h3><p>{p}</p></Reveal>
            ))}
          </div>
          <p className="fk-muted fk-small" style={{ marginTop: 18 }}>Planned, not available yet. Details may change.</p>
        </Section>
      )}
      <section id="talk" className="fk-section alt">
        <div className="fk-wrap" style={{ maxWidth: 820 }}>
          <Reveal className="fk-head"><h2>Be the first to hear</h2><p>Leave your details and we'll contact you when it's ready.</p></Reveal>
          <BookMeeting defaultType={school ? "school" : "industrial"} cta="Keep me posted" />
        </div>
      </section>
    </SiteLayout>
  );
}

/* ---------- Privacy (draft text unchanged since 10 November 2026) ---------- */

const EDU_DATA: [string, string, string][] = [
  ["Account", "Full name, school email address, school, homeroom and classes.", "To sign the student in and show the school who is who."],
  ["Contacts entered in the app", "A parent or guardian's name and phone number (entered by the student). Teachers' phone numbers (entered by the school).", "For the quick-dial buttons in the app."],
  ["The phone", "Phone model, app version, a random device ID made by the app, a notification token, and whether the school approved the phone.", "To link one phone to one student and deliver notices."],
  ["Phone status", "Inside the school area (yes or no), Screen Time on or off, notifications on or off, apps paused or open, battery level, Low Power Mode, and the time of each report.", "So the school can tell \"phone off\" from \"app switched off\" and apply the rules fairly."],
  ["Setup check", "The names of the apps the student picked, read from the screen for about 2 seconds with the student's permission.", "To confirm only allowed apps were picked."],
  ["Daily check-in", "Whether and when the phone answered.", "To confirm the app is still installed."],
  ["Issues and violations", "What happened and when, the student's explanation if they dispute it, the school's notes and the status.", "So issues can be explained, disputed and closed."],
  ["Extra apps", "Apps the school allows for one particular student.", "To apply that student's rules."],
];


const DETAILS: [string, string, string[]][] = [
            ["users", "Who can see it", [
              "Your school's administrators. Teachers see only the class lists for their own classes, not phone status.",
              "The TopGuard team, only to run and support the service.",
              "Service providers that run parts of it for us: Supabase (database and sign-in), Apple (Screen Time and notifications) and Resend (emails, once email sending is switched on).",
              "We don't sell data and don't show ads.",
            ]],
            ["clock", "How long we keep it", [
              "While your school uses TopGuard Edu.",
              "When a student is removed, their history stays with the school until the school asks us to delete it.",
              "We'll set fixed time limits before the pilot ends and list them here.",
            ]],
            ["check", "Your choices", [
              "Students: ask your school's administrator to see, correct or delete your data.",
              "Schools: ask us through Book a meeting, and we'll handle it.",
              "Personal app: deleting the app deletes everything it stored.",
            ]],
            ["school", "Students and parents", [
              "TopGuard Edu is set up by schools. Each school is responsible for telling students and parents about it and getting any consent its country requires.",
              "Web apps opened inside TopGuard Edu, like Desmos or Google Classroom, are run by their own companies under their own privacy policies.",
            ]],
            ["external", "This website", [
              "Book a meeting stores your name, email, organization, role, type, size, best times and message, and is used only to reply to you.",
              "School admins sign in with their email address and a one-time code.",
            ]],
          ];

export function Privacy() {
  return (
    <SiteLayout>
      <PageHero meta={`Draft · last updated ${LEGAL_UPDATED}`} title="What we collect, and what we never see"
        lead="Plain English, app by app. This is a draft for review before the pilot.">
        <div className="fk-note" style={{ marginTop: 26, maxWidth: 760 }}>
          <Ico n="sos" s={18} /><span><b>Being updated.</b> This draft was written before the family app. It doesn't yet describe the family features
            (family map, chat, photos and voice notes, notices, and phone model). It will be rewritten before launch.</span>
        </div>
      </PageHero>

      <Section title="Three products, three answers" tight>
        <div className="fk-grid three">
          {[
            ["home", "TopGuard (Personal)", "Your profiles, schedules, cards, codes, SOS contact and activity stay on your iPhone. Nothing is sent to us."],
            ["book", "TopGuard Edu", "The school sees your phone's status (for example \"inside the school area: yes\"), never what you do on it."],
            ["globe", "This website", "Only what you type into the Book a meeting form, used to reply to you."],
          ].map(([icon, t, d], i) => (
            <Reveal key={t} delay={i * 60} className="fk-card"><span className="fk-ico"><Ico n={icon} s={18} /></span><h3>{t}</h3><p>{d}</p></Reveal>
          ))}
        </div>
      </Section>

      <Section alt title="Everything the school app stores" intro="This is the complete list. If it isn't here, the app doesn't send it to us." tight>
        <Reveal><div className="fk-table-wrap">
          <table className="fk-table">
            <thead><tr><th>What</th><th>Exactly</th><th>Why</th></tr></thead>
            <tbody>{EDU_DATA.map(([w, e, y]) => <tr key={w}><th scope="row">{w}</th><td>{e}</td><td className="muted">{y}</td></tr>)}</tbody>
          </table>
        </div></Reveal>
      </Section>

      <Section title="We pause apps. We don't watch people."
        intro="The phone works out by itself whether it's inside the school area and shares only yes or no. No GPS coordinates, addresses or map of where someone goes ever leave the phone." tight>
        <div className="fk-grid four">
          {["Which apps are opened, or for how long", "Messages, photos and contacts", "Browsing history", "GPS coordinates or addresses"].map((x) => (
            <div key={x} className="fk-fact" style={tone("danger")}><span className="fk-ico"><Ico n="x" s={16} w={2.6} /></span>{x}</div>
          ))}
        </div>
        <p className="fk-muted fk-small" style={{ marginTop: 14 }}>This section describes TopGuard Edu (schools). The family app shares location with your family on the family map; see the note at the top.</p>
      </Section>

      <Section alt title="Who sees it, how long we keep it, and your choices" tight>
        <div className="fk-grid two">
          {DETAILS.map(([icon, t, items], i) => (
            <Reveal key={t as string} delay={(i % 2) * 60} className="fk-card">
              <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 14 }}><span className="fk-ico"><Ico n={ICON[icon as string] ?? (icon as string)} s={18} /></span><h3 style={{ margin: 0 }}>{t as string}</h3></div>
              <Checks items={items as string[]} />
            </Reveal>
          ))}
        </div>
        <p className="fk-muted fk-small" style={{ marginTop: 20 }}>Draft for review, not legal advice. Questions? <Link to="/#contact" className="fk-link">Contact us</Link>. See also our <Link to="/terms" className="fk-link">terms of service</Link>.</p>
      </Section>
    </SiteLayout>
  );
}

/** Old panel icon names used in DETAILS mapped to the website's icons. */
const ICON: Record<string, string> = { school: "book", external: "globe" };

/* ---------- Terms (draft text unchanged) ---------- */

const TERMS: [string, string[]][] = [
  ["What these terms cover", [
    "The TopGuard website, the TopGuard iPhone app (Personal), the TopGuard Edu iPhone app and the admin panel. Together, \"TopGuard\".",
    "By using TopGuard you agree to these terms. If you use it for a school or company, you agree on its behalf.",
  ]],
  ["Pilot and early access", [
    "TopGuard is in an early pilot. Features may change, may not always work, and may be removed.",
    "We'll tell pilot schools about important changes before they happen.",
  ]],
  ["Accounts", [
    "Sign in only with your own email address and keep it secure.",
    "Each TopGuard Edu account is linked to one phone, approved in person by the school.",
    "Tell us or your school straight away if you think someone else is using your account.",
  ]],
  ["Schools and organizations", [
    "You decide who uses TopGuard, set the hours, area and apps, and handle issues fairly.",
    "You must have the right to use TopGuard with your students or staff, tell them how it works, and get any consent the law in your country requires.",
    "Use the data only to run focus rules at your school, and keep it private.",
  ]],
  ["Using TopGuard fairly", [
    "Don't try to get around, break, copy or reverse-engineer TopGuard, or attack its servers.",
    "Don't use it to watch, track or harass anyone, or for anything illegal.",
  ]],
  ["Safety and emergencies", [
    "TopGuard is not an emergency service. Phone calls and Emergency SOS are designed to keep working during focus, but don't rely on TopGuard for anyone's safety.",
    "Apple can change how iPhone and Screen Time work, which may affect TopGuard without notice.",
  ]],
  ["Your data", ["Our privacy page explains exactly what we collect and why. It is part of these terms."]],
  ["Fees", ["Any price, for the pilot or after launch, will be agreed with you in writing before anything is charged."]],
  ["No guarantees", [
    "During the pilot, TopGuard is provided \"as is\", without promises that it will be available, error-free or fit for a particular purpose.",
    "As far as the law allows, we aren't responsible for indirect losses, such as lost time or missed messages.",
  ]],
  ["Ending", [
    "You can stop using TopGuard at any time. Schools can ask us to close their account and delete their data.",
    "We may pause or close accounts that break these terms.",
  ]],
  ["Changes and contact", [
    "We'll update this page and the date at the top when these terms change.",
    "Which country's law applies will be set before launch.",
    "Questions? Use Book a meeting.",
  ]],
];

export function Terms() {
  return (
    <SiteLayout>
      <PageHero meta={`Draft · last updated ${LEGAL_UPDATED}`} title="Terms of service, in plain English"
        lead="The rules for using TopGuard during the pilot. Short on purpose; nothing hidden in small print." />
      <section className="fk-section tight">
        <div className="fk-wrap">
          <ol className="fk-grid two" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {TERMS.map(([t, items], i) => (
              <Reveal as="li" key={t} className="fk-card" delay={(i % 2) * 60}>
                <div style={{ display: "flex", gap: 14, alignItems: "center" }}><span className="fk-step"><span className="num">{i + 1}</span></span><h3 style={{ margin: 0 }}>{t}</h3></div>
                {items.map((x) => <p key={x} style={{ marginTop: 10 }}>{x}</p>)}
              </Reveal>
            ))}
          </ol>
          <p className="fk-muted fk-small" style={{ marginTop: 20 }}>Draft for review, not legal advice. iPhone is a trademark of Apple Inc. See also our <Link to="/privacy" className="fk-link">privacy page</Link>.</p>
        </div>
      </section>
    </SiteLayout>
  );
}

/* ---------- 404 ---------- */

export function NotFound() {
  const t = useT();
  return (
    <SiteLayout>
      <section className="fk-section">
        <div className="fk-wrap fk-feature" style={tone("family")}>
          <Reveal className="fk-feature-copy">
            <h1>{t("This page is resting.", "Bu səhifə dincəlir.", "Эта страница отдыхает.")}</h1>
            <p>{t("The address may be mistyped, or the page has moved. Everything else is open.", "Ünvan səhv yazıla bilər və ya səhifə köçüb. Qalan hər şey açıqdır.", "Возможно, адрес набран с ошибкой или страница переехала. Всё остальное открыто.")}</p>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 30 }}>
              <Link to="/" className="fk-btn">{t("Go to the home page", "Ana səhifəyə keçin", "На главную")}</Link>
              <Link to="/how-it-works" className="fk-btn ghost">{t("How it works", "Necə işləyir", "Как это работает")}</Link>
            </div>
          </Reveal>
          <Reveal className="fk-feature-art" delay={80}><FamilyTimeWindow /></Reveal>
        </div>
      </section>
    </SiteLayout>
  );
}

