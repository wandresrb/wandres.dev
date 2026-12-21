enc.copyBufferToBuffer(bufTotal, 0, bufLectura, 0, 4);
device.queue.submit([enc.finish()]);

await bufLectura.mapAsync(GPUMapMode.READ);
const total = new Float32Array(bufLectura.getMappedRange())[0];
bufLectura.unmap();
