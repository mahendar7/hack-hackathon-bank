/// <reference types="vitest/config" />
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    // Requests in tests need an absolute address; no server is contacted.
    env: { VITE_API_URL: "http://localhost/api" },
    setupFiles: "./src/setupTests.ts",
    // Node's fetch needs an absolute URL; the browser resolves "/api" against the page.
    env: { VITE_API_URL: "http://localhost/api" },
  },
});
