const WG = 256, BLOQUE = 512, PASO_BYTES = 256;

// 1. Precalcular la lista de pasos globales.
const pasos = [];
for (let k = BLOQUE * 2; k <= n; k <<= 1) {
  for (let j = k >> 1; j >= BLOQUE; j >>= 1) pasos.push({ j, k, local: false });
  pasos.push({ j: 0, k, local: true });          // fusion de bloque
}

// 2. Un solo buffer uniform con todas las entradas.
const uni = device.createBuffer({
  size: pasos.length * PASO_BYTES,
  usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
});
const datos = new Uint32Array(pasos.length * PASO_BYTES / 4);
pasos.forEach((p, idx) => {
  const o = idx * PASO_BYTES / 4;
  datos[o] = p.j; datos[o + 1] = p.k; datos[o + 2] = n;
});
device.queue.writeBuffer(uni, 0, datos);

// 3. Layout con offset dinamico y UN solo bind group.
const layout = device.createBindGroupLayout({ entries: [
  { binding: 0, visibility: GPUShaderStage.COMPUTE,
    buffer: { type: 'uniform', hasDynamicOffset: true, minBindingSize: 12 } },
  { binding: 1, visibility: GPUShaderStage.COMPUTE,
    buffer: { type: 'storage' } },
]});
const bg = device.createBindGroup({ layout, entries: [
  { binding: 0, resource: { buffer: uni, size: 12 } },
  { binding: 1, resource: { buffer: bufClaves } },
]});

// 4. Todo el sort en un solo pass.
const pass = enc.beginComputePass();
pass.setBindGroup(0, bg, [0]);
pass.setPipeline(pipeOrdenarBloque);
pass.dispatchWorkgroups(n / BLOQUE);

pasos.forEach((p, idx) => {
  pass.setBindGroup(0, bg, [idx * PASO_BYTES]);
  if (p.local) {
    pass.setPipeline(pipeFusionarBloque);
    pass.dispatchWorkgroups(n / BLOQUE);
  } else {
    pass.setPipeline(pipePasoGlobal);
    pass.dispatchWorkgroups(n / 64);
  }
});
pass.end();
