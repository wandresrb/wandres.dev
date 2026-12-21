function senal(inicial, opciones = {}) {
  const nodo = {
    valor: inicial,
    observadores: new Set(),
    iguales: opciones.iguales ?? Object.is,
  };
  const leer = () => { seguir(nodo); return nodo.valor; };
  leer.set = (sig) => {
    const v = typeof sig === 'function' ? sig(nodo.valor) : sig;
    if (nodo.iguales(nodo.valor, v)) return v;      // frontera de propagacion
    nodo.valor = v;
    for (const o of [...nodo.observadores]) correr(o);
    return v;
  };
  return leer;
}
