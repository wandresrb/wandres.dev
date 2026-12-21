let anterior = null;

function marco(ahora) {
  if (anterior === null) anterior = ahora;     // primer delta: cero
  const dt = Math.min(DT_MAXIMO, ahora - anterior);
  anterior = ahora;
  // ...
}
