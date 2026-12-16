import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// base "./" so the build works from any folder or host path (GitHub Pages, claude.ai artifact).
// Target Safari 15 so older iPhones (an iPhone X stops at iOS 16) run it.
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: { target: ["es2020", "safari15", "chrome100", "firefox100"], cssTarget: ["safari15", "chrome100"] },
  server: { host: "127.0.0.1" },
});
