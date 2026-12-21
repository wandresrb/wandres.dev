// Firma de escalera: una lectura y una escritura por iteracion.
for (const fila of filas) {
  fila.style.height = fila.querySelector(".contenido").offsetHeight + "px";
}

// Sin escalera: todas las lecturas, luego todas las escrituras.
const alturas = filas.map((f) => f.querySelector(".contenido").offsetHeight);
for (const [i, fila] of filas.entries()) {
  fila.style.height = alturas[i] + "px";
}
