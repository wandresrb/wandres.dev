function puedeSerVertice(b) {
  return (b.usage & GPUBufferUsage.VERTEX) !== 0;
}

function estaLibre(b) {
  return b.mapState === 'unmapped';
}
