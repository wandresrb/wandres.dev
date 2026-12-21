// rollup.config.js — el perfil de una LIBRERIA, no de una app
export default {
  input: "src/index.ts",
  external: ["react", "react-dom"], // NO empaquetar: las resuelve el consumidor
  output: [
    { file: "dist/index.js", format: "es" }, // ESM: preserva estructura
  ],
  // sin minificar, sin inlinear deps, sin target agresivo
};
