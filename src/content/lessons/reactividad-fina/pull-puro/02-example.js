let RelojGlobal = 0;

function fuente(inicial) {
  const nodo = { valor: inicial, version: ++RelojGlobal };
  const leer = () => { seguir(nodo); return nodo.valor; };
  leer.set = (v) => {
    if (Object.is(nodo.valor, v)) return;
    nodo.valor = v;
    nodo.version = ++RelojGlobal;   // eso es todo lo que hace una escritura
  };
  return leer;
}
