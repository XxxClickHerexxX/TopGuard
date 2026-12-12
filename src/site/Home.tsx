import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BookMeeting } from "./BookMeeting";
import { Reveal, SiteLayout } from "./SiteLayout";
import {
  CarTripCard, ChatScreen, ChildDemo, ChildLocked, Ico, InboxScreen, JoinCheckCard, LockScreenPhone,
  MapScreen, ParentDemo, PersonalScreen, RulesCard, type Tone,
} from "./mocks";

/* Website home, round 2 "Evening" (owner, 2026-12-04: "use all, especially impeccable and apple design, and start over").
   One pinned scroll story opens the page: the iPhone stands on a small evening-green stage; as you scroll the stage grows
   to fill the screen and the family's evening is told over it. Then a white page slides up over it with the rest.
   Structure after the MotionSites design "Moss Island" (pinned story, panel sliding up); the growing frame is adapted from
   React Bits "ScrollExpand" (clip-path inset + smoothstep). Apple HIG: centred, content-first type; one accent; pill buttons
   with 6.9:1 contrast; motion follows scroll, is skipped with Reduce Motion and on small screens.
   Every feature named here exists in the app on TestFlight (checked against the app up to migration 043). Not claimed on
   purpose: App Store availability, price, Face ID app lock, blocking app deletion. Previous home: backups/website-pro-redesign-c-2026-12-04/. */

export const tone = (t: Tone) => ({ "--t": `var(--fk-${t})`, "--t-edge": `var(--fk-${t}-edge)`, "--t-text": `var(--fk-${t}-text)`,
  "--t-soft": `var(--fk-${t}-soft)`, "--t-line": `var(--fk-${t}-line)` }) as CSSProperties;

/** A sentence-ending period in display type. Plus Jakarta Sans leaves a wide gap before "." at display sizes; this tucks it in. */
export const Dot = () => <span className="fk-dot">.</span>;

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
/** 0→1 between edges a and b, eased (smoothstep), as in React Bits ScrollExpand. */
const seg = (p: number, a: number, b: number) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Live countdown, so the Lock Screen feels alive. Stops with Reduce Motion. */
export function useCountdown(start = 48 * 60 + 12) {
  const [s, setS] = useState(start);
  useEffect(() => {
    if (reducedMotion()) return;
    const id = window.setInterval(() => setS((v) => (v > 0 ? v - 1 : start)), 1000);
    return () => window.clearInterval(id);
  }, [start]);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

const PIN_QUERY = "(min-width: 901px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)";

/** True when the story should play with scroll: wide enough, and the visitor hasn't asked for less motion. */
function usePinned() {
  const [pinned, setPinned] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.(PIN_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia?.(PIN_QUERY);
    if (!mq) return;
    const on = () => setPinned(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return pinned;
}

/* ---------- Opening story ---------- */

const STORY_WORDS = ["Dinner", "at", "seven.", "Phones", "rest", "until", "eight."];

export function EveningStory() {
  const root = useRef<HTMLElement>(null);
  const time = useCountdown();
  const pinned = usePinned();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = (s: string) => el.querySelector<HTMLElement>(s);
    const stage = q(".fk-story-stage"), hero = q(".fk-story-hero"), frame = q(".fk-story-frame"), phone = q(".fk-story-phone"),
      copy = q(".fk-story-copy");
    const words = Array.from(el.querySelectorAll<HTMLElement>(".fk-story-words > span"));
    const rest = Array.from(el.querySelectorAll<HTMLElement>(".fk-story-rest"));
    const all = [hero, frame, phone, copy, ...words, ...rest];
    if (!pinned || !stage) { all.forEach((n) => n?.removeAttribute("style")); return; }

    let raf = 0, current = 0, target = 0, running = false;

    const apply = (p: number) => {
      const W = stage.clientWidth, H = stage.clientHeight;
      // 1. The headline lifts away.
      const h = seg(p, 0, 0.22);
      if (hero) { hero.style.opacity = `${1 - h}`; hero.style.transform = `translate3d(0, ${-60 * h}px, 0)`; hero.style.filter = h > 0.01 ? `blur(${h * 8}px)` : ""; hero.style.visibility = h > 0.99 ? "hidden" : ""; }
      // 2. The evening stage grows from a card behind the phone to the whole screen.
      const g = seg(p, 0.06, 0.5);
      // Where the stage starts: just under the headline block (measured, so it never covers the buttons).
      const heroBottom = hero ? hero.offsetTop + hero.offsetHeight : H * 0.5;
      const top0 = Math.min(heroBottom + 40, H - 160);
      const sw = Math.min(W - 64, 1120), side0 = Math.max(0, (W - sw) / 2);
      const r = 40 * (1 - g);
      if (frame) frame.style.clipPath = `inset(${top0 * (1 - g)}px ${side0 * (1 - g)}px 0px ${side0 * (1 - g)}px round ${r}px ${r}px 0px 0px)`;
      // 3. The phone stands on the stage, then moves to the right of the story and fits the screen.
      if (phone) {
        const ph = phone.offsetHeight || 640;
        const endScale = Math.min(1, (H - 64) / ph);
        const y0 = top0 + 56, y1 = (H - ph * endScale) / 2;
        const x1 = Math.min(W * 0.24, 330);
        const m = seg(p, 0.1, 0.56);
        phone.style.transform = `translate3d(calc(-50% + ${x1 * m}px), ${y0 + (y1 - y0) * m}px, 0) scale(${1 + (endScale - 1) * m})`;
      }
      // 4. The statement resolves word by word, then the rest follows.
      const w = seg(p, 0.46, 0.7);
      if (copy) copy.style.visibility = p > 0.42 ? "visible" : "hidden";
      words.forEach((s, i) => {
        const k = clamp(w * 1.6 - i * 0.09);
        s.style.opacity = `${k}`; s.style.transform = `translate3d(0, ${(1 - k) * 24}px, 0)`; s.style.filter = k < 0.99 ? `blur(${(1 - k) * 10}px)` : "";
      });
      rest.forEach((s, i) => {
        const k = seg(p, 0.64 + i * 0.06, 0.78 + i * 0.06);
        s.style.opacity = `${k}`; s.style.transform = `translate3d(0, ${(1 - k) * 18}px, 0)`;
      });
    };

    const read = () => {
      // Ends when the page below starts to slide over (it overlaps the story by 28vh, see .fk-sheet).
      const span = el.offsetHeight - stage.clientHeight - window.innerHeight * 0.28;
      const stick = parseFloat(getComputedStyle(stage).top) || 0;
      return span > 0 ? clamp((stick - el.getBoundingClientRect().top) / span) : 1;
    };
    const tick = () => {
      current += (target - current) * 0.16;
      if (Math.abs(target - current) < 0.0005) { current = target; running = false; }
      apply(current);
      raf = running ? requestAnimationFrame(tick) : 0;
    };
    const onScroll = () => { target = read(); if (!running) { running = true; raf = requestAnimationFrame(tick); } };
    const onResize = () => { target = current = read(); apply(current); };

    onResize();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onResize); };
  }, [pinned]);

  return (
    <section ref={root} className={"fk-story" + (pinned ? " is-pinned" : "")} aria-labelledby="story-title">
      <div className="fk-story-stage">
        <div className="fk-story-frame" aria-hidden="true" />
        <div className="fk-story-hero">
          <div className="fk-wrap">
            <h1 id="story-title">Phones rest<Dot /> <span className="fk-h-accent">Family time stays<Dot /></span></h1>
            <p className="fk-lead">TopGuard lets parents pause distracting apps on the family's iPhones for dinner, homework, bedtime
              or a car trip. Calls keep working, and everything opens again on time.</p>
            <div className="fk-actions">
              <Link to="/#join" className="fk-btn">Join the family test <Ico n="arrow" s={17} w={2.2} /></Link>
              <Link to="/#platform" className="fk-btn ghost">For schools and investors</Link>
            </div>
            <p className="fk-hero-status"><span className="fk-status now">Testing now on iPhone</span><span>Schools next · Workplaces later</span></p>
          </div>
        </div>
        <div className="fk-story-phone"><LockScreenPhone time={time} /></div>
        <div className="fk-story-copy">
          <div className="fk-wrap">
            <p className="fk-story-words" aria-label="Dinner at seven. Phones rest until eight.">
              {STORY_WORDS.map((w, i) => <span key={i} aria-hidden="true">{w.endsWith(".") ? <>{w.slice(0, -1)}<Dot /></> : w}{" "}</span>)}
            </p>
            <p className="fk-story-rest fk-story-lead">A parent starts family time. Apps pause on the phones nearby, the countdown
              stays on every Lock Screen, and at eight everything opens again by itself.</p>
            <ul className="fk-story-rest fk-story-facts">
              <li><Ico n="phone" s={18} /><span>Calls and Emergency SOS keep working</span></li>
              <li><Ico n="clock" s={18} /><span>Ends on time, with no one to remember</span></li>
              <li><Ico n="help" s={18} /><span>Children can ask for more time</span></li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Both phones: parent starts family time, child's phone pauses ---------- */

export function DemoBand() {
  const [on, setOn] = useState(false);
  const touched = useRef(false);
  const band = useRef<HTMLElement>(null);

  // Plays once when the section comes into view, unless the visitor already pressed the button.
  useEffect(() => {
    const el = band.current;
    if (!el) return;
    if (reducedMotion() || !("IntersectionObserver" in window)) { setOn(true); return; }
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { timer = window.setTimeout(() => { if (!touched.current) setOn(true); }, 1100); io.disconnect(); }
    }, { threshold: 0.45 });
    io.observe(el);
    return () => { io.disconnect(); window.clearTimeout(timer); };
  }, []);

  const flip = () => { touched.current = true; setOn((v) => !v); };

  return (
    <section ref={band} className={"fk-demo" + (on ? " is-on" : "")} aria-labelledby="demo-title">
      <div className="fk-wrap">
        <div className="fk-head center">
          <h2 id="demo-title">One tap on your phone<Dot /> Theirs rest too<Dot /></h2>
          <p>Family time pauses apps on the phones near the parent who started it. The phone does the pausing itself
            through Apple's Screen Time, even with TopGuard closed.</p>
        </div>
        <div className="fk-demo-stage">
          <figure className="fk-demo-phone"><ParentDemo running={on} /><figcaption>Parent</figcaption></figure>
          <div className="fk-demo-control">
            <button type="button" className="fk-btn" onClick={flip} aria-pressed={on}>
              <Ico n={on ? "unlock" : "users"} s={17} />{on ? "End family time" : "Start family time"}
            </button>
            <p className="fk-demo-state" aria-live="polite">{on ? "Aysel's phone is resting until 20:00." : "Aysel's apps are open."}</p>
          </div>
          <figure className="fk-demo-phone"><ChildDemo locked={on} /><figcaption>Aysel, in the same room</figcaption></figure>
        </div>
      </div>
    </section>
  );
}

/* ---------- Features: tiles ---------- */

const TILES: { id: string; size: "wide" | "one" | "full"; title: string; text: string; art: ReactNode }[] = [
  { id: "ask", size: "wide", title: "Kids can ask. Parents decide.",
    text: "A child asks for more time with a reason. You get a notification and answer in a tap.",
    art: <div className="fk-tile-pair"><ChildLocked /><InboxScreen /></div> },
  { id: "rules", size: "one", title: "Rules that run themselves",
    text: "Dinner, Bedtime, Homework. Set the days, times and people once.",
    art: <div className="fk-tile-flat"><RulesCard /></div> },
  { id: "map", size: "one", title: "Your family on one map",
    text: "Every family phone, with your places around it. Seen only by your family.",
    art: <MapScreen /> },
  { id: "chat", size: "one", title: "A family chat with notices",
    text: "Photos, voice notes and polls. Mark a notice Urgent when it matters.",
    art: <ChatScreen /> },
  { id: "car", size: "one", title: "Just the people in the car",
    text: "Start a car trip and only that group's phones rest, until you end it.",
    art: <div className="fk-tile-flat"><CarTripCard /></div> },
  { id: "personal", size: "full", title: "Focus for yourself, too",
    text: "In Personal mode you make your own focus profiles. Start them with a timer, a schedule, an NFC tag or a QR code, take short breaks, block websites as well as apps, and keep emergency unlocks so you're never stuck.",
    art: <PersonalScreen /> },
];

export function Tiles() {
  return (
    <section id="features" className="fk-section">
      <div className="fk-wrap">
        <Reveal className="fk-head center">
          <h2>Everything a family needs to put phones down together<Dot /></h2>
          <p>Family time is where it starts. These are the parts families use every day.</p>
        </Reveal>
        <div className="fk-tiles">
          {TILES.map((t) => (
            <article key={t.id} id={t.id === "personal" ? "personal" : undefined} className={"fk-tile " + t.size}>
              <div className="fk-tile-copy"><h3>{t.title}</h3><p>{t.text}</p></div>
              <div className="fk-tile-art" aria-hidden="true">{t.art}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Safety ---------- */

export function Safety() {
  return (
    <section id="safety" className="fk-section fk-alt">
      <div className="fk-wrap">
        <Reveal className="fk-head center">
          <h2>It pauses apps<Dot /> Never people<Dot /></h2>
          <p>TopGuard never stops your family from reaching each other or getting help.</p>
        </Reveal>
        <div className="fk-safety">
          <ul className="fk-promises">
            {([
              ["phone", "Calls and SOS keep working", "Phone calls and Emergency SOS work during every lock, and Messages to your family stays open. A parent can choose more apps to keep open."],
              ["device", "You know every phone", "Before a phone joins, you see its model and iOS version. Not the phone you expect? Don't add it."],
              ["bell", "Told when it matters", "If TopGuard is removed from a child's phone, or a phone goes quiet for a day, parents get a notification."],
              ["shield", "Only parents decide", "Children can ask, but only parents lock, unlock and change rules. Other adults, like grandparents, join without those powers."],
            ] as [string, string, string][]).map(([i, h, p]) => (
              <li key={h}><Ico n={i} s={22} /><h3>{h}</h3><p>{p}</p></li>
            ))}
          </ul>
          <figure className="fk-safety-card">
            <JoinCheckCard />
            <figcaption>When someone joins with your code, you see the exact iPhone and add it only if it's the right one.</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

/* ---------- Platform: schools, workplaces, investors ---------- */

export function Platform() {
  return (
    <section id="platform" className="fk-section">
      <div className="fk-wrap">
        <Reveal className="fk-head center">
          <h2>One system, built in order<Dot /></h2>
          <p>Everyone uses the same TopGuard app; what each person can do depends on their role. We're building it one group
            at a time, and we say plainly what's ready.</p>
        </Reveal>
        <ol className="fk-road">
          {([
            ["Families", "Testing now", true, "Parents, children and other adults on iPhone, through Apple's TestFlight.", "/#join", "Join the family test"],
            ["Schools and universities", "Next", false, "Lesson rules from the school's timetable. In school hours, school rules take priority over family rules.", "/school-university", "Tell us about your school"],
            ["Workplaces", "Later", false, "Focus rules for work sites, shifts and safety-critical areas, on the same system.", "/industrial", "Keep me posted"],
          ] as [string, string, boolean, string, string, string][]).map(([h, s, now, p, to, cta]) => (
            <li key={h} className={now ? "now" : ""}>
              <span className={"fk-status" + (now ? " now" : "")}>{s}</span>
              <h3>{h}</h3>
              <p>{p}</p>
              <Link to={to} className="fk-link">{cta} <Ico n="arrow" s={15} /></Link>
            </li>
          ))}
        </ol>
        <div className="fk-investors">
          <div>
            <h3>Investors and partners</h3>
            <p>We're glad to walk you through the app on real phones, the roadmap, and what families have told us during testing.</p>
          </div>
          <Link to="/?for=other#join" className="fk-btn ghost">Book a meeting <Ico n="arrow" s={16} /></Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */

const FAQ: { q: string; a: ReactNode }[] = [
  { q: "Can I download TopGuard today?",
    a: "Not from the App Store yet. TopGuard is in testing on iPhone through Apple's TestFlight. Leave your details below and we'll invite your family to the test." },
  { q: "Which phones does it work on?",
    a: "Locks use Apple's Screen Time, so they work on iPhone and iPad. Everyone who should be locked needs TopGuard on their own iPhone or iPad." },
  { q: "Do calls still work when apps are paused?",
    a: "Yes. Phone calls and Emergency SOS keep working, and Messages to your family stays open. A parent can choose more apps to keep open." },
  { q: "Who can see where we are?",
    a: "Only your family. The family map shows where each family phone is to the members of your family. Family time also uses location to lock only the phones that are near the parent who started it." },
  { q: "Can a child just delete the app?",
    a: "iPhones let people remove apps, so we don't pretend otherwise. If TopGuard is removed from a child's phone, or the phone hasn't checked in for a day, the parents get a notification." },
  { q: "Who decides when phones lock?",
    a: "Parents. They start family time or a car trip, set rules like Dinner and Bedtime, and approve when a child asks for more time. Other adults in the family, like grandparents, can be added too." },
  { q: "What about schools?",
    a: <>TopGuard for schools comes after the family app. When it arrives, school rules will take priority over family rules during school hours. <Link to="/school-university" className="fk-link">Read more</Link></> },
];

export function Faq() {
  return (
    <section id="faq" className="fk-section fk-alt">
      <div className="fk-wrap fk-faq-grid">
        <div className="fk-faq-head">
          <h2>Questions<Dot /></h2>
          <p>Something else on your mind? <Link to="/#join" className="fk-link">Ask us</Link></p>
        </div>
        <div className="fk-faq">
          {FAQ.map((f) => <details key={f.q}><summary>{f.q}<span className="fk-faq-x" aria-hidden="true"><Ico n="plus" s={16} /></span></summary><p>{f.a}</p></details>)}
        </div>
      </div>
    </section>
  );
}

/* ---------- Join ---------- */

/** `?for=other` (investors, partners) or `?for=school` opens the form already set to that type. */
export function Join() {
  const [params] = useSearchParams();
  const kind = params.get("for");
  const type = kind === "other" || kind === "school" || kind === "industrial" ? kind : "family";
  const family = type === "family";
  return (
    <section id="join" className="fk-section">
      <div className="fk-wrap fk-join">
        <div className="fk-join-copy">
          <h2>{family ? <>Try TopGuard with your family<Dot /></> : <>Talk to the TopGuard team<Dot /></>}</h2>
          <p>{family
            ? "Tell us a little about your family and we'll email you an invite to the iPhone test, then help you set up. Schools, workplaces and investors can use the same form: pick your type and we'll reply."
            : "Tell us who you are and what you'd like to see. We'll email you to set a time, and walk you through the app on real phones."}</p>
          <ul className="fk-list">
            {(family
              ? ["An iPhone or iPad for each person you want to lock", "A few minutes to set up your family", "Your feedback, so we can make it better"]
              : ["A live walk-through of the family app", "Where schools and workplaces fit on the roadmap", "Honest answers on what's ready and what isn't"]).map((x) => (
              <li key={x}><Ico n="check" s={16} w={2.4} />{x}</li>
            ))}
          </ul>
        </div>
        <BookMeeting key={type} defaultType={type} cta={type === "family" ? "Ask for an invite" : "Book a meeting"} />
      </div>
    </section>
  );
}

/** The sections every home layout shares after its opening. */
export function HomeSections() {
  return (<><Tiles /><Safety /><Platform /><Faq /><Join /></>);
}

export function Home() {
  return (
    <SiteLayout>
      <EveningStory />
      <div className="fk-sheet">
        <DemoBand />
        <HomeSections />
      </div>
    </SiteLayout>
  );
}
