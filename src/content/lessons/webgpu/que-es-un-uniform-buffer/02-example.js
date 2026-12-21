const bufferCamara = device.createBuffer({
  label: 'camara',
  size: 208,                                  // múltiplo de 4, ver más abajo
  usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
});

const datos = new Float32Array(52);           // 52 × 4 = 208 bytes
datos.set(matrizVista, 0);
datos.set(matrizProyeccion, 16);
datos.set(matrizViewProj, 32);
datos.set(posicionCamara, 48);
datos[51] = tiempo;

device.queue.writeBuffer(bufferCamara, 0, datos);
