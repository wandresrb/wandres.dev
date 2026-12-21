let enVuelo = 0;
const MAX_EN_VUELO = 2;

function frame() {
  if (enVuelo < MAX_EN_VUELO) {
    const encoder = device.createCommandEncoder();
    // ... grabar el fotograma
    device.queue.submit([encoder.finish()]);
    enVuelo++;
    device.queue.onSubmittedWorkDone().then(() => { enVuelo--; });
  }
  requestAnimationFrame(frame);
}
