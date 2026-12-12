import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The site needs no settings and no keys to run.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, host: true },   // host: reachable from phones on the same Wi-Fi
  preview: { host: true, allowedHosts: [".trycloudflare.com"] },
});
