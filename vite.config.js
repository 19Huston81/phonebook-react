import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
        configure: (proxy, options) => {
          proxy.on("error", (err) => {
            if (err.code === "ECONNREFUSED") {
              // Тихо игнорируем ошибки, если сервер не запущен
            } else {
              console.error("Proxy error:", err);
            }
          });
        }, // <-- Здесь была опечатка в предыдущем варианте
      },
    },
  }, // <-- ВАЖНО: запятая, разделяющая server и build

  build: {
    // 1. Увеличиваем лимит предупреждения до 1000 КБ
    chunkSizeWarningLimit: 1000,

    // 2. Настраиваем ручное разделение чанков
    rollupOptions: {
      output: {
        manualChunks: {
          // React и роутер в отдельный чанк
          vendor: ["react", "react-dom", "react-router-dom"],

          // Иконки в отдельный чанк
          icons: ["lucide-react"],

          // Тяжелая библиотека Excel в отдельный чанк
          excel: ["xlsx-js-style"],
        },
      },
    },
  },
});
