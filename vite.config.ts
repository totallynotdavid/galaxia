import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { site } from "./src/site.ts";

export default defineConfig({
  base: site.base,
  plugins: [react()],
});
