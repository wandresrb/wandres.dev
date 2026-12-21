device.queue.submit([commandBuffers]);
device.queue.writeBuffer(buffer, offset, datos);
device.queue.writeTexture(destino, datos, disposicion, tamano);
device.queue.copyExternalImageToTexture(origen, destino, tamano);
