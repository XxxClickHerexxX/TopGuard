/* Home page preview (2026-12-04, fourth direction): Control room + Try it + Handbook.
   The home page IS a working TopGuard dashboard: press Start family time and the child's phone locks; act as the child to
   ask for time; approve it as the parent. School and Workplace tabs show the other consoles. Example data only. */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChildDemo, Ico, type Tone } from "../site/mocks";
import { StudentEarlyLeave, StudentLesson, WorkShiftConcept } from "./screens";
import { ContactForm, Fk, MxLayout, Plate } from "./Layout";
import "./console.css";

type Mode = "family" | "school" | "work";
type Req = "none" | "pending" | "approved" | "declined";

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const tone = (t: Tone) => ({ "--t": `var(--fk-${t})`, "--t-soft": `var(--fk-${t}-soft)`, "--t-text": `var(--fk-${t}-text)` }) as React.CSSProperties;

/* ---------- Family console ---------- */
function useFamily() {
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(60 * 60);
  const [req, setReq] = useState<Req>("none");
  const [log, setLog] = useState<{ t: string; text: string; tone: Tone }[]>([
    { t: "18:40", text: "Murad's phone checked in again", tone: "brand" },
    { t: "18:00", text: "Homework ended · apps open for Aysel", tone: "school" },
  ]);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running]);
  const add = (text: string, t: Tone) => setLog((l) => [{ t: "now", text, tone: t }, ...l].slice(0, 5));
  return {
    running, left, req, log,
    start() { setRunning(true); setLeft(60 * 60); setReq("none"); add("Family time started · 3 phones resting", "family"); },
    stop() { setRunning(false); setReq("none"); add("Family time ended · apps open", "places"); },
    ask() { setReq("pending"); add("Aysel asks for 10 more minutes", "meals"); },
    answer(ok: boolean) { setReq(ok ? "approved" : "declined"); add(ok ? "You gave Aysel 10 more minutes" : "You declined Aysel's request", ok ? "places" : "danger"); },
    reset() { setRunning(false); setLeft(60 * 60); setReq("none"); },
  };
}

const PEOPLE: { name: string; role: string; phone: string; tone: Tone }[] = [
  { name: "Aysel", role: "Child", phone: "iPhone 13", tone: "meals" },
  { name: "Murad", role: "Child", phone: "iPhone 15 Pro", tone: "school" },
  { name: "Leyla", role: "Grandmother", phone: "iPhone 12", tone: "bedtime" },
];
const WEEK = [["Mon", 95], ["Tue", 120], ["Wed", 80], ["Thu", 140], ["Fri", 60], ["Sat", 150], ["Sun", 130]] as const;

function WeekChart() {
  const [hover, setHover] = useState<number | null>(null);
  const max = 160;
  return (
    <div className="cx-chart" role="img" aria-label={"Minutes locked this week, example data: " + WEEK.map(([d, v]) => `${d} ${v}`).join(", ")}>
      <div className="cx-chart-plot" onMouseLeave={() => setHover(null)}>
        {[0, 60, 120].map((g) => <i key={g} className="grid" style={{ bottom: `${(g / max) * 100}%` }}><span>{g}</span></i>)}
        {WEEK.map(([d, v], i) => (
          <button key={d} type="button" className={"bar" + (hover === i ? " on" : "")} style={{ height: `${(v / max) * 100}%` }}
            onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} aria-label={`${d}: ${v} minutes`}>
            {hover === i && <span className="tip"><b>{v} min</b>{d}</span>}
          </button>
        ))}
      </div>
      <div className="cx-chart-x">{WEEK.map(([d]) => <span key={d}>{d}</span>)}</div>
    </div>
  );
}

function FamilyConsole({ f }: { f: ReturnType<typeof useFamily> }) {
  const resting = f.running ? (f.req === "approved" ? 2 : 3) : 0;
  return (
    <div className="cx-grid">
      <section className="cx-card cx-hero-card" style={tone("family")}>
        <div className="cx-card-head"><span className="cx-ico"><Ico n="users" s={18} /></span><div><b>Family time</b><small>Pause apps on phones near you</small></div>
          {f.running && <span className="cx-pill live">Live</span>}</div>
        <div className="cx-clock mx-num" aria-live="polite">{f.running ? fmt(f.left) : "60:00"}</div>
        <div className="cx-seg">{Array.from({ length: 12 }, (_, i) => <i key={i} className={f.running && i < Math.ceil((f.left / 3600) * 12) ? "on" : ""} />)}</div>
        <div className="cx-actions">
          {f.running
            ? <button type="button" className="cx-btn ghost" onClick={f.stop}>End family time</button>
            : <button type="button" className="cx-btn" data-next={!f.running} onClick={f.start}><Ico n="lock" s={16} w={2.4} />Start family time</button>}
          <span className="cx-note">Calls, family messages and SOS stay open</span>
        </div>
      </section>

      <section className="cx-card cx-stats">
        <div><small>Phones resting</small><b className="mx-num">{resting}<span>/3</span></b></div>
        <div><small>Waiting for you</small><b className="mx-num">{f.req === "pending" ? 1 : 0}</b></div>
        <div><small>Next rule</small><b>Bedtime <span>21:30</span></b></div>
      </section>

      <section className="cx-card cx-people">
        <h3>Family</h3>
        {PEOPLE.map((p) => {
          const locked = f.running && !(p.name === "Aysel" && f.req === "approved");
          return (
            <div key={p.name} className="cx-person" style={tone(p.tone)}>
              <span className="cx-av">{p.name[0]}{locked && <i><Ico n="lock" s={8} w={3} /></i>}</span>
              <div><b>{p.name}</b><small>{p.role} · {p.phone}</small></div>
              <span className={"cx-state" + (locked ? " locked" : "")}>{locked ? "Resting" : p.name === "Aysel" && f.req === "approved" ? "+10 min" : "Open"}</span>
            </div>
          );
        })}
      </section>

      <section className="cx-card cx-inbox" data-next={f.req === "pending"}>
        <h3>Inbox</h3>
        {f.req === "pending" ? (
          <div className="cx-request" style={tone("meals")}>
            <div><b>+10 min for Aysel</b><small>“I'm finishing my maths homework”</small></div>
            <div className="cx-row"><button type="button" className="cx-btn ghost sm" onClick={() => f.answer(false)}>Decline</button><button type="button" className="cx-btn sm" onClick={() => f.answer(true)}>Approve</button></div>
          </div>
        ) : <p className="cx-empty">{f.req === "approved" ? "Done. Aysel's apps are open for 10 minutes." : f.req === "declined" ? "Declined. Aysel's phone keeps resting." : "No requests. Children ask here when they need more time."}</p>}
        <ul className="cx-log">{f.log.map((l, i) => <li key={i} style={tone(l.tone)}><i /><span>{l.text}</span><time>{l.t}</time></li>)}</ul>
      </section>

      <section className="cx-card cx-map">
        <h3>Map <small>Latest position only</small></h3>
        <svg viewBox="0 0 320 170" role="img" aria-label="Example family map: Aysel and Murad at home, Leyla at the park">
          <path d="M-5 60 C 80 50, 140 80, 330 62" className="road" /><path d="M90 -5 C 100 70, 70 120, 110 180" className="road" /><path d="M-5 140 C 120 130, 200 150, 330 128" className="road" />
          <circle cx="190" cy="78" r="46" className="zone" /><text x="190" y="138" textAnchor="middle" className="zone-t">Home · 120 m</text>
          <g className="pin" style={tone("meals")}><circle cx="178" cy="70" r="11" /><text x="178" y="74" textAnchor="middle">A</text></g>
          <g className="pin" style={tone("school")}><circle cx="205" cy="88" r="11" /><text x="205" y="92" textAnchor="middle">M</text></g>
          <g className="pin" style={tone("bedtime")}><circle cx="62" cy="128" r="11" /><text x="62" y="132" textAnchor="middle">L</text></g>
        </svg>
      </section>

      <section className="cx-card cx-week">
        <h3>This week <small>Minutes locked · example data</small></h3>
        <WeekChart />
      </section>

      <section className="cx-card cx-rules">
        <h3>Today</h3>
        {[["meals", "meals", "Dinner", "19:00–20:00 · Everyone"], ["moon", "bedtime", "Bedtime", "21:30–07:00 · Aysel, Murad"], ["book", "school", "Homework", "16:30–18:00 · Aysel"]].map(([i, t, a, b]) => (
          <div key={a} className="cx-rule" style={tone(t as Tone)}><span className="cx-ico sm"><Ico n={i} s={15} /></span><div><b>{a}</b><small>{b}</small></div></div>
        ))}
      </section>
    </div>
  );
}

/* ---------- School and workplace consoles ---------- */
function SchoolConsole({ leave, setLeave }: { leave: Req; setLeave: (r: Req) => void }) {
  return (
    <div className="cx-grid school">
      <section className="cx-card cx-stats wide">
        <div><small>Phones locked</small><b className="mx-num">612</b></div>
        <div><small>Outside the zone</small><b className="mx-num">9</b></div>
        <div><small>Early leave today</small><b className="mx-num">{leave === "approved" ? 4 : 3}</b></div>
        <div><small>Phones to approve</small><b className="mx-num">2</b></div>
      </section>
      <section className="cx-card cx-classes">
        <h3>Classes now <small>Lesson 3</small></h3>
        {[["9B", 26, 28], ["10A", 30, 30], ["11C", 22, 25], ["11D", 27, 27]].map(([c, a, b]) => (
          <div key={c as string} className="cx-class"><b>{c}</b><div className="cx-meter"><i style={{ width: `${((a as number) / (b as number)) * 100}%` }} /></div><span className="mx-num">{a}/{b}</span></div>
        ))}
      </section>
      <section className="cx-card cx-inbox" data-next={leave === "pending" || leave === "none"}>
        <h3>Needs you</h3>
        {leave === "approved" ? <p className="cx-empty">Approved. Murad gets a gate code; leaving is not recorded as a violation.</p> : (
          <div className="cx-request" style={tone("school")}>
            <div><b>Early leave: Murad, 9B</b><small>Dentist appointment · 12:40</small></div>
            <div className="cx-row"><button type="button" className="cx-btn ghost sm" onClick={() => setLeave("declined")}>Decline</button><button type="button" className="cx-btn sm" onClick={() => setLeave("approved")}>Approve</button></div>
          </div>
        )}
        <ul className="cx-log">
          <li style={tone("meals")}><i /><span>Kamran left the zone · 15 min to return</span><time>11:02</time></li>
          <li style={tone("brand")}><i /><span>Aysel's battery was 3% · No signal, not a violation</span><time>10:40</time></li>
          <li style={tone("places")}><i /><span>Daily check · every phone confirmed</span><time>07:52</time></li>
        </ul>
      </section>
      <section className="cx-card cx-roles">
        <h3>Who sees what</h3>
        {[["Principal", "Whole school, staff, settings"], ["Teachers", "Their classes live, attendance"], ["Security", "Early-leave codes at the gate"]].map(([a, b]) => (
          <div key={a} className="cx-rule"><span className="cx-ico sm" style={tone("school")}><Ico n="user" s={15} /></span><div><b>{a}</b><small>{b}</small></div></div>
        ))}
      </section>
    </div>
  );
}

function WorkConsole() {
  return (
    <div className="cx-grid work">
      <section className="cx-card cx-concept">
        <Plate status="later">Concept · not built yet</Plate>
        <h3>North Tower site, day shift</h3>
        <p>A workplace is the same TopGuard idea, applied to a site and a shift: phones rest inside the site during the shift, work apps and calls stay open, supervisors see who is in the zone.</p>
        <div className="cx-stats inline">
          <div><small>Crew on site</small><b className="mx-num">42</b></div>
          <div><small>Shift ends</small><b className="mx-num">17:30</b></div>
          <div><small>Lunch break</small><b className="mx-num">12:30</b></div>
        </div>
      </section>
    </div>
  );
}

/* ---------- Guided steps beside the phone ---------- */
function Guide({ items }: { items: { done: boolean; text: ReactNode }[] }) {
  const next = items.findIndex((i) => !i.done);
  return (
    <ol className="cx-guide">
      {items.map((it, i) => <li key={i} className={it.done ? "done" : i === next ? "next" : ""}><span>{it.done ? <Ico n="check" s={13} w={3} /> : i + 1}</span><em>{it.text}</em></li>)}
    </ol>
  );
}

/* ---------- Handbook chapters ---------- */
const CHAPTERS: { to: string; title: string; text: string; status?: [ "now" | "next" | "later" | "build", string] }[] = [
  { to: "/#how", title: "How a rule works", text: "A place, a time and the people in it. Rules run on each phone, even offline." },
  { to: "/families", title: "Families", text: "Family time, rules, places, ask-for-time, the family map and chat.", status: ["now", "Testing now"] },
  { to: "/school-university", title: "Schools and universities", text: "Lesson locks in the school zone, phone approval, attendance, early leave.", status: ["next", "Next"] },
  { to: "/industrial", title: "Workplaces", text: "Sites, wards and secure floors, by shift.", status: ["later", "Later"] },
  { to: "/privacy", title: "Safety and privacy", text: "Calls and SOS never paused. Latest position only. Kids ask, parents decide." },
  { to: "/investors", title: "Investors", text: "What is built, what is next, and why families come first.", status: ["now", "Open to talk"] },
];

export function ConsoleHome() {
  const [mode, setMode] = useState<Mode>("family");
  const f = useFamily();
  const [leave, setLeave] = useState<Req>("none");
  const phone = useMemo(() => {
    if (mode === "school") return leave === "approved" ? <StudentEarlyLeave /> : <StudentLesson />;
    if (mode === "work") return <WorkShiftConcept />;
    return <ChildDemo locked={f.running && f.req !== "approved"} />;
  }, [mode, leave, f.running, f.req]);
  const phoneKey = `${mode}-${leave}-${f.running}-${f.req}`;

  return (
    <MxLayout>
      <section className="cx-intro">
        <div className="mx-wrap cx-intro-in">
          <div>
            <h1>See TopGuard working.</h1>
            <p>This is the real family dashboard with example data. Start family time, then ask for more time as Aysel, and answer as her parent.</p>
          </div>
          <div className="cx-intro-cta"><Link to="/contact" className="mx-btn">Ask for a family invite</Link><a href="#handbook" className="mx-more">Read the handbook <Ico n="arrow" s={16} /></a></div>
        </div>
      </section>

      <section className="cx-stage">
        <div className="mx-wrap">
          <div className="cx-window">
            <div className="cx-bar">
              <div className="cx-tabs" role="tablist" aria-label="Choose a console">
                {([["family", "Family", "Testing now"], ["school", "School", "Next"], ["work", "Workplace", "Concept"]] as const).map(([m, l, s]) => (
                  <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)}>{l}<small>{s}</small></button>
                ))}
              </div>
              <span className="cx-who">{mode === "family" ? "Məmmədov family · Nərmin (parent)" : mode === "school" ? "School No. 20 · Leyla Hüseynova (staff)" : "North Tower site · supervisor"}</span>
              <button type="button" className="cx-reset" onClick={() => { f.reset(); setLeave("none"); }}><Ico n="unlock" s={14} />Reset demo</button>
            </div>
            <div className="cx-body">
              <div className="cx-main" role="tabpanel">
                {mode === "family" ? <FamilyConsole f={f} /> : mode === "school" ? <SchoolConsole leave={leave} setLeave={setLeave} /> : <WorkConsole />}
              </div>
              <aside className="cx-side">
                <div className="cx-phone"><Fk><div key={phoneKey} className="mx-phone-swap">{phone}</div></Fk></div>
                {mode === "family" && (
                  <>
                    <button type="button" className="cx-btn act" disabled={!f.running || f.req !== "none"} data-next={f.running && f.req === "none"} onClick={f.ask}>
                      <Ico n="clock" s={15} w={2.4} />Act as Aysel: ask for 10 more minutes
                    </button>
                    <Guide items={[
                      { done: f.running, text: <>Press <b>Start family time</b></> },
                      { done: f.req !== "none", text: <>Act as Aysel and <b>ask for time</b></> },
                      { done: f.req === "approved" || f.req === "declined", text: <>Answer in the <b>Inbox</b></> },
                    ]} />
                  </>
                )}
                {mode === "school" && <Guide items={[{ done: leave !== "none", text: <>Approve Murad's <b>early leave</b></> }, { done: leave === "approved", text: <>His phone shows a <b>gate code</b></> }]} />}
                {mode === "work" && <p className="cx-side-note">TopGuard Work is a concept. Tell us what your site needs.</p>}
              </aside>
            </div>
          </div>
          <p className="cx-foot">Example family, school and data. Everything on this page runs in your browser; nothing is sent anywhere.</p>
        </div>
      </section>

      <section id="handbook" className="mx-section alt">
        <div className="mx-wrap">
          <div className="cx-hb-head"><h2>The TopGuard handbook</h2><p>Everything about how TopGuard works, for each kind of place, in plain words.</p></div>
          <div className="cx-hb">
            {CHAPTERS.map((c, i) => (
              <Link key={c.title} to={c.to} className="cx-chapter">
                <span className="n mx-num">{String(i + 1).padStart(2, "0")}</span>
                <div><b>{c.title}</b><p>{c.text}</p></div>
                {c.status && <Plate status={c.status[0]}>{c.status[1]}</Plate>}
                <Ico n="arrow" s={18} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="mx-section"><div className="mx-wrap"><ContactForm /></div></section>
    </MxLayout>
  );
}
