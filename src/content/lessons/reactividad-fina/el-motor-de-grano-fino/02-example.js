let Observador = null;

function senal(inicial) {
  let valor = inicial;
  const observadores = new Set();
  const leer = () => {
    if (Observador) { observadores.add(Observador); Observador.fuentes.add(observadores); }
    return valor;
  };
  leer.set = (v) => {
    if (Object.is(valor, v)) return;
    valor = v;
    for (const o of [...observadores]) o.correr();
  };
  return leer;
}

function efecto(fn) {
  const nodo = {
    fuentes: new Set(),
    correr() {
      for (const s of nodo.fuentes) s.delete(nodo);   // desatar las aristas viejas
      nodo.fuentes.clear();
      const anterior = Observador;
      Observador = nodo;
      try { fn(); } finally { Observador = anterior; }
    },
  };
  nodo.correr();
  return nodo;
}
