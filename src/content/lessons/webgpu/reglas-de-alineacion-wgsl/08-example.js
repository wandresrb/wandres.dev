const datos = new Float32Array(52);
datos.set(vista,      0);    // byte 0
datos.set(proyeccion, 16);   // byte 64
datos.set(viewProj,   32);   // byte 128
datos.set(posicion,   48);   // byte 192
datos[51] = tiempo;          // byte 204
device.queue.writeBuffer(bufferCamara, 0, datos);
