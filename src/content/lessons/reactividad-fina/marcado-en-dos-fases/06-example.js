// MAL: ejecuta durante el marcado
function planificar(efecto) { ejecutar(efecto); }

// BIEN: encola, y la cola se vacia despues del marcado
function planificar(efecto) {
  if (Cola) Cola.add(efecto);
  else lote(() => Cola.add(efecto));
}
