// MAL: en la segunda vuelta, alguien escribe buf[li] mientras
// otro todavia lee buf[li - offset] de la vuelta anterior.
for (var offset: u32 = 1u; offset < TAM; offset <<= 1u) {
  if (li >= offset) { buf[li] += buf[li - offset]; }
  workgroupBarrier();
}

// BIEN: separar la lectura de la escritura con su propia barrera.
for (var offset: u32 = 1u; offset < TAM; offset <<= 1u) {
  var suma = buf[li];
  if (li >= offset) { suma += buf[li - offset]; }
  workgroupBarrier();          // todos han leido
  buf[li] = suma;
  workgroupBarrier();          // todos han escrito
}
