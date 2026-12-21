// INVALIDO. Y este es exactamente el primer intento de casi todo el mundo.
const resultado = device.createBuffer({
  size: 1024,
  usage: GPUBufferUsage.STORAGE | GPUBufferUsage.MAP_READ,
});
