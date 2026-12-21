let acumulado = 0, muestras = 0;
const historial = [];

function fotograma() {
  actualizarEscena();                 // fuera de la medicion

  const t0 = performance.now();
  const encoder = device.createCommandEncoder();
  const pass = encoder.beginRenderPass(descriptorRender);
  grabarDibujados(pass);              // esto es lo que optimizan los bundles
  pass.end();
  const buffer = encoder.finish();
  const t1 = performance.now();

  device.queue.submit([buffer]);      // fuera: es asincrono y no mide nada util

  historial.push(t1 - t0);
  if (historial.length === 240) {
    historial.sort((a, b) => a - b);
    console.log('mediana', historial[120].toFixed(3), 'ms',
                'p95', historial[228].toFixed(3), 'ms');
    historial.length = 0;
  }
}
