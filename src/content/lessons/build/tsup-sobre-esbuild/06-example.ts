// tsup.config.ts con las opciones habituales de una libreria
import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  target: "es2022",
  dts: true,
  splitting: true,
  treeshake: true,
  sourcemap: true,
  minify: false,
  clean: true,
});
