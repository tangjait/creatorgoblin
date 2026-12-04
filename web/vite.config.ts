import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  // Flow pictures (public/profile.jpg) ship in the same build the Worker serves.
  publicDir: fileURLToPath(new URL("../public", import.meta.url)),
  build: { outDir: "dist", emptyOutDir: true },
});
