import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// base "./" so the build works from any folder or host path (claude.ai artifact, file server)
export default defineConfig({ base: "./", plugins: [react()], server: { host: "127.0.0.1" } });
