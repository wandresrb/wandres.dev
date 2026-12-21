const PASADAS = 8;
for (let pasada = 0; pasada < PASADAS; pasada++) {
  const bitBase = pasada * 4;
  device.queue.writeBuffer(uni[pasada], 0,
    new Uint32Array([n, bitBase, numBloques]));
  // histograma -> scan (3 dispatches) -> dispersion
  // los bind groups alternan A->B y B->A segun la paridad
}
