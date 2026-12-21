const MARCA = Symbol.for("@acme/store/instancia");
if (globalThis[MARCA]) {
  console.warn("@acme/store cargado dos veces: probable dual package hazard");
}
globalThis[MARCA] = true;
