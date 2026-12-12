import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AuthProvider } from "./lib/auth";
import App from "./App";
import { LangProvider } from "./site/i18n";
import { storedTheme } from "./lib/motion";
import "./brand-fonts.css";   // brand book fonts: Space Grotesk + Inter (2026-12-08)
import "./styles.css";
import "./panel.css";
import "./panel-night.css";   // panel in the website's Studio Night look (2026-12-07)
import "./panel-brandbook.css";  // panel layout from the brand book: sidebar on the left (2026-12-09)
import "./panel-mascot.css";  // colours and type of the homepage mascot look (2026-12-09)
import "./panel-school.css";  // logged-in school dashboard: mascot look on the sidebar layout, chats, import (2026-12-09)
import "./panel-clean.css";   // calmer panel layout: two summary cards, row menus, light only (2026-12-12)
import "./site/fk-theme.css";
import "./site/fk.css";

// Light or dark (website and panel share it): set before the first paint so a dark page never flashes light.
// A link can pick the appearance: ?appearance=light or ?appearance=dark (also remembered, like the switch).
const askedLook = new URLSearchParams(window.location.search).get("appearance");
if (askedLook === "light" || askedLook === "dark") { try { localStorage.setItem("fokusda.panelTheme", askedLook); } catch { /* private window */ } }
document.documentElement.dataset.panelTheme = storedTheme();

createRoot(document.getElementById("root")!).render(
  <StrictMode><LangProvider><AuthProvider><App /></AuthProvider></LangProvider></StrictMode>,
);
