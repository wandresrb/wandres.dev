let Duenno = null;   // el ambito que posee lo que se cree ahora

function registrar(nodo) { if (Duenno) Duenno.hijos.push(nodo); }

function alLimpiar(fn) {
  if (Duenno) Duenno.limpiezas.push(fn);
  else fn();                                  // sin duenno, limpiar de inmediato
}
