function memo(fn, inicial, opciones = {}) {
  const nodo = { fn, valor: inicial, /* ... */ };
  // en ejecutar: const v = nodo.fn(nodo.valor);
}

// Uso: un acumulador reactivo
const maximo = memo(prev => Math.max(prev, medicion()), -Infinity);
