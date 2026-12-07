import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite dev-server config.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 8001,        // frontend URL: http://localhost:8001
    host: true,        // listen on all interfaces (reachable from the LAN)
    strictPort: true,  // fail instead of silently using another port if 8001 is taken
    // Forward /api/* to the backend so the browser sees a single origin (no CORS issues).
    proxy: { "/api": "http://localhost:4000" },
  },
});
