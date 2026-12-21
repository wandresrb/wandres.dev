// Version A: intercalada. Un layout completo por iteracion.
function duplicarAlturas(filas) {
  for (const fila of filas) {
    const alto = fila.offsetHeight;        // <-- fuerza layout
    fila.style.height = alto * 2 + 'px';   // <-- lo vuelve a invalidar
  }
}
