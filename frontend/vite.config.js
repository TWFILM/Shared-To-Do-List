import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // dev
    host: "0.0.0.0", // Allows Vite to listen on all interfaces
    port: 8080, // Ensure the port matches the one in your Dockerfile
    watch: {
      usePolling: true,
    },
    proxy: { "/api": "http://localhost:3000/api" },
  },
  preview: {
    // production
    host: "0.0.0.0",
    port: 8080,
  },
  build: { chunkSizeWarningLimit: 1600, }
});
