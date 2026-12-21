// LA VERSION QUE TODO EL MUNDO ESCRIBE PRIMERO
async function frame() {
  const staging = device.createBuffer({                    // (1)
    size: TAM,
    usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
  });

  const encoder = device.createCommandEncoder();
  const pase = encoder.beginComputePass();
  pase.setPipeline(pipeline); pase.setBindGroup(0, grupo);
  pase.dispatchWorkgroups(grupos);
  pase.end();
  encoder.copyBufferToBuffer(trabajo, 0, staging, 0, TAM);

  await staging.mapAsync(GPUMapMode.READ);                 // (2) y (3)
  device.queue.submit([encoder.finish()]);

  const datos = new Float32Array(staging.getMappedRange());
  staging.unmap();                                          // (4)
  usar(datos);                                              // (5)

  requestAnimationFrame(frame);
}
