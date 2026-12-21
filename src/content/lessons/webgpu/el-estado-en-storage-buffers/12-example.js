// Ping-pong: dos buffers y dos bind groups que se alternan.
const uso = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST;
const bufA = device.createBuffer({ size: bytes, usage: uso });
const bufB = device.createBuffer({ size: bytes, usage: uso });

const bgAB = device.createBindGroup({ layout, entries: [
  { binding: 0, resource: { buffer: uniforms } },
  { binding: 1, resource: { buffer: bufA } },   // lee
  { binding: 2, resource: { buffer: bufB } },   // escribe
]});
const bgBA = device.createBindGroup({ layout, entries: [
  { binding: 0, resource: { buffer: uniforms } },
  { binding: 1, resource: { buffer: bufB } },
  { binding: 2, resource: { buffer: bufA } },
]});

let paridad = 0;
function frame() {
  const pass = enc.beginComputePass();
  pass.setPipeline(pipeIntegrar);
  pass.setBindGroup(0, paridad === 0 ? bgAB : bgBA);
  pass.dispatchWorkgroups(Math.ceil(N / 64));
  pass.end();
  paridad ^= 1;
}
