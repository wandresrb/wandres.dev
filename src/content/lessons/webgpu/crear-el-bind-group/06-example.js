// Por frame: escribir bytes. Barato, no invalida nada.
device.queue.writeBuffer(bufferCamara, 0, camara.matrices);

// Al cambiar de material: bind group nuevo. Caro, hazlo fuera del bucle.
material.grupo = device.createBindGroup({ layout: layoutMaterial, entries: [...] });
