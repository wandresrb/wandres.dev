const BYTES = CONSULTAS * 8;

// Vive en memoria de la GPU. La GPU escribe aquí, la CPU no lo ve.
const bufferResolucion = device.createBuffer({
  label: "resolucion de timestamps",
  size: BYTES,
  usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC,
});

// Vive en memoria visible desde el host. Solo puede recibir copias.
const bufferLectura = device.createBuffer({
  label: "lectura de timestamps",
  size: BYTES,
  usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
});
