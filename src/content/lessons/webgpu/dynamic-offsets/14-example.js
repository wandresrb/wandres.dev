const total = paso * objetos.length;
const cpu = new ArrayBuffer(total);

function actualizar(objetos) {
  for (let i = 0; i < objetos.length; i++) {
    // Una vista por objeto sobre su tramo. Sin copias intermedias.
    const v = new Float32Array(cpu, i * paso, 32);
    v.set(objetos[i].matrizModelo, 0);
    v.set(objetos[i].matrizNormal, 16);
  }
  device.queue.writeBuffer(bufferObjetos, 0, cpu, 0, total);
}
