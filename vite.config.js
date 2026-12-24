import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // import x from "@/components/…"  →  src/components/…
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) }
  },
  server: {
    port: 5173,
    // Dev only: forward API calls to the backend running separately
    proxy: { "/api": process.env.VITE_DEV_API || "http://localhost:5000" }
  },
  build: {
    rollupOptions: {
      output: {
        // Keep React and the router in their own long-cached chunk
        manualChunks: { vendor: ["react", "react-dom", "react-router-dom"] }
      }
    }
  }
});
