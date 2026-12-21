const TAM = numParticulas * STRIDE;

const buffers = [0, 1].map((i) => device.createBuffer({
  label: `estado ${i}`,
  size: TAM,
  usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.VERTEX,
}));

device.queue.writeBuffer(buffers[0], 0, estadoInicial);

// El grupo 0 lee de buffers[0] y escribe en buffers[1]; el grupo 1 al revés.
const grupos = [0, 1].map((i) => device.createBindGroup({
  label: `sim ${i}`,
  layout: layoutSim,
  entries: [
    { binding: 0, resource: { buffer: bufferParams } },
    { binding: 1, resource: { buffer: buffers[i] } },       // lectura
    { binding: 2, resource: { buffer: buffers[1 - i] } },   // escritura
  ],
}));
