// catastrofico: fuerza un layout por iteracion
for (const fila of filas) {
  const alto = fila.offsetHeight;      // lee -> fuerza layout
  fila.style.height = alto * 1.5 + 'px'; // escribe -> ensucia
}
