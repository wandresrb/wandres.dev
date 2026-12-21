const grupoObjeto = device.createBindGroup({
  layout: layoutObjeto,
  entries: [{ binding: 0, resource: { buffer: bufferObjetos, offset: 0, size: 128 } }],
});
