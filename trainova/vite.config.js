import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // In development, requests to /api are forwarded to the Express server (server/.env PORT=5000),
  // so the React app and the API share one origin and no VITE_API_URL is needed locally.
  server: {
    proxy: { "/api": "http://localhost:5000" },
  },
});
