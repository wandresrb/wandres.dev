async function medirGPU(device, grabar, repeticiones = 50) {
  // Calentamiento: la primera pasada incluye compilacion y reservas.
  for (let i = 0; i < 5; i++) {
    const e = device.createCommandEncoder();
    grabar(e);
    device.queue.submit([e.finish()]);
  }
  await device.queue.onSubmittedWorkDone();

  const t0 = performance.now();
  for (let i = 0; i < repeticiones; i++) {
    const e = device.createCommandEncoder();
    grabar(e);
    device.queue.submit([e.finish()]);
  }
  await device.queue.onSubmittedWorkDone();
  const t1 = performance.now();

  return (t1 - t0) / repeticiones;
}

const ms = await medirGPU(device, (e) => {
  const p = e.beginComputePass();
  p.setPipeline(pipeline);
  p.setBindGroup(0, grupo);
  p.dispatchWorkgroups(1024);
  p.end();
});
console.log(`${ms.toFixed(3)} ms por lanzamiento`);
