// Un identificador entero de 1 a 16777215 codificado en RGB
function colorDeId(id) {
  return `rgb(${(id >> 16) & 255} ${(id >> 8) & 255} ${id & 255})`;
}

function idDeColor(r, g, b) {
  return (r << 16) | (g << 8) | b;
}
