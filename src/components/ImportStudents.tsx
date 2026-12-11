import { useMemo, useRef, useState } from "react";
import { L } from "../site/i18n";
import { supabase } from "../lib/supabase";
import { Icon } from "./Icon";

/**
 * Add students from a list (EA 2026-12-09): a CSV / Excel export, or rows pasted from a spreadsheet.
 * Columns are found by their heading (email, name, class / group, in EN, AZ or RU); without headings the email
 * column is the one with "@", a short value like "7A" is the class, and the rest is the name.
 * Sends everything at once to invite_students_rows (migration 052), which also creates classes that don't exist yet.
 * Older servers: falls back to invite_students per class (existing classes only, names are not saved).
 */
interface Row { email: string; name: string; cls: string; ok: boolean }
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function splitLine(line: string, sep: string): string[] {
  if (sep !== ",") return line.split(sep).map((x) => x.trim());
  // CSV with "quoted, values"
  const out: string[] = []; let cur = ""; let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
    else if (c === "," && !q) { out.push(cur.trim()); cur = ""; }
    else cur += c;
  }
  out.push(cur.trim());
  return out;
}

export function parseStudentList(text: string): Row[] {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return [];
  const first = lines[0];
  const sep = first.includes("\t") ? "\t" : first.split(";").length > first.split(",").length ? ";" : ",";
  let cells = lines.map((l) => splitLine(l, sep));
  const head = cells[0].map((h) => h.toLowerCase());
  const find = (re: RegExp) => head.findIndex((h) => re.test(h));
  let iE = find(/e-?mail|e-?poçt|почт|адрес/), iN = find(/name|ad\b|ad,|soyad|имя|фио|şagird|ученик|student/), iC = find(/class|sinif|клас|group|qrup|груп/);
  if (iE >= 0) cells = cells.slice(1);
  else {
    // No headings: guess from the first row.
    const r = cells[0];
    iE = r.findIndex((x) => x.includes("@"));
    iC = r.findIndex((x, i) => i !== iE && /^\d{1,2}\s?[A-Za-zА-Яа-яƏəÇçĞğİıÖöŞşÜü]?$/.test(x));
    iN = r.findIndex((x, i) => i !== iE && i !== iC && x.length > 0);
  }
  if (iN === iE) iN = -1;
  return cells.map((c) => {
    const email = (iE >= 0 ? c[iE] ?? "" : c.find((x) => x.includes("@")) ?? "").toLowerCase().replace(/^mailto:/, "");
    return { email, name: iN >= 0 ? c[iN] ?? "" : "", cls: iC >= 0 ? (c[iC] ?? "").toUpperCase() : "", ok: EMAIL.test(email) };
  }).filter((r) => r.email || r.name);
}

export function ImportStudents({ orgId, usesClasses, classes, onDone }: {
  orgId: string; usesClasses: boolean; classes: { id: string; name: string; kind: string }[]; onDone: () => void;
}) {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const [createClasses, setCreateClasses] = useState(true);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok?: string; error?: string; skipped?: { email: string; reason: string }[] }>({});
  const input = useRef<HTMLInputElement>(null);
  const rows = useMemo(() => parseStudentList(text), [text]);
  const good = rows.filter((r) => r.ok);
  const bad = rows.length - good.length;
  const known = new Set(classes.filter((c) => c.kind === "homeroom").map((c) => c.name.toUpperCase()));
  const newClasses = usesClasses ? Array.from(new Set(good.map((r) => r.cls).filter((c) => c && !known.has(c)))) : [];

  async function readFile(f: File) {
    if (/\.xlsx?$/i.test(f.name)) {
      setResult({ error: L("Save the spreadsheet as CSV first (File › Save as › CSV), or copy the rows and paste them below.",
        "Cədvəli əvvəlcə CSV kimi saxlayın (Fayl › Fərqli saxla › CSV) və ya sətirləri kopyalayıb aşağıya yapışdırın.",
        "Сначала сохраните таблицу как CSV (Файл › Сохранить как › CSV) или скопируйте строки и вставьте ниже.") });
      return;
    }
    setFileName(f.name); setResult({});
    setText(await f.text());
  }

  async function send() {
    setBusy(true); setResult({});
    const payload = good.map((r) => ({ email: r.email, name: r.name || null, class: usesClasses ? r.cls || null : null }));
    let { data, error } = await supabase.rpc("invite_students_rows", { p_org: orgId, p_rows: payload, p_create_classes: createClasses });
    if (error && /invite_students_rows|could not find/i.test(error.message)) {
      // Older server: one invite per existing class.
      const byClass = new Map<string | null, string[]>();
      for (const r of good) {
        const c = usesClasses ? classes.find((x) => x.kind === "homeroom" && x.name.toUpperCase() === r.cls)?.id ?? null : null;
        byClass.set(c, [...(byClass.get(c) ?? []), r.email]);
      }
      const total = { invited: 0, added: 0, skipped: [] as { email: string; reason: string }[], classes_created: [] as string[] };
      error = null;
      for (const [cls, emails] of byClass) {
        const r = await supabase.rpc("invite_students", { p_org: orgId, p_emails: emails, p_class: cls });
        if (r.error) { error = r.error; break; }
        const d = r.data as typeof total;
        total.invited += d.invited; total.added += d.added; total.skipped.push(...d.skipped);
      }
      data = total;
    }
    setBusy(false);
    if (error) return setResult({ error: error.message });
    const d = data as { invited: number; added: number; skipped: { email: string; reason: string }[]; classes_created?: string[] };
    const parts = [
      d.invited ? L(`${d.invited} invited`, `${d.invited} dəvət olundu`, `приглашено: ${d.invited}`) : "",
      d.added ? L(`${d.added} already had an account and joined now`, `${d.added} nəfərin hesabı var idi, indi qoşuldu`, `${d.added} уже имели аккаунт и добавлены`) : "",
      d.classes_created?.length ? L(`new classes: ${d.classes_created.join(", ")}`, `yeni siniflər: ${d.classes_created.join(", ")}`, `новые классы: ${d.classes_created.join(", ")}`) : "",
    ].filter(Boolean);
    setResult({ ok: (parts.join(" · ") || L("Nothing new to add.", "Əlavə ediləcək yeni heç nə yoxdur.", "Нечего добавлять.")) +
      L(". They join when they sign in to the TopGuard app with that email.", ". TopGuard tətbiqinə həmin e-poçtla daxil olanda qoşulurlar.", ". Они присоединятся, когда войдут в TopGuard с этим адресом."), skipped: d.skipped });
    setText(""); setFileName(null); onDone();
  }

  return (
    <div className="stack">
      <div className={"drop-zone" + (over ? " over" : "")} role="button" tabIndex={0}
        onClick={() => input.current?.click()} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") input.current?.click(); }}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) readFile(f); }}>
        <Icon name="users" size={26} />
        <b>{fileName ?? L("Drop a CSV file here, or click to choose", "CSV faylını bura atın və ya seçmək üçün klikləyin", "Перетащите сюда CSV или нажмите, чтобы выбрать")}</b>
        <span className="muted small">{L("Columns: email, name, class (headings in any language). From Excel or Google Sheets: Save as CSV, or copy the rows and paste them below.",
          "Sütunlar: e-poçt, ad, sinif (başlıqlar istənilən dildə). Excel və ya Google Sheets: CSV kimi saxlayın və ya sətirləri kopyalayıb aşağıya yapışdırın.",
          "Столбцы: почта, имя, класс (заголовки на любом языке). Из Excel или Google Таблиц: сохраните как CSV или скопируйте строки и вставьте ниже.")}</span>
        <input ref={input} type="file" accept=".csv,.tsv,.txt,text/csv" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) readFile(f); e.target.value = ""; }} />
      </div>
      <textarea rows={4} value={text} onChange={(e) => { setText(e.target.value); setFileName(null); }}
        placeholder={"email,name,class\naysel@school.az,Aysel Quliyeva,7A\nmurad@school.az,Murad İsmayılov,7B"} aria-label={L("Student list", "Şagird siyahısı", "Список учеников")} />
      {rows.length > 0 && (
        <>
          <div className="row wrap" style={{ gap: 8 }}>
            <span className="badge ok">{L(`${good.length} ready`, `${good.length} hazırdır`, `готово: ${good.length}`)}</span>
            {bad > 0 && <span className="badge bad">{L(`${bad} without a valid email (skipped)`, `${bad} etibarlı e-poçtsuz (buraxılır)`, `${bad} без правильной почты (пропущены)`)}</span>}
            {newClasses.length > 0 && <span className="badge warn">{L(`New classes: ${newClasses.join(", ")}`, `Yeni siniflər: ${newClasses.join(", ")}`, `Новые классы: ${newClasses.join(", ")}`)}</span>}
          </div>
          <div className="import-preview">
            <table><thead><tr><th>{L("Email", "E-poçt", "Почта")}</th><th>{L("Name", "Ad", "Имя")}</th>{usesClasses && <th>{L("Class", "Sinif", "Класс")}</th>}</tr></thead>
              <tbody>{rows.slice(0, 100).map((r, i) => (
                <tr key={i}><td className={r.ok ? "" : "bad"}>{r.email || "—"}</td><td>{r.name || <span className="muted">—</span>}</td>{usesClasses && <td>{r.cls || <span className="muted">—</span>}</td>}</tr>
              ))}</tbody></table>
          </div>
          {rows.length > 100 && <p className="muted small">{L(`And ${rows.length - 100} more rows.`, `Daha ${rows.length - 100} sətir.`, `И ещё ${rows.length - 100} строк.`)}</p>}
          <div className="row wrap">
            {newClasses.length > 0 && <label className="row" style={{ gap: 8 }}><input type="checkbox" checked={createClasses} onChange={(e) => setCreateClasses(e.target.checked)} style={{ width: "auto" }} />
              {L("Create the new classes", "Yeni sinifləri yarat", "Создать новые классы")}</label>}
            <span className="spacer" />
            <button type="button" disabled={busy || good.length === 0} onClick={send}>
              {busy ? L("Adding…", "Əlavə olunur…", "Добавляем…") : L(`Add ${good.length} student${good.length === 1 ? "" : "s"}`, `${good.length} şagird əlavə et`, `Добавить: ${good.length}`)}</button>
          </div>
        </>
      )}
      {result.ok && <div className="notice good">{result.ok}</div>}
      {result.error && <div className="notice warn">{result.error}</div>}
      {(result.skipped?.length ?? 0) > 0 && <div className="notice warn">{L("Not added:", "Əlavə olunmayanlar:", "Не добавлены:")}<ul style={{ margin: "4px 0 0 18px" }}>
        {result.skipped!.slice(0, 50).map((k) => <li key={k.email}><b>{k.email}</b>: {k.reason}</li>)}</ul></div>}
    </div>
  );
}
