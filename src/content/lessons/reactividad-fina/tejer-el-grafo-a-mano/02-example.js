function fuente(valor) {
  return { tipo: 'fuente', valor, observadores: new Set() };
}

function derivada(fuentes, calcular) {
  const nodo = { tipo: 'derivada', valor: undefined, fuentes, observadores: new Set(), sucio: true, calcular };
  for (const f of fuentes) f.observadores.add(nodo);   // aristas fijas, tejidas una vez
  return nodo;
}

function leer(nodo) {
  if (nodo.tipo === 'fuente') return nodo.valor;
  if (nodo.sucio) {
    nodo.valor = nodo.calcular(...nodo.fuentes.map(leer));
    nodo.sucio = false;
  }
  return nodo.valor;
}

function escribir(nodo, valor) {
  if (Object.is(nodo.valor, valor)) return;
  nodo.valor = valor;
  ensuciar(nodo);
}

function ensuciar(nodo) {
  for (const o of nodo.observadores) {
    if (o.sucio) continue;      // ya marcado, sus descendientes tambien
    o.sucio = true;
    ensuciar(o);
  }
}
