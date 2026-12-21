const vertices = new Float32Array([
   0.0,  0.5,   1, 0, 0,
  -0.5, -0.5,   0, 1, 0,
   0.5, -0.5,   0, 0, 1,
]);

const buffer = device.createBuffer({
  label: 'vertices del triangulo',
  size: vertices.byteLength,
  usage: GPUBufferUsage.VERTEX,
  mappedAtCreation: true,
});

new Float32Array(buffer.getMappedRange()).set(vertices);
buffer.unmap();
