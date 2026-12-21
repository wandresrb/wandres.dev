function correr(nodo) {
  desatar(nodo);                    // borrar las aristas de la pasada anterior
  const anterior = Observador;
  Observador = nodo;                // abrir el ambito de recoleccion
  try { nodo.fn(); }
  finally { Observador = anterior; }
}

function efecto(fn) {
  const nodo = { fn, fuentes: new Set() };
  correr(nodo);                     // los efectos son ansiosos: corren al crearse
  return nodo;
}

function sinSeguir(fn) {
  const a = Observador;
  Observador = null;
  try { return fn(); } finally { Observador = a; }
}
