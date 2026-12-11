import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Reads ../.env (the project root). Only these two variables reach the browser.
// The secret key is never exposed: its name does not start with either prefix, and the check below enforces it.
const PREFIXES = ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY"];

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, "..", PREFIXES);
  for (const [k, v] of Object.entries(env)) {
    if (/SECRET/i.test(k) || /^sb_secret_/.test(v)) throw new Error(`Refusing to expose ${k} to the browser`);
  }
  return { plugins: [react()], envDir: "..", envPrefix: PREFIXES, server: { port: 5173, host: true },   // host: reachable from phones on the same Wi-Fi
    // Public serving ("Start Public Website.command"): IP addresses are always allowed; also allow the Cloudflare tunnel name.
    preview: { host: true, allowedHosts: [".trycloudflare.com"] } };
});
