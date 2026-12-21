// Actualizar solo la instancia 42, sin tocar las otras mil.
const OFFSET_INSTANCIA = 42 * 64;
device.queue.writeBuffer(instancias, OFFSET_INSTANCIA, matriz);
