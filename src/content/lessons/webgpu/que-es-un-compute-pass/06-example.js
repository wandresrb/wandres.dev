const datos = new Float32Array([1, 2, 3, 4, 5, 6, 7]);   // 7 elementos: no es potencia de dos
const bytes = datos.byteLength;

const bufIn = device.createBuffer({
  size: bytes,
  usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
});
device.queue.writeBuffer(bufIn, 0, datos);

const bufOut = device.createBuffer({
  size: bytes,
  usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC,
});

// El buffer de staging es el unico que se puede mapear en CPU.
const bufRead = device.createBuffer({
  size: bytes,
  usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
});

const bindGroup = device.createBindGroup({
  layout: pipeline.getBindGroupLayout(0),
  entries: [
    { binding: 0, resource: { buffer: bufIn } },
    { binding: 1, resource: { buffer: bufOut } },
  ],
});

const enc = device.createCommandEncoder();
const pass = enc.beginComputePass({ label: 'duplicar' });
pass.setPipeline(pipeline);
pass.setBindGroup(0, bindGroup);
pass.dispatchWorkgroups(Math.ceil(datos.length / 64));   // 1 workgroup
pass.end();
enc.copyBufferToBuffer(bufOut, 0, bufRead, 0, bytes);
device.queue.submit([enc.finish()]);

await bufRead.mapAsync(GPUMapMode.READ);
const resultado = new Float32Array(bufRead.getMappedRange().slice(0));
bufRead.unmap();
// Float32Array [2, 4, 6, 8, 10, 12, 14]
