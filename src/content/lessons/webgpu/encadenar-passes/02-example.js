const encoder = device.createCommandEncoder({ label: 'fotograma' });

// 1. Escena a un target HDR.
const escena = encoder.beginRenderPass(descEscena);
dibujarEscena(escena);
escena.end();

// 2. Extraer brillos: lee el HDR, escribe a media resolucion.
const brillos = encoder.beginRenderPass(descBrillos);
brillos.setPipeline(pipeBrillos);
brillos.setBindGroup(0, grupoLeeEscena);
brillos.draw(3);
brillos.end();

// 3. Componer y mapear rango: lee las dos, escribe al canvas.
const salida = encoder.beginRenderPass(descSalida);
salida.setPipeline(pipeComponer);
salida.setBindGroup(0, grupoLeeEscenaYBrillos);
salida.draw(3);
salida.end();

device.queue.submit([encoder.finish()]);   // un solo submit por fotograma
