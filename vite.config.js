import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Dev: /api is proxied to the backend so cookies work the same way as on Vercel.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: process.env.DEV_API_TARGET || "https://mis-ruhan-enterprise-backend.onrender.com",
        changeOrigin: true,
        secure: true,
        // Backend checks the Origin header against CLIENT_URL; present the dev origin as allowed one if needed.
      },
    },
  },
});
