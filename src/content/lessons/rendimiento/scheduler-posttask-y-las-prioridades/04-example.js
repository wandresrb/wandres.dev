const control = new AbortController();

scheduler.postTask(() => calcularSugerencias(consulta), {
  priority: 'user-visible',
  signal: control.signal,
}).catch((e) => {
  if (e.name !== 'AbortError') throw e;    // cancelar no es un error real
});

// El usuario sigue escribiendo: la sugerencia anterior ya no vale
control.abort();
