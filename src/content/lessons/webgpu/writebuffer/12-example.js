const encoder = device.createCommandEncoder();
encoder.copyBufferToBuffer(origen, 0, destino, 0, tamano);
// O la forma corta, equivalente a los desplazamientos a cero:
encoder.copyBufferToBuffer(origen, destino, tamano);
device.queue.submit([encoder.finish()]);
