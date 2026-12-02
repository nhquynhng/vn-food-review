// Cấu hình Vite cho React, Tailwind và chuyển tiếp /api tới backend cổng 8000.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: { exclude: ["maplibre-gl"] },
  server: { proxy: { "/api": "http://127.0.0.1:8000" } },
});
