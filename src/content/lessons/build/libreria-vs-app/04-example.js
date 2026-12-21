// ANTIPATRON: configuracion de APP aplicada a una libreria
export default {
  input: "src/index.ts",
  output: { file: "dist/index.js", format: "iife" }, // formato de app
  plugins: [minify()],           // el consumidor ya minificara
  // sin external: incrusta React y rompe su singleton
};
