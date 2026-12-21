var encontrado = false;
var resultado = 0u;

for (var y = 0u; y < alto; y = y + 1u) {
  for (var x = 0u; x < ancho; x = x + 1u) {
    if rejilla[y * ancho + x] == objetivo {
      resultado = y * ancho + x;
      encontrado = true;
      break;                 // sale solo del bucle interior
    }
  }
  if encontrado { break; }   // y este del exterior
}
