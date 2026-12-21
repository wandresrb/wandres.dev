function senal(inicial, opciones = {}) {
  const nodo = { valor: inicial, observadores: new Set(), iguales: opciones.iguales ?? Object.is };
  const leer = () => { seguir(nodo); return nodo.valor; };
  leer.set = (sig) => {
    const v = typeof sig === 'function' ? sig(nodo.valor) : sig;
    if (nodo.iguales(nodo.valor, v)) return v;
    nodo.valor = v;
    lote(() => marcar(nodo, SUCIO));    // antes: for (...) correr(o)
    return v;
  };
  return leer;
}
