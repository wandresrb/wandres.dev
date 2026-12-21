device.queue.submit([encoder.finish()]);
await bufferLectura.mapAsync(GPUMapMode.READ);   // <- el desastre
