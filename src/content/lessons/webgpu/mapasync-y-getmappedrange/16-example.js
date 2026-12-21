await subida.mapAsync(GPUMapMode.WRITE);
const destino = new Float32Array(subida.getMappedRange());
generarDatos(destino);          // escribe DIRECTAMENTE en el buffer de la GPU
subida.unmap();

const encoder = device.createCommandEncoder();
encoder.copyBufferToBuffer(subida, 0, trabajo, 0, TAM);
device.queue.submit([encoder.finish()]);
