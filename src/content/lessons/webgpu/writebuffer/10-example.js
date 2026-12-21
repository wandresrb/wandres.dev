// Anillo propio de staging para escrituras grandes y frecuentes.
const staging = buffersDisponibles.pop() ?? device.createBuffer({
  size: TAM, usage: GPUBufferUsage.MAP_WRITE | GPUBufferUsage.COPY_SRC,
});
await staging.mapAsync(GPUMapMode.WRITE);
new Float32Array(staging.getMappedRange()).set(datosGrandes);
staging.unmap();

const encoder = device.createCommandEncoder();
encoder.copyBufferToBuffer(staging, 0, destino, 0, TAM);
device.queue.submit([encoder.finish()]);
device.queue.onSubmittedWorkDone().then(() => buffersDisponibles.push(staging));
