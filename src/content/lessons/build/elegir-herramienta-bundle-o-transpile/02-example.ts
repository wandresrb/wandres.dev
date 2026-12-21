// tsdown sin bundle: preserva el arbol de modulos
import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/**/*.ts"],
  format: ["esm"],
  dts: true,
  unbundle: true,
});
