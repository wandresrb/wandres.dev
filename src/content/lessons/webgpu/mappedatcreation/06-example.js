const buffer = device.createBuffer({
  size: 1024,
  usage: GPUBufferUsage.VERTEX,
  mappedAtCreation: true,
});

new Float32Array(buffer.getMappedRange(0, 512)).set(posiciones);
new Float32Array(buffer.getMappedRange(512, 512)).set(normales);
buffer.unmap();
