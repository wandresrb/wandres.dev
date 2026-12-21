const NUM_LOTES = 64;
const BYTES_POR_LOTE = 20;            // version indexada

const argumentos = device.createBuffer({
  label: 'argumentos indirectos',
  size: NUM_LOTES * BYTES_POR_LOTE,
  usage: GPUBufferUsage.INDIRECT
       | GPUBufferUsage.STORAGE
       | GPUBufferUsage.COPY_DST
       | GPUBufferUsage.COPY_SRC,   // para poder leerlos al depurar
});

// Inicializacion desde la CPU de un lote concreto.
const bloque = new Uint32Array([36, 0, 0, 0, 0]); // 36 indices, 0 instancias
device.queue.writeBuffer(argumentos, 7 * BYTES_POR_LOTE, bloque);

// Y en el pass, un comando por lote, con el desplazamiento en BYTES.
for (let i = 0; i < NUM_LOTES; i++) {
  pass.drawIndexedIndirect(argumentos, i * BYTES_POR_LOTE);
}
