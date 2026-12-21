const grupo = device.createBindGroup({
  layout,
  entries: [{ binding: 0, resource: destino.createView() }],
});
