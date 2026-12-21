function crearComputacion(fn, esEfecto) {
  const nodo = {
    fn, valor: undefined, estado: SUCIO, efecto: esEfecto,
    fuentes: new Set(), observadores: new Set(),
    hijos: [], limpiezas: [],
  };
  registrar(nodo);                   // punto 1: al crearse, me posee el duenno actual
  return nodo;
}

function actualizar(nodo) {
  // ... resolucion del estado
  limpiar(nodo);                     // punto 2: al reejecutar, destruyo lo de la pasada anterior
  desatar(nodo);
  const oA = Observador, dA = Duenno;
  Observador = nodo; Duenno = nodo;  // soy observador y duenno a la vez
  try { nodo.valor = nodo.fn(nodo.valor); }
  finally { Observador = oA; Duenno = dA; nodo.estado = LIMPIO; }
}
