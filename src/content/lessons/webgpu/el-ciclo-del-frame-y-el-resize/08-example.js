let pendiente = null;
new ResizeObserver((entries) => { pendiente = entries[0]; }).observe(canvas);

function frame(t) {
  if (pendiente) { ajustarTamano(); pendiente = null; }
  // ... resto del fotograma
}
