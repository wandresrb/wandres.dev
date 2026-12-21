// Una sola invalidacion y un solo layout, al final del fotograma.
const alturas = filas.map(f => f.previousElementSibling.offsetHeight); // leer
for (let i = 0; i < filas.length; i++) {
  filas[i].style.height = `${alturas[i]}px`;                            // escribir
}
