const indices = device.createBuffer({
  label: 'indices de la malla',
  size: datosIndices.byteLength,
  usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST,
});
device.queue.writeBuffer(indices, 0, datosIndices);

pase.setIndexBuffer(indices, 'uint16');
