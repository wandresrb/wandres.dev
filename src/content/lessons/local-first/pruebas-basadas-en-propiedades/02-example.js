// Generador determinista: la misma semilla reproduce exactamente la misma historia.
function motor(semilla) {
  let a = semilla >>> 0;
  return function siguiente() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function paraTodo(nombre, generar, predicado, casos = 500) {
  for (let i = 0; i < casos; i += 1) {
    const semilla = 0x9e3779b9 ^ i;
    const valor = generar(motor(semilla));
    if (!predicado(valor)) return { nombre, ok: false, semilla, valor };
  }
  return { nombre, ok: true, casos };
}
