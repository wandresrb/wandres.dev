const datos = new Float32Array(16);
datos.set(matrizEnDoble);              // aqui se pierde la precision, no antes
device.queue.writeBuffer(uniformBuffer, 0, datos);
