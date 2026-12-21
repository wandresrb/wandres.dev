function untrack<T>(fn: () => T): T {
  const previo = activo;
  activo = null;            // durante fn nadie escucha: ninguna lectura registra
  try {
    return fn();
  } finally {
    activo = previo;        // se restaura el observador anterior
  }
}
