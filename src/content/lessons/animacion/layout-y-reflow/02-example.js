// Patologico: N layouts sincronos forzados en un solo fotograma.
for (const fila of filas) {
  fila.style.height = `${fila.previousElementSibling.offsetHeight}px`;
}
