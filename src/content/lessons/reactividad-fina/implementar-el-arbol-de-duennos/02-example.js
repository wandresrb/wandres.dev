let Duenno = null;

function registrar(nodo) {
  if (Duenno) Duenno.hijos.push(nodo);
}

function alLimpiar(fn) {
  if (Duenno) Duenno.limpiezas.push(fn);
  else fn();                       // sin duenno, limpiar de inmediato es lo menos malo
}

function limpiar(nodo) {
  for (const hijo of nodo.hijos) desechar(hijo);
  nodo.hijos.length = 0;
  for (const fn of nodo.limpiezas) {
    try { fn(); } catch (e) { console.error('fallo en limpieza', e); }
  }
  nodo.limpiezas.length = 0;
}

function desechar(nodo) {
  limpiar(nodo);
  if (nodo.fuentes) desatar(nodo);
  nodo.estado = LIMPIO;
}

function raiz(fn) {
  const nodo = { hijos: [], limpiezas: [], fuentes: null, contexto: Duenno?.contexto ?? null };
  const dA = Duenno, oA = Observador;
  Duenno = nodo; Observador = null;
  try { return fn(() => desechar(nodo)); }
  finally { Duenno = dA; Observador = oA; }
}

function duennoActual() { return Duenno; }

function conDuenno(duenno, fn) {
  const dA = Duenno, oA = Observador;
  Duenno = duenno; Observador = null;
  try { return fn(); } finally { Duenno = dA; Observador = oA; }
}
