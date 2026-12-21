function leerMV(reg) {
  const clave = (e) => JSON.stringify(e.vv);
  const orden = [...reg.entradas].sort((x, y) => (clave(x) < clave(y) ? -1 : 1));
  return [...new Set(orden.map((e) => e.valor))]; // determinista y sin duplicados
}
