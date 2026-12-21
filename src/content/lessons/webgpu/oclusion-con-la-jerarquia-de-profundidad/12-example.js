const encoder = device.createCommandEncoder({ label: 'fotograma' });

// Fase 1: dibujar los que estaban marcados visibles al cerrar el fotograma
// anterior. Limpia la profundidad porque es la primera escritura del frame.
dibujarIndirecto(encoder, argsFase1, 'clear');

// La profundidad recien escrita describe el fotograma ACTUAL: reconstruye.
construirHiZ(encoder);

// Fase 2: probar contra la piramide fresca solo los que la fase 1 descarto,
// y dibujar los que resulten visibles sobre el mismo depth buffer.
cullOclusionFase2(encoder);
dibujarIndirecto(encoder, argsFase2, 'load');

// La piramide definitiva es la semilla de la fase 1 del proximo fotograma.
construirHiZ(encoder);

device.queue.submit([encoder.finish()]);
