// core.cjs  →  el estado vive aqui, una sola vez
let instancia;
module.exports.getStore = () => (instancia ??= crearStore());

// index.js (ESM)  y  index.cjs (CJS) reexportan el mismo nucleo
export { getStore } from "./core.cjs";
