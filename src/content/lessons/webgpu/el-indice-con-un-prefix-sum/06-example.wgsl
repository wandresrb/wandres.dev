// Recorrer las particulas de una celda.
let ini = inicios[c];
let fin = inicios[c + 1u];
for (var k: u32 = ini; k < fin; k = k + 1u) {
  let j = ordenado[k];            // indice de la particula vecina
  // ...
}
