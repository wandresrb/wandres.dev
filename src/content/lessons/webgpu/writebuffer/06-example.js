const datosUniformes = new Float32Array(32);   // 128 bytes

function frame() {
  datosUniformes.set(matrizVistaProyeccion, 0);
  datosUniformes.set(posicionCamara, 16);
  datosUniformes[19] = tiempo;
  device.queue.writeBuffer(bufferUniformes, 0, datosUniformes);
  // ... grabar y enviar comandos
}
