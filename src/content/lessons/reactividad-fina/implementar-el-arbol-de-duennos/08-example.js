function registrar(nodo) {
  nodo.padre = Duenno;
  if (Duenno) Duenno.hijos.push(nodo);
}
