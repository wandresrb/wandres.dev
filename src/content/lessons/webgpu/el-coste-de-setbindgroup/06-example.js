const soporta = adapter.features.has('timestamp-query');
const device = await adapter.requestDevice({
  requiredFeatures: soporta ? ['timestamp-query'] : [],
});

const querySet = device.createQuerySet({ type: 'timestamp', count: 2 });
const resolucion = device.createBuffer({
  size: 16, usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC,
});
const lectura = device.createBuffer({
  size: 16, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
});

const pass = encoder.beginRenderPass({
  colorAttachments: [...],
  timestampWrites: { querySet, beginningOfPassWriteIndex: 0, endOfPassWriteIndex: 1 },
});
// ... dibujar ...
pass.end();
encoder.resolveQuerySet(querySet, 0, 2, resolucion, 0);
encoder.copyBufferToBuffer(resolucion, 0, lectura, 0, 16);
device.queue.submit([encoder.finish()]);

await lectura.mapAsync(GPUMapMode.READ);
const t = new BigInt64Array(lectura.getMappedRange());
console.log('pass en ms:', Number(t[1] - t[0]) / 1e6);   // los timestamps son ns
lectura.unmap();
