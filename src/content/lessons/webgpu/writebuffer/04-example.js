const datos = new Float32Array(1000);

// Escribe los elementos 100 a 199 de 'datos' al principio del buffer.
// dataOffset y size en ELEMENTOS porque datos es un Float32Array.
device.queue.writeBuffer(buffer, 0, datos, 100, 100);   // 400 bytes escritos

// Lo mismo con un ArrayBuffer: ahora los numeros son BYTES.
device.queue.writeBuffer(buffer, 0, datos.buffer, 400, 400);
