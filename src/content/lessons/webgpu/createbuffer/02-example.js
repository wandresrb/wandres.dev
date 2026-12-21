const buffer = device.createBuffer({
  label: 'vertices del terreno',
  size: 4096,
  usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
  mappedAtCreation: false,
});
