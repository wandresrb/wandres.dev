// Una version reactiva minima de Map sobre una senal de version
function mapaReactivo() {
  const datos = new Map();
  const version = senal(0);
  return {
    get(k) { version(); return datos.get(k); },
    set(k, v) { datos.set(k, v); version.set(n => n + 1); },
    get size() { version(); return datos.size; },
  };
}
