import { defineConfig } from "vite";
import elm from "vite-plugin-elm";

export default defineConfig({
  plugins: [
    elm({ debug: true, optimize: false }),
  ],
  build: { target: "es2018" },
});
