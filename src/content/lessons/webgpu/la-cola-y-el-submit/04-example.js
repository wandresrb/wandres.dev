// Correcto: la escritura se encola antes que el submit.
device.queue.writeBuffer(uniformes, 0, datos);
device.queue.submit([encoder.finish()]);

// Incorrecto: los comandos ya estaban encolados cuando llega la escritura.
device.queue.submit([encoder.finish()]);
device.queue.writeBuffer(uniformes, 0, datos);   // llega tarde para este frame
