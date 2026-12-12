// The privacy policy of the family app. The text lives in privacy-family.html (English for now) and was
// checked against what the app really collects. /delete-account and the app stores link here.
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useT } from "../site/i18n";
import { MxLayout } from "./Layout";
import { PageTop } from "./blocks";
import body from "./privacy-family.html?raw";
import "./legal.css";

export function MxPrivacy() {
  const t = useT();
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);
  // Links to other pages of this site move without a full reload.
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a"); const href = a?.getAttribute("href");
      if (href && href.startsWith("/")) { e.preventDefault(); navigate(href); }
    };
    el.addEventListener("click", click); return () => el.removeEventListener("click", click);
  }, [navigate]);
  return (
    <MxLayout>
      <div className="sr">
        <PageTop title={t("Your family's privacy.", "Ailənizin məxfiliyi.", "Конфиденциальность вашей семьи.")}
          lead={t("What the Top Guard app collects, why we need it, where it is kept and how you can delete it. Last updated 11 December 2026.",
            "Top Guard tətbiqi nə toplayır, niyə lazımdır, harada saxlanılır və necə silə bilərsiniz. Mətn hələlik ingilis dilindədir. Son yeniləmə: 11 dekabr 2026.",
            "Что собирает приложение Top Guard, зачем это нужно, где хранится и как это удалить. Текст пока на английском. Обновлено 11 декабря 2026.")} />
        <section className="sr-sec"><div className="mx-wrap"><div className="legal-body" lang="en" ref={ref} dangerouslySetInnerHTML={{ __html: body }} /></div></section>
      </div>
    </MxLayout>
  );
}
