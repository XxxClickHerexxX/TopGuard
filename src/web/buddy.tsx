import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ART } from "../components/mascotArt";
import { useT } from "../site/i18n";

/** Top (first called Locky), the lock mascot as a companion on every page (EA 2026-12-09: "give it a friendly name, it's a companion";
 *  "we should be able to move the mascot around wherever we want").
 *  - Arrives once per visit: flies in and lands, says hi (introduces itself the very first time).
 *  - Its eyes follow the pointer. Drag it anywhere: it leans and laughs, and stays where you drop it
 *    (remembered in localStorage as a share of the screen, so it stays on screen when the window changes size).
 *    Its bubble and help panel open on the side that has room.
 *  - Tap: a help panel (how it works, set up or join a family, schools, signing in, talk to a person).
 *  - Press and hold: the shackle comes down, it clicks shut and turns red, then pops open again.
 *  Everything that follows the pointer writes transforms straight to the DOM in one requestAnimationFrame,
 *  so nothing re-renders while you move the mouse. prefers-reduced-motion: no flight, no lean (moving it still works). */
const P = ART.parts;
const HOLD_START = 280, HOLD_MS = 1100;
type Phase = "idle" | "holding" | "rested" | "reopened";
type Topic = "how" | "setup" | "join" | "school" | "signin" | "person";

const POS_KEY = "tg-locky-pos", MET_KEY = "tg-locky-met", MARGIN = 14;
type Pos = { fx: number; fy: number };
const loadPos = (): Pos => {
  try { const p = JSON.parse(localStorage.getItem(POS_KEY) || ""); if (typeof p.fx === "number" && typeof p.fy === "number") return p; } catch { /* none yet */ }
  return { fx: 1, fy: 1 };
};
/** The edge Top hides behind when quiet: the one it was dropped against (left/right first), or none in the open. */
const edgeOf = (p: Pos): "left" | "right" | "top" | "bottom" | null =>
  p.fx <= 0.001 ? "left" : p.fx >= 0.999 ? "right" : p.fy <= 0.001 ? "top" : p.fy >= 0.999 ? "bottom" : null;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const reduced = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function MascotBuddy() {
  const t = useT();
  const root = useRef<HTMLDivElement>(null);
  const mover = useRef<HTMLDivElement>(null);
  const pupils = useRef<SVGGElement[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [carried, setCarried] = useState(false);
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const [arrive, setArrive] = useState(() => {
    try { return !reduced() && !sessionStorage.getItem("tg-buddy"); } catch { return false; }
  });
  const [pos, setPos] = useState<Pos>(loadPos);
  /** Met before? Read once, before the hello marks it (React runs effects twice in development). */
  const [met] = useState(() => { try { return !!localStorage.getItem(MET_KEY); } catch { return true; } });
  const [view, setView] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const g = useRef({ x: 0, y: 0, ox: 0, oy: 0, sx: 0, sy: 0, lx: 0, lean: 0, down: false, moved: false, used: false, t1: 0, t2: 0, t3: 0, raf: 0 });

  const say = (s: string | null, ms = 3200) => {
    window.clearTimeout(g.current.t3);
    setTip(s);
    if (s) g.current.t3 = window.setTimeout(() => setTip(null), ms);
  };

  // Arrival and the first hello.
  useEffect(() => {
    try { sessionStorage.setItem("tg-buddy", "1"); } catch { /* private mode */ }
    const done = window.setTimeout(() => setArrive(false), 1400);   // in case animationend never comes
    try { localStorage.setItem(MET_KEY, "1"); } catch { /* private mode */ }
    const hello = met
      ? t("Hi again! I'm Top. Tap me if you need a hand.", "Yenə salam! Mən Topam. Kömək lazımdırsa, mənə toxun.", "Снова привет! Я Топ. Нажми на меня, если нужна помощь.")
      : t("Hi, I'm Top! I'm here whenever you need help. Just tap me and I'll answer your questions.",
          "Salam, mən Topam! Kömək lazım olanda buradayam. Sadəcə mənə toxun, suallarına cavab verim.",
          "Привет, я Топ! Я рядом, когда нужна помощь. Просто нажми на меня, и я отвечу на твои вопросы.");
    const id = window.setTimeout(() => say(hello, met ? 4200 : 7000), arrive ? 1300 : 900);
    return () => { window.clearTimeout(id); window.clearTimeout(done); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Eyes follow the pointer: one write per frame, no React state.
  useEffect(() => {
    let raf = 0, px = 0, py = 0;
    const paint = () => {
      raf = 0;
      const r = mover.current?.getBoundingClientRect();
      if (!r) return;
      const dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height * 0.6);
      const d = Math.max(1, Math.hypot(dx, dy)), k = Math.min(1, d / 220);
      const tr = `translate(${((dx / d) * 9 * k).toFixed(1)}px, ${((dy / d) * 7 * k).toFixed(1)}px)`;
      pupils.current.forEach((p) => p && (p.style.transform = tr));
    };
    const move = (e: PointerEvent) => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(paint); };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);

  // Peeking out from an edge (EA 2026-12-11: "when Top is hiding and I hover over him he starts moving back and forth,
  // glitching"). With CSS :hover he slid out from under a mouse near the screen edge, lost the hover, slid back under it,
  // and so on. Now he comes out when the pointer touches him and hides again only once it has left both his hiding and
  // his out spots (out to the screen edge, plus a little room). Written to the DOM, no re-render.
  useEffect(() => {
    const ROOM = 16;
    const set = (on: boolean) => {
      const el = root.current;
      if (!el || (el.dataset.peek === "1") === on) return;
      if (on) el.dataset.peek = "1"; else delete el.dataset.peek;
    };
    const move = (e: PointerEvent) => {
      const el = root.current;
      if (!el || e.pointerType === "touch") return;
      const edge = /\btuck-(left|right|top|bottom)\b/.exec(el.className)?.[1];
      if (!edge) return set(false);
      if (el.querySelector(".bd-btn")?.contains(e.target as Node)) return set(true);
      if (el.dataset.peek !== "1") return;
      const r = el.getBoundingClientRect();
      const x0 = edge === "left" ? 0 : r.left - ROOM, x1 = edge === "right" ? window.innerWidth : r.right + ROOM;
      const y0 = edge === "top" ? 0 : r.top - ROOM, y1 = edge === "bottom" ? window.innerHeight : r.bottom + ROOM;
      set(e.clientX >= x0 && e.clientX <= x1 && e.clientY >= y0 && e.clientY <= y1);
    };
    const leave = () => set(false);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("mouseleave", leave);
    return () => { window.removeEventListener("pointermove", move); document.documentElement.removeEventListener("mouseleave", leave); };
  }, []);

  // Keep Top on screen when the window changes size.
  useEffect(() => {
    const onResize = () => setView({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  /** Top's size and the room it can move in. */
  const box = () => {
    const w = mover.current?.offsetWidth || 66, h = mover.current?.offsetHeight || 98;
    return { w, h, rw: Math.max(1, window.innerWidth - w - 2 * MARGIN), rh: Math.max(1, window.innerHeight - h - 2 * MARGIN) };
  };
  const spot = (p: Pos) => { const b = box(); return { left: MARGIN + p.fx * b.rw, top: MARGIN + p.fy * b.rh }; };

  // Escape closes the panel; a click outside closes it too.
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const out = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", out);
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("pointerdown", out); };
  }, [open]);

  useEffect(() => () => { const s = g.current; [s.t1, s.t2, s.t3].forEach((x) => window.clearTimeout(x)); cancelAnimationFrame(s.raf); }, []);

  const place = () => {
    const s = g.current;
    s.raf = 0;
    const b = box();
    const left = Math.max(MARGIN, Math.min(MARGIN + b.rw, s.ox + s.x)), top = Math.max(MARGIN, Math.min(MARGIN + b.rh, s.oy + s.y));
    if (root.current) { root.current.style.left = `${left}px`; root.current.style.top = `${top}px`; }
    if (mover.current) mover.current.style.transform = `rotate(${s.lean.toFixed(1)}deg)`;
  };

  const complete = () => {
    const s = g.current;
    window.clearTimeout(s.t1); window.clearTimeout(s.t2);
    s.used = true;
    setOpen(false);
    setPhase("rested");
    say(t("Shh… apps rest. Calls still work.", "Şş… tətbiqlər dincəlir. Zənglər işləyir.", "Тсс… приложения отдыхают. Звонки работают."), 1700);
    s.t2 = window.setTimeout(() => {
      setPhase("reopened");
      say(t("And open on time!", "Və vaxtında açılır!", "И открываются вовремя!"), 2200);
      s.t2 = window.setTimeout(() => setPhase("idle"), 1400);
    }, 1700);
  };

  const down = (e: React.PointerEvent) => {
    if (e.button !== 0 || phase === "rested") return;
    const s = g.current;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    const at = root.current?.getBoundingClientRect();
    Object.assign(s, { down: true, moved: false, used: false, sx: e.clientX, sy: e.clientY, lx: e.clientX, x: 0, y: 0, lean: 0,
      ox: at?.left ?? 0, oy: at?.top ?? 0 });
    window.clearTimeout(s.t1);
    s.t1 = window.setTimeout(() => {
      if (!s.down || s.moved) return;
      s.used = true;
      setOpen(false);
      setPhase("holding");
      say(t("Keep holding…", "Saxlamağa davam et…", "Держи…"), 4000);
      s.t1 = window.setTimeout(complete, HOLD_MS);
    }, HOLD_START);
  };

  const move = (e: React.PointerEvent) => {
    const s = g.current;
    if (!s.down || phase === "rested") return;
    const x = e.clientX - s.sx, y = e.clientY - s.sy;
    if (!s.moved) {
      if (Math.hypot(x, y) < 8) return;
      s.moved = true; s.used = true;
      window.clearTimeout(s.t1);
      setPhase("idle");
      setOpen(false);
      setCarried(true);
      say(t("Wheee!", "Vuuu!", "Уиии!"), 1500);
    }
    // Lean into the movement, eased so it doesn't jitter.
    const target = reduced() ? 0 : Math.max(-20, Math.min(20, (e.clientX - s.lx) * 1.4));
    s.lean += (target - s.lean) * 0.35;
    s.lx = e.clientX;
    s.x = x; s.y = y;
    if (!s.raf) s.raf = requestAnimationFrame(place);
  };

  const up = () => {
    const s = g.current;
    if (!s.down) return;
    s.down = false;
    window.clearTimeout(s.t1);
    if (s.moved) {
      // Stay where it was dropped.
      const at = root.current!.getBoundingClientRect(), b = box();
      const p = { fx: clamp01((at.left - MARGIN) / b.rw), fy: clamp01((at.top - MARGIN) / b.rh) };
      // Dropped close to an edge: it snaps to that edge and hides there when quiet (EA: "hide it on any edge I want").
      const SNAP = 40;
      if (p.fx * b.rw < SNAP) p.fx = 0; else if ((1 - p.fx) * b.rw < SNAP) p.fx = 1;
      else if (p.fy * b.rh < SNAP) p.fy = 0; else if ((1 - p.fy) * b.rh < SNAP) p.fy = 1;
      try { localStorage.setItem(POS_KEY, JSON.stringify(p)); } catch { /* private mode */ }
      s.lean = 0;
      if (mover.current) mover.current.style.transform = "rotate(0deg)";
      setPos(p);
      setCarried(false);
      say(edgeOf(p)
        ? t("I'll hide here. Tap me when you need me.", "Burada gizlənəcəyəm. Lazım olanda mənə toxun.", "Я спрячусь здесь. Нажми на меня, когда понадоблюсь.")
        : t("I'll wait right here.", "Burada gözləyəcəyəm.", "Я подожду здесь."), 2200);
    } else if (phase === "holding") {
      setPhase("idle");
      say(t("Hold a bit longer", "Bir az da saxla", "Подержи чуть дольше"), 1800);
    }
  };

  const click = () => {
    const s = g.current;
    if (s.used) { s.used = false; return; }   // that was a drag or a hold, not a tap
    say(null);
    setOpen((o) => !o);
    setTopic(null);
  };

  const topics: { id: Topic; q: string }[] = [
    { id: "how", q: t("How does TopGuard work?", "TopGuard necə işləyir?", "Как работает TopGuard?") },
    { id: "setup", q: t("Set up my family", "Ailəmi qurmaq", "Настроить семью") },
    { id: "join", q: t("Join a family someone made", "Mövcud ailəyə qoşulmaq", "Присоединиться к семье") },
    { id: "school", q: t("For my school", "Məktəbim üçün", "Для моей школы") },
    { id: "signin", q: t("Signing in", "Daxil olmaq", "Вход") },
    { id: "person", q: t("Talk to a person", "İnsanla danışmaq", "Поговорить с человеком") },
  ];
  const answer = (id: Topic) => {
    switch (id) {
      case "how": return { text: t(
        "You set the rules once: days, hours and the people. At those times distracting apps rest on the phone, by themselves. Calls, family messages and SOS always stay open, and children can ask for more time.",
        "Qaydaları bir dəfə qurursunuz: günlər, saatlar və insanlar. O vaxtlarda diqqəti yayındıran tətbiqlər telefonda özü dincəlir. Zənglər, ailə mesajları və SOS həmişə açıqdır, uşaqlar əlavə vaxt istəyə bilər.",
        "Вы один раз задаёте правила: дни, часы и людей. В это время отвлекающие приложения на телефоне отдыхают сами. Звонки, сообщения семье и SOS всегда открыты, а дети могут попросить ещё времени."),
        to: "/how-it-works", go: t("See how it works", "Necə işlədiyinə bax", "Как это работает") };
      case "setup": return { text: t(
        "1. Download TopGuard from the App Store or Google Play. 2. Open it on your phone and make your family. 3. Add each child's phone by scanning the QR code, and allow access when the phone asks. 4. Pick a ready rule like homework or bedtime.",
        "1. TopGuard-ı App Store və ya Google Play-dən yükləyin. 2. Onu telefonunuzda açın və ailənizi yaradın. 3. Hər uşağın telefonunu QR kodu skan edərək əlavə edin və telefon soruşanda icazə verin. 4. Dərs və ya yuxu kimi hazır qayda seçin.",
        "1. Скачайте TopGuard в App Store или Google Play. 2. Откройте его на своём телефоне и создайте семью. 3. Добавьте телефон каждого ребёнка, отсканировав QR-код, и разрешите доступ, когда телефон спросит. 4. Выберите готовое правило, например уроки или сон."),
        to: "/#download", go: t("Download the app", "Tətbiqi yüklə", "Скачать приложение") };
      case "join": return { text: t(
        "Open TopGuard on the phone you want to add and choose to join. Scan the QR code on the parent's phone, or type the short code shown under it. A second parent joins the same way.",
        "Əlavə etmək istədiyiniz telefonda TopGuard-ı açın və qoşulmağı seçin. Valideynin telefonundakı QR kodu skan edin və ya altında göstərilən qısa kodu yazın. İkinci valideyn də eyni cür qoşulur.",
        "Откройте TopGuard на телефоне, который хотите добавить, и выберите «Присоединиться». Отсканируйте QR-код на телефоне родителя или введите короткий код под ним. Второй родитель присоединяется так же."),
        to: "/families", go: t("More about families", "Ailələr haqqında", "Подробнее о семьях") };
      case "school": return { text: t(
        "Schools get a staff panel that shows which phones are locked, outside the zone or offline, with timetables that lock and open by themselves. Book a meeting and we'll set it up with you.",
        "Məktəblər hansı telefonların kilidli, zonadan kənar və ya oflayn olduğunu göstərən heyət paneli alır; cədvəllər özü kilidləyir və açır. Görüş təyin edin, sizinlə birlikdə quraq.",
        "Школы получают панель для сотрудников: какие телефоны заблокированы, вне зоны или не в сети, а расписание само блокирует и открывает. Запишитесь на встречу, и мы настроим всё вместе с вами."),
        to: "/education", go: t("TopGuard for schools", "Məktəblər üçün TopGuard", "TopGuard для школ") };
      case "signin": return { text: t(
        "Families sign in inside the TopGuard app on iPhone or Android, there's no family account on the website. School staff sign in to the panel here on the website.",
        "Ailələr iPhone və ya Android-də TopGuard tətbiqinin içində daxil olur, saytda ailə hesabı yoxdur. Məktəb heyəti isə buradan, saytdakı panelə daxil olur.",
        "Семьи входят в приложении TopGuard на iPhone или Android, семейного входа на сайте нет. Сотрудники школ входят в панель здесь, на сайте."),
        to: "/login/education", go: t("School staff sign in", "Məktəb heyəti girişi", "Вход для сотрудников школ") };
      case "person": return { text: t(
        "Write to us and a person from the team answers, usually within a day.",
        "Bizə yazın, komandadan bir insan adətən bir gün ərzində cavab verir.",
        "Напишите нам, и человек из команды ответит, обычно в течение дня."),
        to: "/contact", go: t("Contact us", "Bizimlə əlaqə", "Связаться с нами") };
    }
  };
  const a = topic ? answer(topic) : null;
  const happy = carried || phase === "reopened";
  const closed = phase === "rested";

  const at = spot(pos);
  void view;   // re-render on resize so `spot` uses the new size
  const below = at.top < window.innerHeight * 0.45, onLeft = at.left + 33 < window.innerWidth / 2;
  const edge = edgeOf(pos);
  const tucked = !!edge && !open && !tip && !carried && phase === "idle";
  return (
    <div className={"bd" + (arrive ? " arrive" : "") + (carried ? " carried" : "") + (open ? " open" : "") + (below ? " below" : "") + (onLeft ? " on-left" : "") + (tucked ? " tuck-" + edge : "")}
      ref={root} data-phase={phase} style={{ left: at.left, top: at.top }}>
      {open && (
        <div className="bd-panel" role="dialog" aria-label={t("Top, TopGuard help", "Top, TopGuard kömək", "Топ, помощь TopGuard")}>
          <div className="bd-panel-head">
            <b>{a ? topics.find((x) => x.id === topic)!.q : t("Hi, I'm Top! How can I help?", "Salam, mən Topam! Necə kömək edim?", "Привет, я Топ! Чем помочь?")}</b>
            <button type="button" className="bd-x" onClick={() => setOpen(false)} aria-label={t("Close", "Bağla", "Закрыть")}>×</button>
          </div>
          {a ? (
            <div className="bd-answer">
              {/^1\. /.test(a.text)
                ? <ol className="bd-steps">{a.text.split(/\s(?=\d\.\s)/).map((x) => <li key={x}>{x.replace(/^\d\.\s/, "")}</li>)}</ol>
                : <p>{a.text}</p>}
              <Link to={a.to} className="bd-go" onClick={() => setOpen(false)}>{a.go}</Link>
              <button type="button" className="bd-back" onClick={() => setTopic(null)}>{t("Something else", "Başqa sual", "Другой вопрос")}</button>
            </div>
          ) : (
            <div className="bd-topics">
              {topics.map((x) => <button key={x.id} type="button" onClick={() => setTopic(x.id)}>{x.q}</button>)}
            </div>
          )}
        </div>
      )}
      {tip && !open && <div className="bd-say" aria-live="polite" key={tip}>{tip}</div>}
      <div className="bd-mover" ref={mover} onAnimationEnd={(e) => { if (e.target === e.currentTarget) setArrive(false); }}>
        <button type="button" className="bd-btn"
          aria-label={t("Top, the TopGuard helper. Tap for help, drag to move, press and hold to see a lock.", "Top, TopGuard köməkçisi. Kömək üçün toxunun, yerini dəyişmək üçün sürüşdürün, kilidi görmək üçün basıb saxlayın.", "Топ, помощник TopGuard. Нажмите для помощи, перетащите, чтобы переместить, удерживайте, чтобы увидеть блокировку.")}
          aria-expanded={open}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={click}>
          <svg viewBox="0 0 153 227.58" aria-hidden="true">
            <g className="bd-body">
              <path className={"bd-shackle" + (closed ? " shut" : "")} d={closed ? P.shackle : P.shackleOpen} />
              <path className="bd-edge" d={P.edge} />
              <path className="bd-face" d={P.face} />
              <g className="bd-happy" style={{ display: happy ? undefined : "none" }}>
                <path fill="#FFFFFF" d={P.happyL} /><path fill="#FFFFFF" d={P.happyR} /><path fill="#FFFFFF" d={P.laugh} />
              </g>
              <g className="bd-look" style={{ display: happy ? "none" : undefined }}>
                <g className="bd-eye"><path fill="#FFFFFF" d={P.eyeL} /><g className="bd-pupil" ref={(el) => { if (el) pupils.current[0] = el; }}><path fill="#2E2A2A" d={P.keyL} /><path fill="#FFFFFF" d={P.glintL} /></g></g>
                <g className="bd-eye"><path fill="#FFFFFF" d={P.eyeR} /><g className="bd-pupil" ref={(el) => { if (el) pupils.current[1] = el; }}><path fill="#2E2A2A" d={P.keyR} /><path fill="#FFFFFF" d={P.glintR} /></g></g>
                <path fill="#2E2A2A" d={P.smile} />
              </g>
            </g>
          </svg>
        </button>
      </div>
      <i className="bd-shadow" aria-hidden="true" />
    </div>
  );
}
