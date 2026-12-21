const TAM = 256, GRUPOS = 512;

const bufDatos = device.createBuffer({
  size: n * 4,
  usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
});
const bufParciales = device.createBuffer({
  size: GRUPOS * 4,
  usage: GPUBufferUsage.STORAGE,
});
const bufTotal = device.createBuffer({
  size: 4,
  usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC,
});

// Dos uniforms distintos: cada pasada tiene su conteo.
const uniA = device.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
const uniB = device.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
device.queue.writeBuffer(uniA, 0, new Uint32Array([n]));
device.queue.writeBuffer(uniB, 0, new Uint32Array([GRUPOS]));

const layout = pipeline.getBindGroupLayout(0);
const bgA = device.createBindGroup({ layout, entries: [
  { binding: 0, resource: { buffer: uniA } },
  { binding: 1, resource: { buffer: bufDatos } },
  { binding: 2, resource: { buffer: bufParciales } },
]});
const bgB = device.createBindGroup({ layout, entries: [
  { binding: 0, resource: { buffer: uniB } },
  { binding: 1, resource: { buffer: bufParciales } },
  { binding: 2, resource: { buffer: bufTotal } },
]});

const enc = device.createCommandEncoder();
const pass = enc.beginComputePass();
pass.setPipeline(pipeline);
pass.setBindGroup(0, bgA);
pass.dispatchWorkgroups(GRUPOS);      // n -> 512 parciales
pass.setBindGroup(0, bgB);
pass.dispatchWorkgroups(1);           // 512 -> 1
pass.end();
device.queue.submit([enc.finish()]);
