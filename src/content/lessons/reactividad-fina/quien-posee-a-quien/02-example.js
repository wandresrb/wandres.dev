let Duenno = null;

function registrar(nodo) {
  if (Duenno) Duenno.hijos.push(nodo);
}

function alLimpiar(fn) {
  if (Duenno) Duenno.limpiezas.push(fn);
}
