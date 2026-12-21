// Malo: siempre depende de datosPesados
const resultado = memo(() => {
  const pesado = procesar(datosPesados());
  return visible() ? pesado : null;
});

// Bueno: mientras no sea visible, ni siquiera hay arista con datosPesados
const resultado = memo(() => {
  if (!visible()) return null;
  return procesar(datosPesados());
});
