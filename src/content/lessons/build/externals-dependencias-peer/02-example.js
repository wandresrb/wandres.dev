// rollup.config.js — externalizar es cerrar el grafo en el borde
export default {
  input: "src/index.ts",
  external: ["react", "react-dom", "lodash-es"],
  output: { file: "dist/index.js", format: "es" },
};
